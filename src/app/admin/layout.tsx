import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Council OS", template: "%s · Council OS" },
  robots: { index: false, follow: false },
};

/**
 * Council OS root. Deliberately does NOT call requireStaff: /admin/mfa must
 * work for staff who are still at aal1. Protected pages live in the (os)
 * route group, whose layout enforces requireStaff().
 */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return <>{children}</>;
}
