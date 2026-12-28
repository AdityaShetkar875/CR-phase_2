export const percent = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 1 });
export const smallPercent = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 4 });
export const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
/** Dataset amounts. ULB does not state a currency. */
export const amount = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const count = new Intl.NumberFormat("en-IN");
