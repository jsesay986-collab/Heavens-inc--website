export function formatDate(value: string, locale: string, includeTime = false) {
  const options: Intl.DateTimeFormatOptions = includeTime
    ? { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }
    : { dateStyle: "medium", timeZone: "UTC" };
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en", options).format(new Date(value));
}
