export type Currency = {
  code: string;
  symbol: string;
};

export const currencies: Currency[] = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "CAD", symbol: "CA$" },
  { code: "AUD", symbol: "A$" },
  { code: "JPY", symbol: "¥" },
  { code: "INR", symbol: "₹" },
  { code: "NGN", symbol: "₦" },
];

export type UserProfile = {
  name: string;
  handle: string;
  currency: string; // e.g. "$"
  currencyCode: string; // e.g. "USD"
  onboarded: boolean;
};

export const defaultProfile: UserProfile = {
  name: "",
  handle: "",
  currency: "$",
  currencyCode: "USD",
  onboarded: false,
};
