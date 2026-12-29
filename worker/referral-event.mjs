// The approved referral fields and their rules. The Worker applies them to
// each click; scripts/import_outbound_referrals.mjs applies them to imports.
const MAX_FIELD_LENGTH = 160;
const SURFACES = new Set(["catalog_card", "collection_card", "dog_detail", "pet_window", "rescue_page", "rescue_page_card"]);
const KINDS = new Set(["application", "original_listing", "rescue_catalog", "rescue_website"]);

function text(value) {
  return typeof value === "string" && value.length <= MAX_FIELD_LENGTH ? value : "";
}

function destinationHost(value) {
  const host = text(value).toLowerCase();
  return /^[a-z0-9.-]+(?::\d+)?$/.test(host) ? host : "";
}

/** Keeps only the approved fields of a referral payload; throws when it is not a referral. */
export function referralEvent(payload) {
  const event = {
    event: "outbound_referral",
    rescue: text(payload.rescue),
    dog: text(payload.dog),
    surface: text(payload.surface),
    kind: text(payload.kind),
    destination_host: destinationHost(payload.destination_host),
  };
  if (!event.rescue || !SURFACES.has(event.surface) || !KINDS.has(event.kind) || !event.destination_host) {
    throw new Error("invalid referral event");
  }
  return event;
}
