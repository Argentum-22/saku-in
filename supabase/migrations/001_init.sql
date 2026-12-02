-- Saku-In: skema database + Row Level Security (RLS)
-- Jalankan lewat Supabase SQL Editor atau `supabase db push`.

create extension if not exists "pgcrypto";

create type public.txn_type as enum ('income', 'expense');

-- ───────── Profil (1:1 dengan auth.users) ─────────
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  created_at timestamptz not null default now()
);

-- Otomatis buat profil saat user mendaftar
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── Kategori (user_id NULL = kategori bawaan untuk semua) ─────────
create table public.categories (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name    text not null,
  type    public.txn_type not null,
  icon    text not null default '🏷️'
);

insert into public.categories (name, type, icon) values
  ('Makan & Minum', 'expense', '🍜'),
  ('Transportasi',  'expense', '🚌'),
  ('Pendidikan',    'expense', '📚'),
  ('Kos & Tagihan', 'expense', '🏠'),
  ('Hiburan',       'expense', '🎮'),
  ('Belanja',       'expense', '🛍️'),
  ('Lainnya',       'expense', '🏷️'),
  ('Uang Saku',     'income',  '💌'),
  ('Beasiswa',      'income',  '🎓'),
  ('Kerja Paruh Waktu', 'income', '💼'),
  ('Lainnya',       'income',  '🪙');

-- ───────── Transaksi final ─────────
create table public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  type         public.txn_type not null,
  amount       numeric(14,2) not null check (amount > 0),
  category_id  uuid references public.categories(id) on delete set null,
  note         text,
  occurred_on  date not null default current_date,
  source       text not null default 'manual' check (source in ('manual', 'receipt')),
  receipt_path text,
  created_at   timestamptz not null default now()
);
create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc);

-- ───────── Draf hasil ekstraksi AI (belum final) ─────────
create table public.transaction_drafts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  receipt_path text not null,
  extracted    jsonb not null,
  status       text not null default 'pending' check (status in ('pending', 'confirmed', 'discarded')),
  created_at   timestamptz not null default now()
);

-- ───────── RLS ─────────
alter table public.profiles           enable row level security;
alter table public.categories         enable row level security;
alter table public.transactions       enable row level security;
alter table public.transaction_drafts enable row level security;

create policy "profil: milik sendiri" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "kategori: lihat bawaan + milik sendiri" on public.categories
  for select using (user_id is null or user_id = auth.uid());
create policy "kategori: kelola milik sendiri" on public.categories
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "transaksi: milik sendiri" on public.transactions
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "draf: milik sendiri" on public.transaction_drafts
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────── Konfirmasi draf secara atomik ─────────
-- Dipanggil setelah user mereview/mengoreksi hasil AI. Transaksi + status draf
-- berubah dalam satu transaksi database. SECURITY INVOKER => RLS tetap berlaku.
create or replace function public.confirm_draft(
  p_draft_id    uuid,
  p_type        public.txn_type,
  p_amount      numeric,
  p_category_id uuid,
  p_note        text,
  p_occurred_on date
) returns public.transactions
language plpgsql security invoker as $$
declare
  v_draft public.transaction_drafts;
  v_txn   public.transactions;
begin
  select * into v_draft from public.transaction_drafts
   where id = p_draft_id and status = 'pending' for update;
  if not found then
    raise exception 'Draf tidak ditemukan atau sudah diproses';
  end if;

  insert into public.transactions (type, amount, category_id, note, occurred_on, source, receipt_path)
  values (p_type, p_amount, p_category_id, p_note, p_occurred_on, 'receipt', v_draft.receipt_path)
  returning * into v_txn;

  update public.transaction_drafts set status = 'confirmed' where id = p_draft_id;
  return v_txn;
end $$;

-- ───────── Storage: bucket privat untuk foto struk ─────────
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false)
  on conflict (id) do nothing;

-- Path file wajib diawali folder = user id: "<uid>/<file>.jpg"
create policy "struk: upload ke folder sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "struk: baca milik sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "struk: hapus milik sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);
