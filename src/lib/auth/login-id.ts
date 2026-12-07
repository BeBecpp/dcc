/**
 * Maps what a person types in the "phone or e-mail" field to the Supabase
 * auth e-mail. Members imported by the council sign in with their phone
 * number; the e-mail address behind it is synthetic and never contacted.
 */
// Internal sign-in identifiers only (never shown or emailed). Kept on the original
// domain spelling: existing accounts are keyed to these addresses.
export const MEMBER_EMAIL_DOMAIN = "members.darkhanchildrenscouncil.site";
export const BOOTSTRAP_ADMIN_EMAIL = "superadmin@darkhanchildrenscouncil.site";

export function normalizePhone(input: string): string | null {
  let digits = input.replace(/[\s()-]/g, "");
  if (digits.startsWith("+976")) digits = digits.slice(4);
  else if (digits.startsWith("976") && digits.length === 11) digits = digits.slice(3);
  return /^[5-9]\d{7}$/.test(digits) ? digits : null;
}

export function loginIdToEmail(raw: string): string | null {
  const value = raw.trim().toLowerCase();
  if (!value) return null;
  if (value === "superadmin") return BOOTSTRAP_ADMIN_EMAIL;
  const phone = normalizePhone(value);
  if (phone) return `p${phone}@${MEMBER_EMAIL_DOMAIN}`;
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) return value;
  return null;
}

export function phoneFromMemberEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const m = email.match(new RegExp(`^p(\\d{8})@${MEMBER_EMAIL_DOMAIN.replace(/\./g, "\\.")}$`));
  return m ? m[1] : null;
}

/** Strong-enough password rule for replacing a temporary password. */
export function passwordProblems(pw: string, forbidden: string[] = []): string[] {
  const problems: string[] = [];
  if (pw.length < 10) problems.push("Хамгийн багадаа 10 тэмдэгт байна.");
  if (!/[A-Za-zА-Яа-яӨөҮүЁё]/.test(pw) || !/\d/.test(pw)) problems.push("Үсэг болон тоо хоёуланг агуулна.");
  const lowered = pw.toLowerCase();
  if (forbidden.some((f) => f && lowered.includes(f.toLowerCase()))) problems.push("Утасны дугаар эсвэл хуучин түр нууц үгийг ашиглахгүй.");
  if (["admin", "password", "12345678", "qwerty"].some((w) => lowered.includes(w))) problems.push("Хялбар таамаглагдах үг ашиглахгүй.");
  return problems;
}
