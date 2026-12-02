const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, x-client-info, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
  'Cache-Control': 'no-store',
};

const HEADER_NAME_PATTERN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const RESERVED_HEADERS = new Set(['authorization', 'content-type', 'host', 'content-length']);
const TIMEOUT_MS = 60_000;

function jsonResponse(body: Record<string, string>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);

  const authorization = request.headers.get('authorization');
  if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
    return jsonResponse({ error: 'Authentication required.' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const webhookUrl = Deno.env.get('N8N_WEBHOOK_URL');
  const authHeader = Deno.env.get('N8N_AUTH_HEADER') ?? 'x-api-key';
  const apiKey = Deno.env.get('N8N_API_KEY');

  if (!supabaseUrl || !supabaseAnonKey || !webhookUrl || !apiKey) {
    console.error('Receipt scan function is missing required server configuration.');
    return jsonResponse({ error: 'Receipt scanning is not configured.' }, 500);
  }

  let webhook: URL;
  try {
    webhook = new URL(webhookUrl);
  } catch {
    console.error('N8N_WEBHOOK_URL is invalid.');
    return jsonResponse({ error: 'Receipt scanning is not configured.' }, 500);
  }
  if (
    webhook.protocol !== 'https:' ||
    webhook.username !== '' ||
    webhook.password !== '' ||
    !HEADER_NAME_PATTERN.test(authHeader) ||
    RESERVED_HEADERS.has(authHeader.toLowerCase())
  ) {
    console.error('Receipt scan server configuration is invalid.');
    return jsonResponse({ error: 'Receipt scanning is not configured.' }, 500);
  }

  try {
    const authResponse = await fetch(`${supabaseUrl.replace(/\/+$/, '')}/auth/v1/user`, {
      headers: { apikey: supabaseAnonKey, Authorization: authorization },
      cache: 'no-store',
    });
    if (authResponse.status === 401 || authResponse.status === 403) {
      return jsonResponse({ error: 'Authentication required.' }, 401);
    }
    if (!authResponse.ok) {
      console.error(`Supabase auth validation failed (${authResponse.status}).`);
      return jsonResponse({ error: 'Unable to verify authentication.' }, 502);
    }
  } catch (error) {
    console.error('Supabase auth validation request failed.', error);
    return jsonResponse({ error: 'Unable to verify authentication.' }, 502);
  }

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get('file');
  } catch {
    return jsonResponse({ error: 'A receipt image is required.' }, 400);
  }
  if (!(file instanceof File) || file.size === 0 || !file.type.startsWith('image/')) {
    return jsonResponse({ error: 'A valid receipt image is required.' }, 400);
  }

  const form = new FormData();
  form.append('file', file, file.name || 'receipt');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let upstream: Response;
  try {
    upstream = await fetch(webhook, {
      method: 'POST',
      headers: { [authHeader]: apiKey },
      body: form,
      redirect: 'error',
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted) {
      return jsonResponse({ error: 'Receipt scanning timed out.' }, 504);
    }
    console.error('n8n request failed.', error);
    return jsonResponse({ error: 'Receipt scanning failed.' }, 502);
  } finally {
    clearTimeout(timeout);
  }

  if (!upstream.ok) {
    console.error(`n8n request failed (${upstream.status}).`);
    return jsonResponse({ error: 'Receipt scanning failed.' }, 502);
  }

  const contentType = upstream.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  const safeContentType = contentType === 'text/plain' ? 'text/plain' : 'application/json';
  return new Response(upstream.body, {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': `${safeContentType}; charset=utf-8` },
  });
});
