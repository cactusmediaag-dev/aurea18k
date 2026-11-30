// Seasonal theme switch.
// HALLOWEEN.active = true dresses the whole site for Halloween (dark palette,
// cobwebs, spiders, bats, ember buttons) WITHOUT touching the base theme.
// Set active:false to restore the original Aurea theme exactly as it was —
// no other change is needed anywhere.
export const HALLOWEEN = {
  active: false,
} as const;

// Black Friday takeover: premium black & gold skin, seasonal hero covers,
// newsletter band photo and the teaser modal. The pct is DISPLAY ONLY for the
// teaser (offers unlock during Black week via Shopify automatic discounts);
// nothing here changes charged prices. Set active:false to restore the
// original theme exactly.
export const BLACK_FRIDAY = {
  active: false,
  pct: 30,
  // Black week 2026 starts Monday Nov 23; the modal counts down to this.
  unlockAt: '2026-11-23T00:00:00',
} as const;
