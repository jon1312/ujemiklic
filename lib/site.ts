export const site = {
  brand: "UjemiKlic",
  operatorName: process.env.NEXT_PUBLIC_OPERATOR_NAME || "",
  operatorAddress: process.env.NEXT_PUBLIC_OPERATOR_ADDRESS || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
};

export function baseUrl(req?: Request): string {
  if (process.env.PUBLIC_BASE_URL) return process.env.PUBLIC_BASE_URL.replace(/\/$/, "");
  if (req) return new URL(req.url).origin;
  return "";
}
