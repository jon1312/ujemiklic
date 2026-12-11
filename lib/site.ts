export const site = {
  brand: "UjemiKlic",
  operatorName: process.env.NEXT_PUBLIC_OPERATOR_NAME || "",
  operatorAddress: process.env.NEXT_PUBLIC_OPERATOR_ADDRESS || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
};

/** tel: povezava v mednarodni obliki (070 550 262 → +38670550262). */
export function telHref(phone: string): string {
  const d = phone.replace(/[^\d+]/g, "");
  return "tel:" + (d.startsWith("0") && !d.startsWith("00") ? "+386" + d.slice(1) : d);
}

export function baseUrl(req?: Request): string {
  if (process.env.PUBLIC_BASE_URL) return process.env.PUBLIC_BASE_URL.replace(/\/$/, "");
  if (req) return new URL(req.url).origin;
  return "";
}
