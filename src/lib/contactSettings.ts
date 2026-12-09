export const DEFAULT_CONTACT_SETTINGS = {
  contact_page_heading: "Flower Shop Contact Calicut",
  contact_page_description:
    "Looking for a flower shop in Calicut? Explore beautiful bouquets, floral arrangements, and customized decorations. Enquire or order flowers via WhatsApp.",
  contact_map_url:
    "https://maps.google.com/?q=Occasions+Florist+Near+CH+Flyover+Kannur+Road+Calicut+Kerala+673001",
  contact_address: "Mavoor Road, Kozhikode (Calicut), Kerala 673004",
  contact_phone: "",
  contact_whatsapp: "",
  contact_email: "occassions.flowers@gmail.com",
  contact_working_hours:
    "Monday — Saturday: 09:00 AM — 6:30 PM\nSunday: 08:00 AM — 10:00 AM",
};

export function resolveContactSettings(settings: Record<string, string>) {
  const savedOrLegacy = (contactKey: string, legacyKey: string, fallback: string) => {
    if (Object.prototype.hasOwnProperty.call(settings, contactKey)) {
      return settings[contactKey];
    }
    return settings[legacyKey] ?? fallback;
  };

  return {
    contact_page_heading:
      settings.contact_page_heading ?? DEFAULT_CONTACT_SETTINGS.contact_page_heading,
    contact_page_description:
      settings.contact_page_description ?? DEFAULT_CONTACT_SETTINGS.contact_page_description,
    contact_map_url: settings.contact_map_url ?? DEFAULT_CONTACT_SETTINGS.contact_map_url,
    contact_address: savedOrLegacy(
      "contact_address",
      "store_address",
      DEFAULT_CONTACT_SETTINGS.contact_address
    ),
    contact_phone: savedOrLegacy(
      "contact_phone",
      "store_phone",
      DEFAULT_CONTACT_SETTINGS.contact_phone
    ),
    contact_whatsapp: savedOrLegacy(
      "contact_whatsapp",
      "store_whatsapp",
      DEFAULT_CONTACT_SETTINGS.contact_whatsapp
    ),
    contact_email: savedOrLegacy(
      "contact_email",
      "store_email",
      DEFAULT_CONTACT_SETTINGS.contact_email
    ),
    contact_working_hours: savedOrLegacy(
      "contact_working_hours",
      "opening_hours",
      DEFAULT_CONTACT_SETTINGS.contact_working_hours
    ),
  };
}
