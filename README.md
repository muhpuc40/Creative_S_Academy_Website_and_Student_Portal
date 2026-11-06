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
      courses/page.tsx      /courses, ?category=..., ?q=... (see "Course pages")
      courses/[slug]/       course details page + its share image (opengraph-image.tsx)
    (dashboard)/            STUDENT DASHBOARD (sidebar + topbar), never indexed
      layout.tsx
      dashboard/page.tsx    /dashboard (placeholder)
    opengraph-image.tsx     Website share image (1200x630)
    sitemap.ts robots.ts manifest.ts apple-icon.png favicon.ico
    not-found.tsx  globals.css
  components/
    site/                   only used by the public website
      layout/               SiteNavbar, CategoryBar, SiteFooter, AllCoursesMenu, search/SearchBox
      landing/              hero/, courses/, static/
      courses/              /courses page parts: CoursesHeader, CourseGrid, NoCourses
      course/               CourseCard, CoursePrice, StickyEnrollBar
        details/            course details page sections (hero, enroll card, curriculum ...)
      popups/               PopupManager, ModalPopup, CornerPopup
      common/               WhatsAppButton, LoginDrawer
      SiteUIProvider.tsx    opens/closes the login drawer
    dashboard/              only used by the student dashboard
      layout/               DashboardShell, DashboardSidebar, DashboardTopbar
    shared/                 used by both: Logo, MetaPixel, JsonLd
    ui/                     small building blocks: Button, Container, Modal, Breadcrumbs, Icons ...
  hooks/
    useOverlay.ts           Esc-to-close + page scroll lock for modals, drawers and menus
  config/
    site.ts                 site name, SEO texts, contact, route helpers
    dashboard.ts            dashboard sidebar items
  lib/
    api/                    client.ts, home.ts, courses.ts
    seo.ts                  pageMetadata(), JSON-LD helpers
    course.ts               course page numbers: totals, duration, countdown target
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
- The navbar hides on scroll down. While hidden it sets `data-nav-hidden` on `<html>`; the
  `sticky-under-nav` utility (globals.css) makes a sticky element move up into its place.

## SEO

- Every page: `export const metadata = pageMetadata({ title, description, path })` from `@/lib/seo`
  (title, description, canonical URL, Open Graph, Twitter card).
- `/opengraph-image`: the website share image, used by every page without its own.
- `/sitemap.xml`: home, `/courses`, every category and every published course.
- `/robots.txt`: blocks `/dashboard`, `/checkout`, `/api/`. Set `NEXT_PUBLIC_NOINDEX=true`
  on a staging server to block everything.
- JSON-LD: EducationalOrganization + WebSite (with a site search box) on the home page;
  BreadcrumbList + ItemList on `/courses`; Course (price, batches, rating) + BreadcrumbList on a course page.
- Google Search Console: put the verification code in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Course pages have their own share image: `app/(site)/courses/[slug]/opengraph-image.tsx`
  (title, category, price, next batch, thumbnail). Pass `image: null` to `pageMetadata()` for such pages.

## Search

The navbar search calls `GET /api/v1/courses?q=...` (course title search, added to the Laravel API).
Enter opens `/courses?q=...` (results page, not indexed). Recent searches are kept in localStorage.

## Course pages

| URL | Shows |
|-----|-------|
| `/courses` | every category with its courses (4 per row) |
| `/courses?category=graphic-design` | only that category (unknown slug: 404 page) |
| `/courses?q=react` | search results |
| `/courses/react-nextjs-mastery` | one course (API: `GET /api/v1/courses/{slug}`) |

- On `/courses` the category tabs (`CategoryBar`) float in the middle under the navbar and stay
  in view while you scroll (they move up when the navbar hides).
- Course pages are prerendered at build time (`generateStaticParams`); a course added later is
  rendered on its first visit and then cached. Sections without data are left out.
- The slug is URL data, so the course content is inside `<Suspense>` (`CourseSkeleton` while it
  loads): navigation to a course is instant, as Cache Components requires.
- Course page: hero, enroll card (preview video, price, countdown to the last enroll day,
  seats, Enroll / Share, what is included), section tabs, what you'll learn, curriculum
  (stages + modules, free preview videos), batches, fee and installments, reviews, FAQ,
  related courses, and a bottom Enroll bar on phones.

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

## Hero section

Chosen in the admin panel (Website > Hero settings), decided by `resolveHeroMode()` in `src/lib/hero.ts`:

| Course list | Hero content | Shows |
|---|---|---|
| on | off | Course list slider |
| off | on | Hero content slider (course list if no slide is shown) |
| off | off | Course list slider (the fallback) |
| on | on | Hero content slider if it has slides, else the course list. The admin panel never saves this (it is a choice of one); the rule only covers bad data. |

- Both sliders use the auto-slide time from `hero_slider_interval` (`status: false` = no auto-slide).
  Auto-slide pauses on touch, keyboard focus and while the tab is hidden (not on mouse hover: the hero is full width); with reduced motion it switches slides without animating; one slide = no arrows, dots or auto-slide.
- Each slide's background: `bg_image` (with a dark shade, white text), `bg_color` (white text on dark colors),
  both (image on top of the color) or neither (the site's default background).
- Shared code: `HeroCarousel` + `hooks/useCarousel.ts` (both sliders), `HeroBanner` (one hero content slide).

## Home API contract — `GET /api/v1/home`

Every part is optional. Send `null` (or leave it out) to hide it.
Image fields are full URLs (like `thumbnail` in the course API).

```json
{
  "data": {
    "display": {
      "default_course_list":  { "status": false, "value": null },
      "hero_content":         { "status": true,  "value": null },
      "hero_slider_interval": { "status": true,  "value": 5000 }
    },
    "hero": {
      "slides": [
        {
          "id": 1,
          "title": "Build a creative career with real skills",
          "subtitle": "Live batches, recorded lessons and mentor support.",
          "image": "https://api.creativesacademy.com/storage/hero/banner.jpg",
          "button_text": "Explore courses",
          "button_link": "/courses",
          "bg_color": "#1a1530",
          "bg_image": null
        }
      ]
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

- `display`: the switches from the admin panel (Website > Hero settings), by action name.
  New actions added on the backend arrive here automatically.
- `hero.slides`: the slides marked "Shown" (Website > Hero content), in slider order.
- `popups.*.type`: `"image"` (only the image, clickable if `link` is set) or `"design"` (image optional + title + body + button).
- `corner` is always just an image.
- `meta_pixel_id`: digits only, otherwise the pixel is not loaded.
- `whatsapp_number`: local `01XXXXXXXXX` or with country code; empty hides the button.

## Not built yet

- Auth: the Login drawer is UI only.
- Student panel, checkout and payment pages.
