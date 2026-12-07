"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Loader2, Smartphone } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Field, FormMessage, Input } from "@/components/ui/Field";

type Mode =
  | { kind: "loading" }
  | { kind: "intro" }
  | { kind: "enroll"; factorId: string; qr: string; secret: string }
  | { kind: "verify"; factorId: string }
  | { kind: "fatal"; message: string };

const INVALID_CODE = "Код буруу эсвэл хугацаа нь дууссан байна. Апп дээрх шинэ кодыг оруулна уу.";

export function MfaClient({ next }: { next: string }) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [mode, setMode] = useState<Mode>({ kind: "loading" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    supabase.auth.mfa.listFactors().then(({ data, error: e }) => {
      if (!alive) return;
      if (e || !data) {
        setMode({ kind: "fatal", message: "Баталгаажуулалтын мэдээллийг ачаалж чадсангүй. Хуудсаа шинэчилнэ үү." });
        return;
      }
      const verified = data.totp[0];
      setMode(verified ? { kind: "verify", factorId: verified.id } : { kind: "intro" });
    });
    return () => {
      alive = false;
    };
  }, [supabase]);

  async function startEnroll() {
    setBusy(true);
    setError(null);
    // Remove abandoned, unverified TOTP factors so the new enrolment does not collide.
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of list?.all ?? []) {
      if (f.factor_type === "totp" && f.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data, error: e } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: `Council OS ${new Date().toISOString().slice(0, 16)}`,
      issuer: "darkhanchildrenscouncil.site",
    });
    setBusy(false);
    if (e || !data) {
      setError("Баталгаажуулалт тохируулж эхлэхэд алдаа гарлаа. Дахин оролдоно уу.");
      return;
    }
    const qr = data.totp.qr_code.startsWith("data:") ? data.totp.qr_code : `data:image/svg+xml;utf-8,${data.totp.qr_code}`;
    setMode({ kind: "enroll", factorId: data.id, qr, secret: data.totp.secret });
  }

  async function verify(factorId: string) {
    const clean = code.replace(/\D/g, "");
    if (clean.length !== 6) {
      setError("6 оронтой кодоо оруулна уу.");
      return;
    }
    setBusy(true);
    setError(null);
    const { error: e } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: clean });
    if (e) {
      setBusy(false);
      setCode("");
      setError(/rate|too many/i.test(e.message) ? "Хэт олон оролдлого хийлээ. Түр хүлээгээд дахин оролдоно уу." : INVALID_CODE);
      return;
    }
    router.replace(next);
    router.refresh();
  }

  if (mode.kind === "loading") {
    return (
      <p className="flex items-center gap-2 text-ink-3" role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        Ачаалж байна…
      </p>
    );
  }
  if (mode.kind === "fatal") return <FormMessage>{mode.message}</FormMessage>;

  if (mode.kind === "intro") {
    return (
      <div>
        <span className="grid size-12 place-items-center rounded-2xl bg-orange/15 text-orange-ink"><Smartphone className="size-6" aria-hidden /></span>
        <h2 className="mt-4 text-2xl font-semibold">Баталгаажуулалт тохируулах</h2>
        <p className="mt-2 text-ink-2">Танд одоогоор баталгаажуулах апп холбогдоогүй байна. Нэг удаа тохируулахад 2 минут орчим зарцуулна.</p>
        <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-ink-2">
          <li>Утсандаа баталгаажуулах апп суулгана.</li>
          <li>Дараагийн алхамд гарах QR кодыг апп-аар уншуулна.</li>
          <li>Апп-д гарсан 6 оронтой кодыг оруулж баталгаажуулна.</li>
        </ol>
        {error && <div className="mt-4"><FormMessage>{error}</FormMessage></div>}
        <Button type="button" className="mt-6 w-full" size="lg" onClick={startEnroll} disabled={busy} aria-busy={busy}>
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Тохируулж эхлэх
        </Button>
      </div>
    );
  }

  const factorId = mode.factorId;
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void verify(factorId);
      }}
      className="space-y-5"
    >
      {mode.kind === "enroll" ? (
        <>
          <h2 className="text-2xl font-semibold">QR кодыг уншуулна уу</h2>
          <div className="flex flex-col items-center gap-4 rounded-2xl bg-paper-2 p-5 sm:flex-row sm:items-start">
            <Image src={mode.qr} alt="Баталгаажуулах апп-д уншуулах QR код" width={176} height={176} unoptimized className="size-44 rounded-xl bg-white p-2" />
            <div className="min-w-0 text-sm text-ink-2">
              <p>QR уншуулж чадахгүй бол апп-д доорх түлхүүрийг гараар оруулна:</p>
              <code className="mt-2 block rounded-lg bg-white px-3 py-2 font-mono text-xs break-all text-ink ring-1 ring-line select-all">{mode.secret}</code>
              <p className="mt-2 text-xs text-ink-3">Энэ түлхүүрийг хэнд ч бүү өг, зураг дарж хадгалахгүй байхыг зөвлөж байна.</p>
            </div>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-2xl font-semibold">Кодоо оруулна уу</h2>
          <p className="text-ink-2">Баталгаажуулах апп дээрх «Council OS» эсвэл «darkhanchildrenscouncil.site» бичлэгийн 6 оронтой кодыг оруулна.</p>
        </>
      )}
      {error && <FormMessage>{error}</FormMessage>}
      <Field label="6 оронтой код" htmlFor="mfa-code">
        <Input
          id="mfa-code"
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={7}
          autoFocus
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/[^\d ]/g, ""))}
          aria-invalid={error ? true : undefined}
          className="text-center font-mono text-2xl tracking-[0.5em]"
          placeholder="000000"
        />
      </Field>
      <Button type="submit" className="w-full" size="lg" disabled={busy} aria-busy={busy}>
        {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Баталгаажуулах
      </Button>
    </form>
  );
}
