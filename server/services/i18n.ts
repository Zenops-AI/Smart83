/**
 * Internationalization Service
 * Supports English, Afrikaans, and isiZulu
 */

export type Language = "en" | "af" | "zu";

export const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.jobs": "Jobs",
    "nav.applications": "Applications",
    "nav.documents": "Documents",
    "nav.messages": "Messages",
    "nav.analytics": "Analytics",
    "nav.profile": "Profile",
    "nav.settings": "Settings",

    // Common actions
    "action.apply": "Apply",
    "action.dismiss": "Dismiss",
    "action.save": "Save",
    "action.cancel": "Cancel",
    "action.delete": "Delete",
    "action.edit": "Edit",
    "action.view": "View",
    "action.download": "Download",
    "action.upload": "Upload",
    "action.logout": "Logout",

    // Job discovery
    "job.title": "Job Title",
    "job.company": "Company",
    "job.location": "Location",
    "job.salary": "Salary",
    "job.requirements": "Requirements",
    "job.description": "Description",
    "job.apply_now": "Apply Now",
    "job.no_jobs": "No jobs available at the moment",

    // Applications
    "app.status.draft": "Draft",
    "app.status.submitted": "Submitted",
    "app.status.reviewed": "Under Review",
    "app.status.accepted": "Accepted",
    "app.status.rejected": "Rejected",
    "app.no_applications": "You haven't applied to any jobs yet",

    // Documents
    "doc.upload": "Upload Document",
    "doc.id": "ID Document",
    "doc.certificate": "Certificate",
    "doc.z83": "Z83 Form",
    "doc.expiry": "Expiry Date",
    "doc.verified": "Verified",
    "doc.expired": "Expired",
    "doc.expiring_soon": "Expiring Soon",

    // Messages
    "msg.send": "Send Message",
    "msg.no_messages": "No messages yet",
    "msg.new_message": "New Message",
    "msg.conversation": "Conversation",

    // Analytics
    "analytics.total_applications": "Total Applications",
    "analytics.success_rate": "Success Rate",
    "analytics.preferred_industries": "Preferred Industries",
    "analytics.recent_activity": "Recent Activity",

    // Errors
    "error.network": "Network error. Please check your connection.",
    "error.server": "Server error. Please try again later.",
    "error.validation": "Please check your input and try again.",
    "error.unauthorized": "You are not authorized to perform this action.",

    // Success messages
    "success.saved": "Saved successfully",
    "success.applied": "Application submitted successfully",
    "success.uploaded": "Document uploaded successfully",
    "success.deleted": "Deleted successfully",
  },

  af: {
    // Navigation
    "nav.home": "Tuis",
    "nav.jobs": "Werksgeleenthede",
    "nav.applications": "Aansoeke",
    "nav.documents": "Dokumente",
    "nav.messages": "Boodskappe",
    "nav.analytics": "Ontleding",
    "nav.profile": "Profiel",
    "nav.settings": "Instellings",

    // Common actions
    "action.apply": "Dien In",
    "action.dismiss": "Verwerp",
    "action.save": "Stoor",
    "action.cancel": "Kanselleer",
    "action.delete": "Verwyder",
    "action.edit": "Wysig",
    "action.view": "Bekyk",
    "action.download": "Laai Af",
    "action.upload": "Laai Op",
    "action.logout": "Teken Uit",

    // Job discovery
    "job.title": "Werkstitel",
    "job.company": "Maatskappy",
    "job.location": "Ligging",
    "job.salary": "Salaris",
    "job.requirements": "Vereistes",
    "job.description": "Beskrywing",
    "job.apply_now": "Dien Nou In",
    "job.no_jobs": "Geen werksgeleenthede beskikbaar op die oomblik",

    // Applications
    "app.status.draft": "Konsep",
    "app.status.submitted": "Ingedien",
    "app.status.reviewed": "Onder Hersiening",
    "app.status.accepted": "Aanvaar",
    "app.status.rejected": "Verwerp",
    "app.no_applications":
      "Jy het nog nie by enige werksgeleenthede aansoek gedoen nie",

    // Documents
    "doc.upload": "Laai Dokument Op",
    "doc.id": "ID-dokument",
    "doc.certificate": "Sertifikaat",
    "doc.z83": "Z83-vorm",
    "doc.expiry": "Vervaldatum",
    "doc.verified": "Geverifieerd",
    "doc.expired": "Verval",
    "doc.expiring_soon": "Binnekort Verval",

    // Messages
    "msg.send": "Stuur Boodskap",
    "msg.no_messages": "Nog geen boodskappe",
    "msg.new_message": "Nuwe Boodskap",
    "msg.conversation": "Gesprek",

    // Analytics
    "analytics.total_applications": "Totale Aansoeke",
    "analytics.success_rate": "Suksespersentasie",
    "analytics.preferred_industries": "Voorkeur Industrieë",
    "analytics.recent_activity": "Onlangse Aktiwiteit",

    // Errors
    "error.network": "Netwerkfout. Kontroleer asseblief jou verbinding.",
    "error.server": "Serverfout. Probeer asseblief later weer.",
    "error.validation": "Kontroleer asseblief jou invoer en probeer weer.",
    "error.unauthorized":
      "Jy is nie gemagtig om hierdie aksie uit te voer nie.",

    // Success messages
    "success.saved": "Suksesvol gestoor",
    "success.applied": "Aansoek suksesvol ingedien",
    "success.uploaded": "Dokument suksesvol opgelaai",
    "success.deleted": "Suksesvol verwyder",
  },

  zu: {
    // Navigation
    "nav.home": "Ikhaya",
    "nav.jobs": "Imisebenzi",
    "nav.applications": "Izicelo",
    "nav.documents": "Izwi Lokwazi",
    "nav.messages": "Imilayezo",
    "nav.analytics": "Ukuhlaziya",
    "nav.profile": "Iphrofayili",
    "nav.settings": "Izilungiselelo",

    // Common actions
    "action.apply": "Faka Isicelo",
    "action.dismiss": "Yalela Kude",
    "action.save": "Gcina",
    "action.cancel": "Khansela",
    "action.delete": "Susa",
    "action.edit": "Hlela",
    "action.view": "Buka",
    "action.download": "Welunga",
    "action.upload": "Layisha",
    "action.logout": "Phuma",

    // Job discovery
    "job.title": "Isihloko Somsebenzi",
    "job.company": "Inkampani",
    "job.location": "Indawo",
    "job.salary": "Umholo",
    "job.requirements": "Izidingo",
    "job.description": "Incazelo",
    "job.apply_now": "Faka Isicelo Manje",
    "job.no_jobs": "Akukho misebenzi etholakala okwamanje",

    // Applications
    "app.status.draft": "Isiqalo",
    "app.status.submitted": "Kufakwe",
    "app.status.reviewed": "Kuvunywa",
    "app.status.accepted": "Yamukela",
    "app.status.rejected": "Yalela Kude",
    "app.no_applications": "Awukafaki isicelo emisebenzi",

    // Documents
    "doc.upload": "Layisha Idokhumenti",
    "doc.id": "Idokhumenti ye-ID",
    "doc.certificate": "Isertifiketi",
    "doc.z83": "Ifomu Z83",
    "doc.expiry": "Usuku Lokuphela",
    "doc.verified": "Kuqinisekisiwe",
    "doc.expired": "Kuphele",
    "doc.expiring_soon": "Kuphela Masikhathi Amancane",

    // Messages
    "msg.send": "Thumela Imilayezo",
    "msg.no_messages": "Akukho imilayezo",
    "msg.new_message": "Imilayezo Emisha",
    "msg.conversation": "Umkhuleko",

    // Analytics
    "analytics.total_applications": "Izicelo Zonke",
    "analytics.success_rate": "Izinga Lempumelelo",
    "analytics.preferred_industries": "Izindusitri Ezithandwa",
    "analytics.recent_activity": "Umsebenzi Omusha",

    // Errors
    "error.network":
      "Iphutha lenethiwekhi. Ngiyakucela uhlole ukuxhumeka kwakho.",
    "error.server": "Iphutha leserver. Ngiyakucela uzame kamuva.",
    "error.validation": "Ngiyakucela uhlole okunyuswe kwakho uzame kamuva.",
    "error.unauthorized": "Awunelungelo lokwenza lo msebenzi.",

    // Success messages
    "success.saved": "Kugcinwe ngempumelelo",
    "success.applied": "Isicelo sifakwe ngempumelelo",
    "success.uploaded": "Idokhumenti ileyishwe ngempumelelo",
    "success.deleted": "Kususiwe ngempumelelo",
  },
};

/**
 * Get translation for a key in a specific language
 */
export function t(key: string, language: Language = "en"): string {
  return translations[language]?.[key] || translations.en[key] || key;
}

/**
 * Get all translations for a language
 */
export function getTranslations(language: Language): Record<string, string> {
  return translations[language] || translations.en;
}

/**
 * Detect language from browser
 */
export function detectLanguage(): Language {
  const browserLang = navigator?.language?.toLowerCase() || "en";
  if (browserLang.startsWith("af")) return "af";
  if (browserLang.startsWith("zu")) return "zu";
  return "en";
}
