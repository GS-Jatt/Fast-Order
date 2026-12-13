const wholeRupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const exactRupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

/** 24900 → "₹249", 24950 → "₹249.50". The API sends money as integer paise. */
export function formatPaise(paise: number): string {
  const formatter = paise % 100 === 0 ? wholeRupees : exactRupees;
  return formatter.format(paise / 100);
}
