// Site-wide promo highlight for the active Shopify discount code.
// Set `active: false` to hide every promo badge/notice at once.
// Keep `code` and `pct` in sync with the discount configured in the Shopify admin.
export const PROMO = {
  active: true,
  code: 'AUREA10',
  pct: 10,
} as const;

export const promoBadgeLabel = `${PROMO.pct}% OFF`;

export const promoNote = `Get ${PROMO.pct}% off your first order — use code ${PROMO.code} at checkout.`;

export const promoBarMessage = `${PROMO.pct}% off your first order · Code ${PROMO.code}`;

// Sitewide sale. The displayed discount MUST match a Shopify AUTOMATIC discount
// of the same percentage (no code, applies at checkout) so customers pay
// exactly what they see. Set active:false to end the sale everywhere at once.
export const SALE = {
  active: true,
  // Regular sitewide sale: mirrored by a 15% AUTOMATIC discount in the
  // Shopify admin (Black week 2026 ran at 30% from Nov 23 to Nov 30).
  pct: 15,
  // Shopify collections the automatic discount is restricted to — must match
  // "Applies to" on the discount in the admin. null = the whole store.
  collectionHandles: null as readonly string[] | null,
} as const;

// Route on this site that lists the discounted pieces.
export const salePath = SALE.collectionHandles && SALE.collectionHandles.length === 1
  ? `/collections/${SALE.collectionHandles[0]}`
  : '/collections';
