# Collection Centers Specification

## Purpose

Enable donors and aid-seekers to browse, find, and view collection centers across Venezuela with status-driven UI, location info, and clear dual-audience CTAs.

## Requirements

### Requirement: Center Listing with Status-Driven Rendering

The listing MUST render all centers sorted by urgency (urgent first, then active, then closed). Each card MUST display a status badge with distinct visual treatment.

#### Scenario: Urgent centers appear first

- GIVEN centers with statuses "urgent", "active", and "closed"
- WHEN the listing page loads
- THEN urgent centers appear before active centers
- AND closed centers appear last

#### Scenario: Closed center card is inert

- GIVEN a closed center card in the listing
- WHEN the user clicks it
- THEN no navigation occurs
- AND the card has muted visual styling and no link

### Requirement: Items-Needed Truncation

The listing card MUST show the first 5-7 most-needed items followed by a "+X more" indicator if additional items exist beyond those shown.

#### Scenario: Few items, no truncation needed

- GIVEN a center needing 3 items
- WHEN the listing renders
- THEN all 3 items are shown with no "+X more" indicator

#### Scenario: More items than display limit

- GIVEN a center needing 10 items
- WHEN the listing renders
- THEN 7 items are shown
- AND a "+3 more" indicator is appended

### Requirement: Center Detail Page

The detail page MUST show full contact info, hours, donation instructions, an embedded map by address, and a "Cómo llegar" link to Google Maps.

#### Scenario: All sections render on detail page

- GIVEN a user navigates to a center detail page
- WHEN the page loads
- THEN contact info, hours, donation instructions, the embedded map, and "Cómo llegar" link are displayed

#### Scenario: Map embed unavailable

- GIVEN the map embed fails (no JS or API error)
- WHEN the detail page renders
- THEN the address is shown as static text
- AND the "Cómo llegar" link remains functional

### Requirement: Dual-Audience CTAs

Every center card and detail page MUST provide distinct CTAs for donors and aid-seekers.

#### Scenario: Both CTAs on listing card

- GIVEN a center listing card
- WHEN rendered
- THEN a "Donar" CTA and an "Información útil" CTA are both visible

#### Scenario: Donor CTA on detail page

- GIVEN a donor viewing a center detail page
- WHEN the page loads
- THEN a prominent "Donar a este centro" CTA links to the donation form
