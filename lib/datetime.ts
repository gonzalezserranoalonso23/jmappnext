export const MEXICO_CITY_TIME_ZONE = "America/Mexico_City";

export function formatMexicoCityDateTime(value: string | Date) {
  return new Intl.DateTimeFormat("es-MX", {
    timeZone: MEXICO_CITY_TIME_ZONE,
    dateStyle: "short",
    timeStyle: "short",
  }).format(typeof value === "string" ? new Date(value) : value);
}
