/** Shrimp.News contact details, shared by Contact Us, Privacy Policy and the footer. */
export const CONTACT_EMAIL = "info@shrimp.news";
export const CONTACT_PHONE = "+91 7075527682";
export const CONTACT_PHONE_LINK = "+917075527682";
/** Company WhatsApp chat (contact only; article sharing is in lib/share-links.ts). */
export const CONTACT_WHATSAPP_LINK = "https://wa.me/917075527682";
export const CONTACT_ADDRESS =
  "Myrah Avenue, 4D, Siddhi Vinayak Nagar, Ayyappa Society, Madhapur, Hyderabad, Telangana 500081, India.";

/** Office location used for the map and the Google Maps links (as in the prototype). */
const MAP_QUERY = encodeURIComponent("F93P+XPP Myrah Avenue, SBI Officers Colony, Madhapur, Hyderabad, Telangana 500081");
export const CONTACT_MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${MAP_QUERY}`;
export const CONTACT_MAP_EMBED = `https://maps.google.com/maps?iwloc=&output=embed&q=${MAP_QUERY}&t=&z=16`;
