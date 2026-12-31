import { api, Query } from '../api/client';
import { toPage, toProduct, Product } from '../api/normalize';

export const storefrontDepartments = [
  { label: 'Women', slug: 'women' },
  { label: 'Men', slug: 'men' },
  { label: 'Kids', slug: 'kids' },
  { label: 'Footwear', slug: 'footwear' },
  { label: 'Accessories', slug: 'fashion-accessories' },
] as const;

export async function departmentProducts(signal: AbortSignal, category: string, perPage = 8) {
  const raw = await api('/products', { query: { category, per_page: perPage, page: 1 }, signal });
  return toPage(raw, toProduct).items;
}

export async function saleProducts(signal: AbortSignal) {
  const groups = await Promise.all(storefrontDepartments.map(({ slug }) => departmentProducts(signal, slug, 50)));
  const unique = new Map<number, Product>();
  for (const product of groups.flat()) {
    if (product.compareAt !== undefined && product.compareAt > product.price) unique.set(product.id, product);
  }
  return [...unique.values()].sort((a, b) =>
    (b.compareAt! - b.price) / b.compareAt! - (a.compareAt! - a.price) / a.compareAt!);
}

// The API provides category and price filters but no facet counts.
// Only offer local facets when the entire matching set can be read.
export async function catalogIndex(signal: AbortSignal, query: Query = {}) {
  const read = async (page: number) => toPage(await api('/products', {
    query: { ...query, per_page: 50, page }, signal,
  }), toProduct);
  const first = await read(1);
  if (first.lastPage > 5) return { products: first.items, complete: false };
  const rest = await Promise.all(Array.from({ length: first.lastPage - 1 }, (_, i) => read(i + 2)));
  const products = first.items.concat(...rest.map(page => page.items));
  return { products, complete: first.total === undefined || products.length === Number(first.total) };
}

export function specs(p: Product) {
  const fields = new Map<string,string>();
  for (const line of p.description.split('\n')) {
    const match = line.match(/^([^:]{1,45}):\s*(.+)$/);
    if (match) fields.set(match[1].trim(), match[2].trim());
  }
  return fields;
}

export function attributes(p: Product) {
  const fields = specs(p);
  return {
    brand: p.brand,
    colour: p.color || fields.get('Colour') || fields.get('Color'),
    size: p.size || fields.get('Size'),
  };
}
