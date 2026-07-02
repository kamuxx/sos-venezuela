# Tasks: Centros de Acopio

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~1,200–1,500 |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR 1 (Foundation + Hero + Listing) → PR 2 (Detail + Donation) |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: stacked-to-main
400-line budget risk: High
Delivery strategy: stacked-to-main — PR 1 goes to main, PR 2 goes to main.

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | Data + types + custom Hero + listing page | PR 1 | Base = `main`. Static JSON, interfaces, Hero (SVG+CSS+animations), CenterCard, listing route, filters, pagination. |
| 2 | Detail page + donation form | PR 2 | Base = `main` (if stacked) or feature/tracker branch. Detail route, OSM map, donation form with donor-type registry, field renderer, pills. |

## Phase 1: Foundation

- [x] 1.1 Create `app/data/centros-de-acopio.json` — seed data (13 centers, varied status, items, contact, coords)
- [x] 1.2 Create `app/shared/donation-form/types.ts` — CentroDeAcopio, CenterStatus, DonorField, DonorTypeConfig interfaces
- [ ] 1.3 Create `app/shared/donation-form/registry.ts` — 4 donor-type configs (persona-natural, juridica, fundacion, ente-gubernamental) + regex validators

## Phase 2: Custom Hero

- [x] 2.1 Build standalone Hero with ash/ember/blood/dust palette, SVG illustration (boxes, people, lamps, cracks), CSS keyframes (fadeInUp, pulseGlow, boxFloat)
- [x] 2.2 Add emergency tag (pulsing dot), stats cards (hover effects), btn-primary/btn-secondary, noise overlay texture (glass navbar deferred — existing Navbar stays as-is)
- [x] 2.3 Implement responsive layout (flex-col mobile, flex-row desktop)

## Phase 3: Core Components

- [x] 3.1 Create `app/components/CenterCard.tsx` — status badge, items-needed truncation (7 + "+X more"), dual CTAs (Donar / Información útil), closed-center inert card
- [ ] 3.2 Create `app/shared/donation-form/ItemPills.tsx` — priority-sorted pills, 2-line max overflow (PR 2)

## Phase 4: Routes

- [x] 4.1 Modify `app/routes.ts` — add listing route + placeholder comments for detail+donate (PR 2)
- [x] 4.2 Create `app/routes/centros-de-acopio.tsx` — listing: Custom Hero, state→municipality filters, CenterCard grid, pagination (9/page), empty state, help section
- [ ] 4.3 Create `app/routes/centro-detail.tsx` — detail: Hero (minimal), OSM iframe map, contact/hours/donation-instructions info, "Cómo llegar" Google Maps, donation CTA (PR 2)
- [ ] 4.4 Create `app/routes/centro-donar.tsx` — donation form: anonymous/public toggle, DonorTypeSelector, FieldSetRenderer, ItemPills, submission (PR 2)

## Phase 5: Testing

- [ ] 5.1 Unit: regex validation per donor-type field (valid/invalid inputs)
- [ ] 5.2 Unit: items-needed truncation (≤7 no truncation; >7 shows "+X more")
- [ ] 5.3 Integration: listing sort order (urgent→active→closed)
- [ ] 5.4 Integration: closed CenterCard renders inert (no link/href)
