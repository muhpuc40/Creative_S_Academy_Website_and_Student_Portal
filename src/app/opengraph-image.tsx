import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { siteConfig } from "@/config/site";

// Website share image (Facebook, WhatsApp, LinkedIn, X ...). Used by every page
// that does not have its own. Built once at build time.

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const logo = await readFile(join(process.cwd(), "public/logo.png"), "base64");
const poppinsBold = await readFile(
  join(process.cwd(), "src/fonts/og-poppins-700.woff"),
);

export default async function OpengraphImage() {
  const host = siteConfig.url.replace(/^https?:\/\//, "");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        background: "linear-gradient(135deg, #B528D5 0%, #8437E7 100%)",
        fontFamily: "Poppins",
        color: "white",
      }}>
      <div style={{ display: "flex" }}>
        <div
          style={{
            display: "flex",
            background: "white",
            borderRadius: 24,
            padding: "20px 28px",
          }}>
          <img
            src={`data:image/png;base64,${logo}`}
            alt={siteConfig.name}
            width={440}
            height={120}
          />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 76, lineHeight: 1.1, maxWidth: 950 }}>
          {siteConfig.tagline}
        </div>
        <div style={{ marginTop: 24, fontSize: 30, opacity: 0.9 }}>
          Live classes · Recorded lessons · Certificates
        </div>
      </div>

      <div style={{ fontSize: 26, opacity: 0.85 }}>{host}</div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Poppins", data: poppinsBold, weight: 700, style: "normal" },
      ],
    },
  );
}
