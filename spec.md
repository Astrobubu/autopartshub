# AutoPartsHub

## Current State

- Hero section: Full-screen background, VIN input form on left, stats bar at bottom. No general search.
- Dashboard: Car profile bar (small thumbnail), category filters, sections: New Arrivals, On Sale, Replacements, Upgrades, Often Bought Together (static list), Suggestions.
- Dashboard has "SERVICE RECOMMENDED" chip that shows when items are on sale — misleading.
- Car profile bar has a tiny 64x48px thumbnail.
- "Often Bought Together" is a standalone section with separate "Add to Cart" per item.
- Some parts labeled as "Set" are more expensive than items labeled "Pair" — inconsistency to fix.
- No accessories section on the main (homepage/hero) area.
- No out-of-stock / request parts section.
- No wheel-focused section.
- No service spotlight section (oil change, headlight restoration, etc.).
- No general search bar independent of VIN.

## Requested Changes (Diff)

### Add

1. **General search bar on hero page** — Prominent search input above or alongside the VIN form so users can search parts directly without entering a VIN. Two entry points: VIN-based personalized catalog, or direct keyword search.
2. **Enlarged car image on dashboard** — Once car is selected, show a clear, large car image (approximately 200x130px or larger card) in the profile bar at the top, with full car details: year/make/model, engine, trim, color swatch, VIN. Include engine options/variants in the detail area.
3. **Accessories section on homepage (below hero, before or after the VIN form)** — Display a curated grid of accessories: skirt lights, spotlights/driving lights, Android Auto head units, speaker upgrade sets, roll bars, dash cams, floor mats, window tints, etc. This is visible to all users, no VIN required.
4. **Wheels section on dashboard** — A dedicated expanded section for wheels/tyres with sizing info: alloy sets, tyre threads/rubber, spare wheels, specific rim sizes (16", 17", 18"). Include "Often Bought Together" logic within this section (e.g. alloy wheels + tyre rubber pairing shown inline).
5. **Out-of-stock / Request Parts section** — A section on the homepage showing items that are currently out of stock. Each item shows a "Request" button. Clicking it shows a simple "We'll notify you when available" confirmation (no form needed for mock). Include ~6 out-of-stock items across categories.
6. **Service spotlight section on homepage** — Full-width section (not cart-addable) showcasing quick services: oil change, wheel rim repaint, headlight restoration, AC regas, windshield chip repair. Each shown as a wide horizontal card or banner tile with price estimate and a "Book" or "Enquire" CTA that just shows a toast confirmation.
7. **"Often Bought Together" — product-level pairing** — When a user clicks/selects a part card (opens a detail panel or inline expansion), show 1-2 contextually paired items clearly grouped. One combined "Add Both to Cart" button adds the bundle. Individual items are also separately clickable. The standalone "Often Bought Together" section in the dashboard is removed/replaced by this inline pairing system.

### Modify

1. **Remove "SERVICE RECOMMENDED" chip** — Replace with something neutral or nothing. Remove entirely.
2. **Fix Set vs Pair naming inconsistency** — Review all parts: "Set" should denote more items or full kits; "Pair" means two matching pieces. Sets should not be cheaper than equivalent Pairs. Audit and rename/reprice to make logical sense.
3. **Hero section layout** — Make hero section more compact vertically. Move VIN form to top/center. Under the hero, show the general shop (accessories, popular parts) so the page doesn't dead-end at the VIN entry.
4. **Dashboard car profile bar** — Enlarge car image to ~180-200px wide, give it a proper card look with rounded corners. Show engine type prominently, include note about compatibility.
5. **"Often Bought Together" section in dashboard** — Replace with the inline pairing approach (see Add #7). Remove as a standalone scroll section.

### Remove

1. **"SERVICE RECOMMENDED" badge/chip** in the car profile bar of Dashboard.
2. **Standalone "Often Bought Together" section** in Dashboard — replaced by inline part pairing when a card is clicked/expanded.

## Implementation Plan

1. **mockParts.ts** — 
   - Fix Set/Pair naming and pricing inconsistencies across all parts.
   - Add ~10 accessories items: skirt lights, spotlights, Android Auto unit, speaker set, roll bars, dash cam, floor mats, window tint kit, steering wheel cover, cargo organizer.
   - Add ~6 out-of-stock items across categories (add `isOutOfStock: boolean` field to ExtendedPart).
   - Add `oftenBoughtWith?: string[]` field (array of part IDs) to relevant parts so inline pairing works (e.g. alloy wheels → tyre rubber, spark plugs → ignition coils).
   - Add `category: "accessories"` or use `categoryLabel: "Accessories"` for new items.

2. **HeroSection.tsx** —
   - Make hero more compact (smaller height).
   - Add a standalone keyword search bar below the hero header text (above the VIN form, or next to it).
   - Search bar triggers a filter/show of parts on the page directly (just UI state for mock).
   - Below the VIN form area, render: AccessoriesSection + OutOfStockSection + ServiceSpotlightSection + PopularPartsSection (no VIN needed).

3. **Dashboard.tsx** —
   - Remove "SERVICE RECOMMENDED" chip entirely.
   - Enlarge car image card in profile bar: 180x120px image, more detailed specs row with engine options.
   - Remove standalone "Often Bought Together" section.
   - Add dedicated WheelsSection component with tire pairings inline.
   - Keep: New Arrivals, On Sale, Replacement Parts, Upgrades, Suggestions.

4. **PartCard.tsx** —
   - Add click handler to expand an inline "Often Bought Together" panel at the bottom of the card showing 1-2 paired items.
   - Paired items show thumbnails, names, combined price.
   - One "Add Both to Cart" button adds the bundle at once.
   - Individual "Add" still available on each paired item separately.

5. **New components**:
   - `AccessoriesSection.tsx` — Grid of accessory items for homepage (no VIN required). Visible on hero page.
   - `OutOfStockSection.tsx` — Out-of-stock items with "Request" button and toast confirmation.
   - `ServiceSpotlight.tsx` — Full-width service cards: oil change, rim repaint, headlight restoration, AC regas, windshield repair. "Book Service" shows a toast.
   - `WheelsSection.tsx` — Dedicated wheels/tyres section for dashboard with sizing, inline tyre+rim pairing.

6. **App.tsx** —
   - Hero page now shows hero form at top + shop sections below (accessories, out-of-stock, services, popular parts) so the landing page is a full shop, not just a VIN gate.
