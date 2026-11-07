import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { siteConfig } from "@/config/site";
import { getCourse } from "@/lib/api/courses";
import { formatDate } from "@/lib/format";

// Share image of one course (Facebook, WhatsApp, LinkedIn, X ...):
// category, title, price, next batch and the course thumbnail.
// The font has no "৳" sign, so the price is written as "BDT 8,000".

export const alt = `A course at ${siteConfig.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const logo = await readFile(join(process.cwd(), "public/logo.png"), "base64");
const poppinsBold = await readFile(
  join(process.cwd(), "src/fonts/og-poppins-700.woff"),
);
const money = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export default async function CourseOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const course = await getCourse((await params).slug);
  const thumbnail = course?.thumbnail
    ? await asDataUrl(course.thumbnail)
    : null;
  const price = course?.price;
  const start = formatDate(course?.upcoming_batches[0]?.start_date ?? null);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#1a1530",
        fontFamily: "Poppins",
        color: "white",
      }}>
      <div
        style={{
          position: "absolute",
          top: -220,
          left: -160,
          width: 620,
          height: 620,
          borderRadius: 9999,
          background: "#b528d5",
          opacity: 0.45,
          filter: "blur(120px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -260,
          right: 120,
          width: 560,
          height: 560,
          borderRadius: 9999,
          background: "#8437e7",
          opacity: 0.45,
          filter: "blur(120px)",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 56,
          width: thumbnail ? 700 : 1200,
        }}>
        <div style={{ display: "flex" }}>
          <div
            style={{
              display: "flex",
              background: "white",
              borderRadius: 18,
              padding: "12px 18px",
            }}>
            <img
              src={`data:image/png;base64,${logo}`}
              alt={siteConfig.name}
              width={256}
              height={70}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          {course?.category && (
            <div style={{ display: "flex" }}>
              <div
                style={{
                  fontSize: 24,
                  padding: "6px 18px",
                  borderRadius: 9999,
                  background: "rgba(255,255,255,0.12)",
                }}>
                {course.category.name}
              </div>
            </div>
          )}
          <div
            style={{
              marginTop: 20,
              fontSize: thumbnail ? 56 : 72,
              lineHeight: 1.1,
            }}>
            {course?.title ?? siteConfig.name}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontSize: 28,
          }}>
          {price && (
            <div
              style={{
                display: "flex",
                padding: "10px 24px",
                borderRadius: 9999,
                background: "linear-gradient(135deg, #B528D5 0%, #8437E7 100%)",
              }}>
              {price.final > 0 ? `BDT ${money.format(price.final)}` : "Free"}
            </div>
          )}
          {start && (
            <div style={{ opacity: 0.85 }}>{`Next batch: ${start}`}</div>
          )}
        </div>
      </div>

      {thumbnail && (
        <div
          style={{ display: "flex", alignItems: "center", paddingRight: 56 }}>
          <img
            src={thumbnail}
            alt={course?.title ?? ""}
            width={444}
            height={250}
            style={{
              borderRadius: 24,
              objectFit: "cover",
              border: "4px solid rgba(255,255,255,0.15)",
            }}
          />
        </div>
      )}
    </div>,
    {
      ...size,
      fonts: [
        { name: "Poppins", data: poppinsBold, weight: 700, style: "normal" },
      ],
    },
  );
}

/** The thumbnail inlined, so a slow or broken image host only drops the picture, never the whole image. */
async function asDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type") ?? "";
    // the image renderer (Satori) draws PNG, JPEG and GIF only
    if (!res.ok || !/^image\/(png|jpe?g|gif)/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}
