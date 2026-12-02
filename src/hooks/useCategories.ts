import { useAsync } from './useAsync';
import { fetchCategories } from '@/services/category.service';

export function useCategories() {
  const { data, ...rest } = useAsync(fetchCategories, []);
  return { categories: data ?? [], ...rest };
}
