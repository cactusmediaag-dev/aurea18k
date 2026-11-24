import { useQuery } from '@tanstack/react-query';
import { storefrontApiRequest } from '@/lib/shopify';
import { SALE } from '@/lib/promo';

const SALE_SCOPE_QUERY = `
  query SaleScope($handle: String!) {
    collectionByHandle(handle: $handle) {
      products(first: 250) {
        edges { node { handle } }
      }
    }
  }
`;

// When SALE is restricted to one Shopify collection, the discount shown on the
// site must cover exactly the products the automatic checkout discount covers.
// This hook loads that collection's product handles once per session (max 250;
// paginate if the collection ever grows past that) and answers membership
// checks. Until the list arrives, or if the request fails, nothing is marked
// on sale — the site must never show a discount checkout would not honor.
export function useSaleScope(): { inSale: (productHandle: string) => boolean } {
  const scoped = SALE.active && SALE.collectionHandle !== null;
  const { data } = useQuery({
    queryKey: ['sale-scope', SALE.collectionHandle],
    enabled: scoped,
    staleTime: Infinity,
    queryFn: async () => {
      const res = await storefrontApiRequest(SALE_SCOPE_QUERY, { handle: SALE.collectionHandle });
      const edges: Array<{ node: { handle: string } }> = res?.data?.collectionByHandle?.products?.edges ?? [];
      return edges.map(e => e.node.handle);
    },
  });

  if (!scoped) return { inSale: () => true };
  const handles = data ? new Set(data) : null;
  return { inSale: (productHandle: string) => handles?.has(productHandle) ?? false };
}
