import { twMerge } from "tailwind-merge";
export function cn(...inputs: (string | undefined | false)[]) { return twMerge(inputs.filter(Boolean).join(" ")); }
export function currency(value: number) { return new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(value); }
