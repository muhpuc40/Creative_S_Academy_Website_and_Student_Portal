# Creative S Academy — Website (creativesacademy.com)

Next.js 16 (App Router, Cache Components) + React 19 + Tailwind CSS v4.
This app is the public website and the student panel (dashboard).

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
      courses/              /courses (?category, ?q) and /courses/{slug} (+ its share image)
      combos/               /combos and /combos/{slug}
      checkout/             /checkout?course= or ?combo= (batch, plan, voucher, place order)
      login/ register/ forgot-password/
    (dashboard)/            STUDENT DASHBOARD (sidebar + topbar), never indexed
      dashboard/page.tsx    /dashboard home
      dashboard/courses/    My courses; [slug]/(tabs)/ = one course (Overview, Content, Schedule,
                            Results, Attendance, Resources); [slug]/modules/[moduleId] = classroom
      dashboard/payments/   orders and /dashboard/payments/{orderNo} (pay page)
      dashboard/notifications/
    api/                    route handlers (browser -> Next -> Laravel with the httpOnly token):
                            auth/* (login, sign-up, reset, expired), student/* (checkout, payments,
                            items, classes, assignments, exams, uploads, notifications, push),
                            search (navbar live search, from the cached course list)
    classes/[id]/join/      Join link of a live class (redirects to the meeting)
    resources/[itemId]/open Opens a course resource (Laravel marks it done, then the signed file)
    opengraph-image.tsx sitemap.ts robots.ts manifest.ts not-found.tsx globals.css
  components/
    site/                   only used by the public website
      layout/               SiteNavbar, AllCoursesMenu, CategoryBar, SiteFooter, search/SearchBox
      landing/              hero/, courses/, static/
      courses/ combos/ course/ (course/details = course page sections)
      auth/                 login / sign-up / reset forms and steps
      checkout/ cart/       CheckoutForm, EnrollLink
      popups/               PopupManager, ModalPopup, CornerPopup
      common/               PageHeader, DarkHero (course/combo hero pieces), WhatsAppButton, LoginDrawer
      SiteUIProvider.tsx    opens/closes the login drawer
    dashboard/              only used by the student dashboard
      layout/               DashboardShell, DashboardSidebar, DashboardTopbar, AccountBadge, LogoutButton
      learn/                course header + tabs, outline; classroom/ (VideoPlayer, UploadBox, item panels)
      notifications/        bell, feed, browser-notification prompt and settings
      payments/             PayForm
      common/               PageTitle, JoinNotice
    shared/                 used by both: Logo, MetaPixel, JsonLd
    ui/                     small building blocks: Button, Container, Modal, Breadcrumbs, Icons ...
  hooks/                    useOverlay, useCarousel, useCountdown, useSignedIn
  config/                   site.ts (name, SEO texts, contact, routes), dashboard.ts (sidebar items)
  lib/
    api/                    public Laravel API (cached): home, courses, combos, popups, payments
    auth/                   token cookie, calls to Laravel, session (GET me)
    student/ learn/         dashboard data (server) + browser calls (client) + labels;
                            learn/client.ts also has the chunked upload (uploadInPieces)
    notifications/          bell store, browser push
    cart/                   what "Enroll now" carries to checkout
    seo.ts course.ts offer.ts format.ts pixel.ts storage.ts hero.ts popups.ts
  types/                    api.ts (public), auth.ts, student.ts, learn.ts
  fonts/                    self-hosted Inter + Poppins
public/sw.js                service worker: browser notifications only (no caching)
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
- `/sitemap.xml`: home, `/courses`, every category, every published course, `/combos` and every combo on offer.
- `/robots.txt`: blocks `/dashboard`, `/checkout`, `/api/`. Set `NEXT_PUBLIC_NOINDEX=true`
  on a staging server to block everything.
- JSON-LD: EducationalOrganization + WebSite (with a site search box) on the home page;
  BreadcrumbList + ItemList on `/courses` and `/combos`; Course (price, batches, rating) + BreadcrumbList on a course page;
  Product (price, valid until the deadline, its courses) + BreadcrumbList on a combo page.
- Google Search Console: put the verification code in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.
- Course pages have their own share image: `app/(site)/courses/[slug]/opengraph-image.tsx`
  (title, category, price, next batch, thumbnail). Pass `image: null` to `pageMetadata()` for such pages.

## Search

The navbar search calls this site's `GET /api/search?q=...`, which searches course titles in the
cached course list (the same one the menus use), so typing never reaches Laravel.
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

## Combo pages

Several courses sold together for one price (admin: Sales > Combo offers).

| URL | Shows |
|-----|-------|
| `/combos` | every combo on offer (3 per row): picture, its courses, price, deadline |
| `/combos/full-stack-developer-pack` | one combo (API: `GET /api/v1/combos/{slug}`; ended or unknown: 404 page) |

- Navbar: "Combos" beside "All courses" opens a menu of every combo (desktop). On phones and tablets
  there is no extra button: the "All courses" sidebar lists the combos under the course categories.
  Both are left out when there is no combo on offer.
- Combo page: hero, combo card (price, you save, countdown to the deadline, Enroll / Share,
  the courses inside), each course with a "View full course" link, the price breakdown, and the
  bottom Enroll bar on phones. Only what the API sends; no other combos.
- The Enroll buttons and the bottom bar take an `Offer` (`src/lib/offer.ts`): a course or a combo.
  The combo checkout link is `/checkout?combo={id}` (`routes.enrollCombo`, not built yet).

## Caching

API data is cached with `"use cache"` + `cacheLife("minutes")`, so pages are prerendered
and refreshed in the background (about every minute). Admin changes show up within a few
minutes without a redeploy.

Layouts never `await` API data at the top. Each part that needs data (navbar, footer, WhatsApp
button, popups, Meta Pixel) is a small async component inside its own `<Suspense>`, with the
same part without data as the fallback. Otherwise, once the cache goes stale, Next.js dev
shows "encountered uncached data during prerendering or a navigation" for the layout.

### API requests (`src/lib/api/`)

| Loader | Requests | Used by |
|--------|----------|---------|
| `getHomeData()` | `GET /home` | root + site layout (settings), home page (hero, display) |
| `getCatalog()` | `GET /categories` (every category with its published courses) | every course list: navbar menu, footer, home, `/courses`, a category, search results, related courses, sitemap |
| `getCourse(slug)` | `GET /courses/{slug}` | course page + its share image |
| `getCombos()` / `getCombo(slug)` | `GET /combos`, `GET /combos/{slug}` | `/combos`, a combo page, sitemap |
| `getPopups()` | `GET /popups` | site layout (popups on every page) |

So a page costs the API 3 requests (4 on a course page), however many categories there are.
`getCoursesByCategory()`, `getCategoryCourses()`, `searchCourses()` and `getRelatedCourses()` work
on the cached catalog in memory. Only the navbar's live search calls the API from the browser.

A failed API answer is cached for a few seconds only (`RETRY_SOON` in `client.ts`), so a short
Laravel hiccup does not leave the site empty for minutes.

## Popups

Made in the admin panel (Website > Popups), loaded once per page by the site layout
(`getPopups()` → `GET /api/v1/popups`) and shown by `PopupManager` on every page of the site.

| Setting | What it does |
|---------|--------------|
| Kind | **Modal** (image optional + title + text + button, in the middle) or **Corner** (small image bottom-left, optional link) |
| Pages | `*` every page · `/` home only · `/courses/*` every page under /courses (not /courses itself) · `/courses/ui-ux` that page |
| Delay | seconds after the visitor **arrived on the site**; changing pages does not restart it |
| How often | `once` (first time ever = the welcome popup) · `per_visit` (once per visit) · `daily` (once a day) · `always` (every page) |

- Every popup follows its own settings: all popups that match a page appear, each when its delay is over.
- One modal and one corner popup on screen at a time. One whose time comes while another of its kind
  is open waits and appears right after that one is closed. The corner popup also waits while a modal is open.
- A popup counts as seen when it appears. The rules are in `src/lib/popups.ts`.
- Memory in the browser: localStorage `csa:popups-seen` (day each popup was last shown) and
  sessionStorage `csa:visit` (when this visit started, popups shown in it). A visit = the browser tab's session.
- To test again, clear the site's storage in DevTools (Application tab).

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
- `corner` is always just an image.
- `meta_pixel_id`: digits only, otherwise the pixel is not loaded.
- `whatsapp_number`: local `01XXXXXXXXX` or with country code; empty hides the button.

## Not built yet

- Affiliate ref links: `?ref=CODE` isn't handled yet (the `csa_visitor` cookie that sign-up sends is never set).
- Dashboard home cards (upcoming classes, pending assignments, certificates).
- Student settings: profile, password change, devices, light/dark theme.
- Certificates.
