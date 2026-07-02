// ─── Collection Center Types ──────────────────────────────────────

/**
 * Operational status of a collection center.
 * - urgent: highest priority, actively requesting donations
 * - active: operational and accepting donations
 * - closed: no longer accepting donations
 */
export type CenterStatus = "urgent" | "active" | "closed";

/**
 * A single collection center (centro de acopio).
 */
export interface CentroDeAcopio {
  uuid: string;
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

// ─── Donation Form Types ──────────────────────────────────────────

/** Identifiers for the four supported donor types. */
export type DonorTypeId =
  | "persona-natural"
  | "persona-juridica"
  | "fundacion"
  | "ente-gubernamental";

/** A single form field definition for a donor type. */
export interface DonorField {
  name: string;
  label: string;
  type: "text" | "email" | "tel";
  required: boolean;
  pattern: RegExp;
  errorMessage: string;
}

/** Configuration for a single donor type. */
export interface DonorTypeConfig {
  id: DonorTypeId;
  label: string;
  fields: DonorField[];
}
