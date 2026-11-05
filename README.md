# Creative S Academy — Website (creativesacademy.com)

Next.js 16 (App Router, Cache Components) + React 19 + Tailwind CSS v4.
This app is the public website, and later the full student panel.

## Run it

```bash
npm install
cp .env.example .env.local   # then set NEXT_PUBLIC_API_URL to your Laravel URL
npm run dev                  # http://localhost:3000
```

Laravel must be running (for example `php artisan serve` → `http://127.0.0.1:8000`).
If the API is down the page still loads: sections without data are simply hidden
or show their default design.

## Folder structure

The public website and the student dashboard are two separate parts, each with
its own layout and its own components folder.

```
src/
  app/
    layout.tsx              Root: fonts, default SEO, Meta Pixel (shared by both parts)
    (site)/                 PUBLIC WEBSITE (navbar + footer)
      layout.tsx            SiteNavbar, SiteFooter, WhatsApp button, Login drawer
      page.tsx              Landing page
    (dashboard)/            STUDENT DASHBOARD (sidebar + topbar), never indexed
      layout.tsx
      dashboard/page.tsx    /dashboard (placeholder)
    opengraph-image.tsx     Website share image (1200x630)
    sitemap.ts robots.ts manifest.ts apple-icon.png favicon.ico
    not-found.tsx  globals.css
  components/
    site/                   only used by the public website
      layout/               SiteNavbar, SiteFooter, AllCoursesMenu, search/SearchBox
      landing/              hero/, courses/, static/
      course/               CourseCard, CoursePrice, StickyEnrollBar
      popups/               PopupManager, ModalPopup, CornerPopup
      common/               WhatsAppButton, LoginDrawer
      SiteUIProvider.tsx    opens/closes the login drawer
    dashboard/              only used by the student dashboard
      layout/               DashboardShell, DashboardSidebar, DashboardTopbar
    shared/                 used by both: Logo, MetaPixel, JsonLd
    ui/                     small building blocks: Button, Container, Modal, Icons ...
  hooks/
    useOverlay.ts           Esc-to-close + page scroll lock for modals, drawers and menus
  config/
    site.ts                 site name, SEO texts, contact, route helpers
    dashboard.ts            dashboard sidebar items
  lib/
    api/                    client.ts, home.ts, courses.ts
    seo.ts                  pageMetadata(), JSON-LD helpers
    pixel.ts storage.ts format.ts
  types/api.ts
  fonts/                    self-hosted Inter + Poppins
```

## Page scrolling

- The page scrolls inside `#page-scroll` (a full-screen box, `.page-scroll` in `app/globals.css`),
  not the window. The fixed navbar sits on top of it, so the navbar covers the scrollbar,
  and the scrollbar track starts under the navbar.
- Website: the box is in `app/(site)/layout.tsx`. Dashboard: in `DashboardShell.tsx` (topbar 64px).
- `--nav-h` in `globals.css` = navbar height. If you change the navbar height, change it too.

## SEO

- Every page: `export const metadata = pageMetadata({ title, description, path })` from `@/lib/seo`
  (title, description, canonical URL, Open Graph, Twitter card).
- `/opengraph-image`: the website share image, used by every page without its own.
- `/sitemap.xml`: only real pages. Turn on `INCLUDE.coursesPage` / `INCLUDE.coursePages`
  in `src/app/sitemap.ts` when those pages are built.
- `/robots.txt`: blocks `/dashboard`, `/checkout`, `/api/`. Set `NEXT_PUBLIC_NOINDEX=true`
  on a staging server to block everything.
- JSON-LD (EducationalOrganization + WebSite) on the home page.
- Google Search Console: put the verification code in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Later, for course pages: course JSON-LD + a per-course share image (see the TODO at the end of `src/lib/seo.ts`).

## Search

The navbar search calls `GET /api/v1/courses?q=...` (course title search, added to the Laravel API).
Enter opens `/courses?q=...` (results page not built yet). Recent searches are kept in localStorage.

## Caching

API data is cached with `"use cache"` + `cacheLife("minutes")`, so the landing page is
prerendered and refreshed in the background (about every minute). Admin changes show up
within a few minutes without a redeploy.

## Popups

| Popup   | Shows when                                   | Remembered in    |
|---------|----------------------------------------------|------------------|
| Welcome | first visit only                             | localStorage     |
| Promo   | once per browser session (not in the same session as Welcome) | sessionStorage |
| Corner  | after a few seconds, until closed (per session); waits until a modal is closed | sessionStorage |

No data from the API = the popup never shows.
To test again, clear the site's storage in the browser DevTools (Application tab).

## Home API contract — `GET /api/v1/home`

Every part is optional. Send `null` (or leave it out) to hide it.
Image fields are full URLs (like `thumbnail` in the course API).

```json
{
  "data": {
    "hero": {
      "title": "Build a creative career with real skills",
      "subtitle": "Live batches, recorded lessons and mentor support.",
      "image": "https://api.creativesacademy.com/storage/hero/banner.jpg",
      "button_text": "Explore courses",
      "button_link": "/courses"
    },
    "popups": {
      "welcome": {
        "type": "design",
        "image": "https://.../welcome.jpg",
        "title": "Welcome to Creative S Academy",
        "body": "Get 20% off your first course this week.",
        "button_text": "See courses",
        "link": "/courses"
      },
      "promo": {
        "type": "image",
        "image": "https://.../promo.jpg",
        "link": "/courses"
      },
      "corner": {
        "image": "https://.../corner.png",
        "link": "https://wa.me/8801XXXXXXXXX"
      }
    },
    "settings": {
      "meta_pixel_id": "123456789012345",
      "whatsapp_number": "01712345678",
      "whatsapp_message": "Hi, I need help choosing a course."
    }
  }
}
```

- `hero: null` → the default hero with a slider of all courses.
- `popups.*.type`: `"image"` (only the image, clickable if `link` is set) or `"design"` (image optional + title + body + button).
- `corner` is always just an image.
- `meta_pixel_id`: digits only, otherwise the pixel is not loaded.
- `whatsapp_number`: local `01XXXXXXXXX` or with country code; empty hides the button.

## Not built yet

- All courses page (`/courses`, also `?category=` and `?q=`).
- Course details page (`/courses/{slug}`): `StickyEnrollBar` is ready for it. The API needs a "find by slug" endpoint.
- Auth: the Login drawer is UI only.
- Student panel, checkout and payment pages.
