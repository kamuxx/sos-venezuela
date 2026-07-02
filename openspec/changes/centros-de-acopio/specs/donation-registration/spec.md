# Donation Registration Specification

## Purpose

Enable donors to register donations to a specific center, supporting anonymous or public submissions with per-type dynamic field rendering and regex validation.

## Requirements

### Requirement: Anonymous vs. Public Toggle

The form MUST offer an anonymous/public toggle. Anonymous donations SHALL NOT require any donor identity fields. Public donations MUST render the donor-type selector.

#### Scenario: Anonymous donation skips identity fields

- GIVEN the donor selects "anonymous"
- WHEN the form renders
- THEN no identity fields appear
- AND the donor proceeds directly to item selection

#### Scenario: Public donation shows type selector

- GIVEN the donor selects "public"
- WHEN the form renders
- THEN a donor-type selector appears with four options: persona natural, persona jurídica, fundación, ente gubernamental

### Requirement: Per-Donor-Type Dynamic Fields

The form MUST render field sets specific to each donor type. Each field SHALL have a regex validation pattern. Personas jurídicas, fundaciones, and entes gubernamentales MUST include mandatory "representante" name and contact fields.

#### Scenario: Persona natural shows standard fields

- GIVEN the donor selects "persona natural"
- WHEN the field set renders
- THEN name, ID (cédula), email, and phone fields appear with respective regex validations

#### Scenario: Legal entity renders representante fields

- GIVEN the donor selects "persona jurídica"
- WHEN the field set renders
- THEN company name, RIF, email, phone, AND mandatory representante name + phone fields appear

#### Scenario: Invalid input prevents submission

- GIVEN a donor enters an invalid email
- WHEN the form is submitted
- THEN an inline validation error appears next to the email field
- AND the form is not submitted

### Requirement: Items Selection as Pills

Donatable items MUST render as pills ordered most-needed first, displayed in two lines maximum.

#### Scenario: Pills sorted by priority

- GIVEN a center with items having varying priority levels
- WHEN the donation form loads
- THEN items appear as pills with highest priority first, filling left-to-right top-to-bottom

#### Scenario: Overflow truncated

- GIVEN a center with items exceeding two lines of pills
- WHEN the form renders
- THEN only items fitting in two lines are shown
- AND remaining items are indicated by overflow state (no "+X more" on the form itself)
