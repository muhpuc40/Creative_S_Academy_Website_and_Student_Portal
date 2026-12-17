"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/format";

/**
 * The certificate as the API draws it (the same template as the PDF: a 297 x 210 mm sheet),
 * scaled to the width of its box. The box keeps the sheet's shape, so nothing jumps while the
 * scale is worked out; the sheet fades in once it fits.
 */
export function CertificateSheet({ html }: { html: string }) {
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const outer = box.current;
    const inner = sheet.current;
    if (!outer || !inner) return;

    const fit = () => setScale(outer.clientWidth / inner.offsetWidth);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="certificate-host relative aspect-[297/210] w-full overflow-hidden rounded-lg ring-1 ring-line">
      {/* the site's own Poppins (the PDF uses the same font from the API) */}
      <style>{FONT_CSS}</style>
      <div
        ref={sheet}
        className={cn("absolute left-0 top-0 w-max origin-top-left transition-opacity", scale === null && "opacity-0")}
        style={scale === null ? undefined : { transform: `scale(${scale})` }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

/** Font weights as in the PDF: medium labels, semibold headings. */
const FONT_CSS = `
.certificate-host .cert, .certificate-host .cert .subtitle, .certificate-host .cert .label {
  font-family: var(--font-poppins), Helvetica, Arial, sans-serif;
}
.certificate-host .cert .subtitle, .certificate-host .cert .label { font-weight: 500; }
.certificate-host .cert .title, .certificate-host .cert .name, .certificate-host .cert .course, .certificate-host .cert .value { font-weight: 600; }
`;
