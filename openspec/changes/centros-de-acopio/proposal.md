# Proposal: Centros de Acopio

## Intent

Enable donors and aid-seekers to find, view, and interact with collection centers (centros de acopio) across Venezuela after the June 2026 earthquake. Donors need to know what items are needed and how to donate; aid-seekers need to find centers near them, their hours, and how to get there.

## Scope

### In Scope
- Center listing page with status badges (urgent/active/closed) and sorting (urgent promoted)
- Center detail page (MVP): hours, donation instructions, embedded map, "Cómo llegar" (Google Maps), full contact info
- Dual-audience CTAs for donors and aid-seekers on both list and detail pages
- Items-needed display: first 5-7 items + "+X more" truncation on list; pills ordered most-needed first on registration
- Donation registration sub-feature: anonymous or public donations; public supports 4 donor types — individuals (personas naturales), legal entities (personas jurídicas), foundations (fundaciones), government entities
- Per-donor-type form fields with respective validations, regex for data precision, mandatory "representante" + contact for legal/foundation/government

### Out of Scope
- Donor authentication / user accounts
- Inventory management for centers
- Chat or messaging with centers
- Ratings or reviews

## Capabilities

### New Capabilities
- `collection-centers`: Listing + detail pages with dual-audience CTAs, status-driven UI (badge, sort, inert closed), items-needed truncation, embedded map, and contact info
- `donation-registration`: Multi-type donation form — anonymous or public, 4 donor types with dynamic field rendering, regex validation, and mandatory representante fields

### Modified Capabilities
- None (no existing specs in this project)

## Approach

Introduce two new routes under `routes/centros-de-acopio/`:
1. `routes/centros-de-acopio.tsx` — listing page with search/filter by status, items-needed preview
2. `routes/centros-de-acopio/$id/donar.tsx` — donation registration page with conditional form sections
3. Detail page at `routes/centros-de-acopio/$id.tsx` — full center info + embedded map

Donor-type logic lives in a shared component `app/shared/donation-form/` with a registry of donor types mapping to field schemas + validators. Data from a static seed file or direct data layer.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `app/routes.ts` | Modified | Add centro de acopio routes |
| `app/routes/centros-de-acopio.tsx` | New | Listing page |
| `app/routes/centros-de-acopio/$id.tsx` | New | Detail page |
| `app/routes/centros-de-acopio/$id/donar.tsx` | New | Donation registration |
| `app/shared/donation-form/` | New | Donor-type registry + validators |
| `app/data/` | New | Centers data source |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Donor-type form complexity exceeds first slice | Med | Build donor-type registry as extensible; ship with the 4 types, defer additions |
| Map embed fails without JS | Low | SSR fallback with static address + "Cómo llegar" link |
| Closed centers still indexed | Low | robots meta or noindex on closed detail pages |

## Rollback Plan

Remove routes from `routes.ts`, delete `routes/centros-de-acopio/` and `app/shared/donation-form/`. No DB migrations since data is static.

## Dependencies

- Google Maps embed API (free tier)
- Static seed data for centers (centros.json)

## Success Criteria

- [ ] Listing page renders, sorts urgent first, shows items-needed with truncation
- [ ] Closed centers render inert (no clickable link)
- [ ] Donation form renders differently for each donor type with correct required fields
- [ ] Detail page shows map, hours, donation instructions, and "Cómo llegar" link
- [ ] Both donors and aid-seekers have clear CTAs on all pages
