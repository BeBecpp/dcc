"use client";
import { useActionState } from "react";
import { CheckCircle2, Hourglass, XCircle } from "lucide-react";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { submitRegistration, type RegistrationState } from "@/app/(site)/events/[slug]/actions";
import { cn } from "@/lib/cn";

type Status = "confirmed" | "waitlisted" | "cancelled" | null;

/** Register / cancel controls for a signed-in user. Server actions do all checks. */
export function EventRegistrationForm({ eventId, slug, status, open, willWaitlist }: { eventId: string; slug: string; status: Status; open: boolean; willWaitlist: boolean }) {
  const [latest, action] = useActionState<RegistrationState, FormData>(submitRegistration, {});
  const current: Status = latest.ok && latest.status ? latest.status : status;
  const active = current === "confirmed" || current === "waitlisted";

  return (
    <div className="space-y-4">
      {active ? (
        <div className={cn("flex gap-3 rounded-2xl p-4", current === "confirmed" ? "bg-green/12 text-green-ink" : "bg-orange/15 text-orange-ink")}>
          {current === "confirmed" ? <CheckCircle2 className="size-6 shrink-0" aria-hidden /> : <Hourglass className="size-6 shrink-0" aria-hidden />}
          <div>
            <p className="font-semibold">{current === "confirmed" ? "Та бүртгэгдсэн байна" : "Та хүлээлгийн жагсаалтад байна"}</p>
            <p className="text-sm opacity-90">{current === "confirmed" ? "Ирэх боломжгүй болвол бүртгэлээ цуцалж, суудлаа бусдад үлдээгээрэй." : "Суудал гармагц таны бүртгэл автоматаар баталгаажиж, мэдэгдэл ирнэ."}</p>
          </div>
        </div>
      ) : current === "cancelled" ? (
        <div className="flex gap-3 rounded-2xl bg-paper-2 p-4 text-ink-2">
          <XCircle className="size-6 shrink-0" aria-hidden />
          <p className="text-sm">Таны өмнөх бүртгэл цуцлагдсан. {open ? "Хүсвэл дахин бүртгүүлж болно." : ""}</p>
        </div>
      ) : null}

      {active ? (
        <form action={action}>
          <input type="hidden" name="intent" value="cancel" />
          <input type="hidden" name="eventId" value={eventId} />
          <input type="hidden" name="slug" value={slug} />
          <SubmitButton variant="secondary" size="lg" className="w-full" pendingText="Цуцалж байна…">Бүртгэл цуцлах</SubmitButton>
        </form>
      ) : open ? (
        <form action={action}>
          <input type="hidden" name="intent" value="register" />
          <input type="hidden" name="eventId" value={eventId} />
          <input type="hidden" name="slug" value={slug} />
          <SubmitButton variant="accent" size="lg" className="w-full" pendingText="Бүртгэж байна…">
            {willWaitlist ? "Хүлээлгийн жагсаалтад бүртгүүлэх" : "Бүртгүүлэх"}
          </SubmitButton>
        </form>
      ) : null}

      <div aria-live="polite" className="min-h-0">
        {latest.message && <p className="rounded-xl bg-blue/10 px-4 py-3 text-sm font-medium text-blue-deep">{latest.message}</p>}
        {latest.error && <p role="alert" className="rounded-xl bg-red/10 px-4 py-3 text-sm font-medium text-red-ink">{latest.error}</p>}
      </div>
    </div>
  );
}
