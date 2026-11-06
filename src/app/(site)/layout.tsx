import { PageScrollbar } from "@/components/shared/PageScrollbar";
import { LoginDrawer } from "@/components/site/common/LoginDrawer";
import { WhatsAppButton } from "@/components/site/common/WhatsAppButton";
import { SiteFooter } from "@/components/site/layout/SiteFooter";
import { SiteNavbar } from "@/components/site/layout/SiteNavbar";
import { SiteUIProvider } from "@/components/site/SiteUIProvider";
import { getCoursesByCategory } from "@/lib/api/courses";
import { getHomeData } from "@/lib/api/home";

/** Public website shell: navbar, footer, WhatsApp button and the login drawer. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [{ settings }, groups] = await Promise.all([getHomeData(), getCoursesByCategory()]);

  return (
    <SiteUIProvider>
      <SiteNavbar groups={groups} />
      {/* the page scrolls inside this box; the navbar sits on top of it (see .page-scroll in globals.css) */}
      <div id="page-scroll" className="page-scroll">
        <main>{children}</main>
        <SiteFooter categories={groups.map((g) => g.category)} />
      </div>
      <PageScrollbar />
      <WhatsAppButton number={settings.whatsapp_number} message={settings.whatsapp_message} />
      <LoginDrawer />
    </SiteUIProvider>
  );
}
