import { useQuery } from '@tanstack/react-query';
import { storefrontApiRequest } from '@/lib/shopify';
import { SALE } from '@/lib/promo';

// One aliased lookup per collection in the sale scope (max 250 products each;
// paginate if a collection ever grows past that).
const buildScopeQuery = (handles: readonly string[]) => `
  query SaleScope {
    ${handles
      .map(
        (h, i) =>
          `c${i}: collectionByHandle(handle: ${JSON.stringify(h)}) { products(first: 250) { edges { node { handle } } } }`,
      )
      .join('\n')}
  }
`;

// When SALE is restricted to Shopify collections, the discount shown on the
// site must cover exactly the products the automatic checkout discount covers.
// This hook loads those collections' product handles once per session and
// answers membership checks. Until the list arrives, or if the request fails,
// nothing is marked on sale — the site must never show a discount checkout
// would not honor.
export function useSaleScope(): { inSale: (productHandle: string) => boolean } {
  const handles = SALE.collectionHandles;
  const scoped = SALE.active && handles !== null;
  const { data } = useQuery({
    queryKey: ['sale-scope', handles?.join(',')],
    enabled: scoped,
    staleTime: Infinity,
    queryFn: async () => {
      const res = await storefrontApiRequest(buildScopeQuery(handles!));
      const all: string[] = [];
      for (const key of Object.keys(res?.data ?? {})) {
        const edges: Array<{ node: { handle: string } }> = res.data[key]?.products?.edges ?? [];
        for (const e of edges) all.push(e.node.handle);
      }
      return all;
    },
  });

  if (!scoped) return { inSale: () => true };
  const set = data ? new Set(data) : null;
  return { inSale: (productHandle: string) => set?.has(productHandle) ?? false };
}
