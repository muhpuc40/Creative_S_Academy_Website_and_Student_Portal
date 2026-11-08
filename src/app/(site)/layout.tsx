import { Suspense } from "react";
import { PageScrollbar } from "@/components/shared/PageScrollbar";
import { LoginDrawer } from "@/components/site/common/LoginDrawer";
import { WhatsAppButton } from "@/components/site/common/WhatsAppButton";
import { SiteFooter } from "@/components/site/layout/SiteFooter";
import { SiteNavbar } from "@/components/site/layout/SiteNavbar";
import { PopupManager } from "@/components/site/popups/PopupManager";
import { SiteUIProvider } from "@/components/site/SiteUIProvider";
import { getCombos } from "@/lib/api/combos";
import { getCoursesByCategory } from "@/lib/api/courses";
import { getHomeData } from "@/lib/api/home";
import { getPopups } from "@/lib/api/popups";

/**
 * Public website shell: navbar, footer, WhatsApp button, popups and the login drawer.
 *
 * The layout itself waits for nothing: each part that needs API data loads it inside its own
 * <Suspense>, so the page never waits for the shell (Next.js "instant" rule). The fallbacks
 * are the same parts without data, so nothing jumps when the data arrives.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <SiteUIProvider>
      <Suspense fallback={<SiteNavbar groups={[]} combos={[]} />}>
        <Navbar />
      </Suspense>
      {/* the page scrolls inside this box; the navbar sits on top of it (see .page-scroll in globals.css) */}
      <div id="page-scroll" className="page-scroll">
        <main>{children}</main>
        <Suspense fallback={<SiteFooter categories={[]} />}>
          <Footer />
        </Suspense>
      </div>
      <PageScrollbar />
      <Suspense fallback={null}>
        <WhatsApp />
      </Suspense>
      <LoginDrawer />
      <Suspense fallback={null}>
        <Popups />
      </Suspense>
    </SiteUIProvider>
  );
}

async function Navbar() {
  const [groups, combos] = await Promise.all([getCoursesByCategory(), getCombos()]);
  return <SiteNavbar groups={groups} combos={combos} />;
}

async function Footer() {
  const groups = await getCoursesByCategory();
  return <SiteFooter categories={groups.map((g) => g.category)} />;
}

async function WhatsApp() {
  const { settings } = await getHomeData();
  return <WhatsAppButton number={settings.whatsapp_number} message={settings.whatsapp_message} />;
}

async function Popups() {
  return <PopupManager {...await getPopups()} />;
}
