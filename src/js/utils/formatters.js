export const currency = (value) =>
  new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);

export const shortDateTime = (value) =>
  new Intl.DateTimeFormat("es-DO", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));

export const percent = (value) => `${Math.round(value)}%`;

export const sentenceCase = (value) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : "";
