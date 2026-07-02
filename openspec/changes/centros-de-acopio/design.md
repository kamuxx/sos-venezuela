# Design: Centros de Acopio

## Technical Approach

Add two new capabilities (`collection-centers`, `donation-registration`) following the existing hospitales pattern: static JSON data imported at build time, flat React Router routes, shared HeroSection, and state→municipality filtering. Donor-type logic is isolated in a registry pattern under `app/shared/donation-form/` for extensibility.

## Architecture Decisions

| Decision | Options | Tradeoffs | Choice |
|----------|---------|-----------|--------|
| Route layout | Flat (existing pattern) vs nested dirs | Flat matches `hospitales`/`hospital-detail` convention; nested dirs break from established norm | **Flat** — `routes/centros-de-acopio.tsx`, `routes/centro-detail.tsx`, `routes/centro-donar.tsx` |
| Donation form | Route page vs modal vs overlay | Route = SSR-friendly, linkable, patterns match existing codebase; modal = tighter UX but breaks SSR | **Route page** at `/centros-de-acopio/:name/donar` |
| Donor-type logic | Registry pattern vs switch/case | Registry = extensible, testable, each type self-contained; switch/case = simpler but grows unmaintainable | **Registry pattern** — `DonorTypeConfig[]` with id, label, fields, validators |
| Map embed | Google Maps JS API vs OSM iframe (existing pattern) | OSM iframe is what hospital-detail uses — no API key, simpler, consistent | **OSM iframe** — matches `hospital-detail.tsx` |
| Data source | Static JSON vs CMS/API | Static JSON matches every other data pattern in this project | **`app/data/centros-de-acopio.json`** |

## Data Flow

```
User → Listing Route → import centros.json → filter(sort(urgent→active→closed))
                                                    ↓
                                            Grid + pagination (9/page)
                                                    ↓
                                        Card → Link → Detail Route
                                                    ↓
                                        Detail → OSM iframe + info + donate link
                                                    ↓
                                        Donate Route → donor registry → form render
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `app/routes.ts` | Modify | Add 3 centro routes: listing, detail, donate |
| `app/routes/centros-de-acopio.tsx` | Create | Listing page: HeroSection, filters, grid, pagination |
| `app/routes/centro-detail.tsx` | Create | Detail page: HeroSection(minimal), OSM map, info, donation CTA |
| `app/routes/centro-donar.tsx` | Create | Donation form: anonymous toggle, donor-type selector, field sets |
| `app/data/centros-de-acopio.json` | Create | Seed data: centers with status, items, contact, coords |
| `app/shared/donation-form/types.ts` | Create | DonorType, DonorField, DonorTypeConfig interfaces |
| `app/shared/donation-form/registry.ts` | Create | Registry of 4 donor types with fields + regex validators |
| `app/shared/donation-form/DonorTypeSelector.tsx` | Create | Radio/select for donor type |
| `app/shared/donation-form/FieldSetRenderer.tsx` | Create | Renders dynamic field sets per type |
| `app/shared/donation-form/ItemPills.tsx` | Create | Item pills sorted by priority, 2-line max |
| `app/components/CenterCard.tsx` | Create | Card component: status badge, items-needed truncation, dual CTAs |

## Interfaces / Contracts

```typescript
type CenterStatus = "urgent" | "active" | "closed";

interface CentroDeAcopio {
  name: string;
  organization: string;
  status: CenterStatus;
  state: string;
  municipality: string;
  address: string;
  latitude: string;
  longitude: string;
  phone: string;
  email: string;
  hours: string;
  donationInstructions: string;
  itemsNeeded: { name: string; priority: number }[];
}

type DonorTypeId = "persona-natural" | "persona-juridica" | "fundacion" | "ente-gubernamental";

interface DonorField {
  name: string;
  label: string;
  type: "text" | "email" | "tel";
  required: boolean;
  pattern: RegExp;
  errorMessage: string;
}

interface DonorTypeConfig {
  id: DonorTypeId;
  label: string;
  fields: DonorField[];
}
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | DonorType registry: each type returns correct fields | Vitest describe.each (future) |
| Unit | Regex validation per field type | Pattern-match on known valid/invalid values |
| Unit | Items-needed truncation (5-7 + "+X more") | Pure function on itemsNeeded array |
| Integration | Listing sort order (urgent→active→closed) | Render with fixture data, assert DOM order |
| Integration | Closed cards are inert (no <a> tag) | Assert no `to` prop / href on closed cards |
| E2E | Full donate flow: toggle, select type, fill fields, submit | Playwright (future) |

**Note**: No test runner currently configured (`config.yaml`). Recommend vitest before implementing matching logic.

## Migration / Rollout

No migration required. Pure additive change — static data, new routes, no schema changes. Navbar already has link to `/centros-de-acopio`.

## Open Questions

- [ ] Donation form submission: localStorage (like sighting reports) or API endpoint?
- [ ] Items needed display limit on listing: exact count (7) or dynamic (5-7 range)?
