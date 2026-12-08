import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} — ${SITE.slogan}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Static WOFF files (Satori cannot read WOFF2). Montserrat ExtraBold and Golos Text Medium from
// Google Fonts, SIL Open Font License 1.1; both cover Mongolian Cyrillic (Ө ө Ү ү).
const root = process.cwd();
const fontsPromise = Promise.all([
  readFile(join(root, "assets/fonts/Montserrat-ExtraBold.woff")),
  readFile(join(root, "assets/fonts/GolosText-Medium.woff")),
]);
const imagesPromise = Promise.all([
  readFile(join(root, "public/brand/mhz-logo-full-light.png")),
  readFile(join(root, "public/mascot/dazukhan-256.png")),
]);

const STRIPES = ["#13b24c", "#f5841c", "#15489c", "#a53e99", "#e52027", "#2d93d1"];

export default async function Image() {
  const [[display, body], [logo, mascot]] = await Promise.all([fontsPromise, imagesPromise]);
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  const mascotSrc = `data:image/png;base64,${mascot.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#0b2d6b", fontFamily: "Golos" }}>
        <div style={{ position: "relative", flex: 1, display: "flex", overflow: "hidden", background: "linear-gradient(135deg, #15489c 0%, #0b2d6b 70%, #071d47 100%)" }}>
          <div style={{ position: "absolute", right: -120, top: -160, width: 560, height: 560, borderRadius: 9999, background: "rgba(45,147,209,0.28)" }} />
          <div style={{ position: "absolute", right: 70, bottom: -190, width: 380, height: 380, borderRadius: 9999, background: "#f5841c" }} />
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 0 56px 72px", width: 830 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <img src={logoSrc} width={330} height={79} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontFamily: "Montserrat", fontSize: 60, lineHeight: 1.08, color: "#ffffff", letterSpacing: -1.5 }}>Дархан-Уул аймгийн Хүүхдийн Зөвлөл</div>
              <div style={{ display: "flex", marginTop: 28, fontSize: 34, color: "#f5841c" }}>{SITE.slogan}</div>
            </div>
            <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.7)" }}>{SITE.domain}</div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", flex: 1, paddingBottom: 24 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <img src={mascotSrc} width={256} height={400} />
          </div>
        </div>
        <div style={{ display: "flex", height: 16 }}>
          {STRIPES.map((c) => <div key={c} style={{ flex: 1, background: c }} />)}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Montserrat", data: display, weight: 800, style: "normal" },
        { name: "Golos", data: body, weight: 500, style: "normal" },
      ],
    },
  );
}
