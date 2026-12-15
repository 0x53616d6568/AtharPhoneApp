# أثر — Athar Mobile

تطبيق الهاتف الرسمي لمنصّة **أثر — السجل الرقمي لذاكرة الثورة** (مؤسسة فداء).
Mobile companion to the Athar web platform: the digital register of the memory of the
Tunisian revolution (17 December 2010 → 14 January 2011).

- **الموقع / Site:** https://athar-demo-chi.vercel.app
- **الواجهة البرمجية / API:** https://athar-demo-chi.vercel.app/api/v1
- **النسخة التجريبية:** كل الأسماء والسير والشهادات وهميّة (`is_demo: true`).

The repository also contains the private **family community** ("مساحة العائلات") —
on-device demo by default, real accounts when live mode is on — and its backend microservice
in [`family-service/`](family-service/README.md), with the full backend handoff in
[`docs/backend/`](docs/backend/README.md).

---

## 1. What it does

Authentic Tunisian flag (official 2:3, unmodified) in the home masthead, Reem Kufi
display titles, flag-red brand colour, and code-drawn artwork throughout
(jasmine candle crown, jasmine garland on catalogue cards).

| الشاشة | Screen | Content |
| --- | --- | --- |
| الرئيسية | `HomeScreen` | Flag masthead + mission, one search action, live totals, ways in (incl. مساحة العائلات), the Chabbi poem, first days of the revolution |
| السجل | `RegisterScreen` | Search by name / governorate / date range / place, sorting, pagination; martyr cards carry a jasmine garland between the data and the entry arrow |
| الخريطة | `MapScreen` | Clickable Tunisia graphic: real martyr coordinates grouped into counted clusters, expandable name lists, memorial diamonds, date filter, per-region list, link to the detailed OpenStreetMap map |
| شمعة | `CandleScreen` | Light a candle in the public register (reviewed before its message shows) or keep one on the device; share the message |
| المزيد | `MoreScreen` | Every secondary destination + local data controls |
| ملفّ الشهيد | `MartyrScreen` | Identity, dates, biography (AR/FR), gallery, testimonies, linked memorials, record hash |
| النصب التذكارية | `MonumentsScreen` | Memorials filtered by governorate |
| السير في الذاكرة | `WalkScreen` | Visit route through the nearest memorials, from the visitor's position or a governorate; can be kept offline |
| مسح رمز النصب | `ScanScreen` | Reads the QR code of a memorial plaque, or a typed code |
| نصب تذكاري | `MonumentScreen` | Photo, story, coordinates, directions, the names it honours |
| الخط الزمني | `TimelineScreen` | The 29 days, each linking to that day's records |
| شارك شهادة | `TestifyScreen` | Text, photo, audio, video or document, with consent and three scopes; a draft kept on the phone |
| متابعة شهادة | `TrackScreen` | Status of a testimony by its code, and withdrawal of consent |
| اسأل الأثر | `AskScreen` | Free-text search over the verified register, example queries |
| إحصائيات | `StatsScreen` | Totals, by governorate, by day (bar chart), by age band |
| البيانات المفتوحة | `DevelopersScreen` | Endpoints, OpenAPI, downloadable exports, citation, licence |
| كيف تساهم | `ContributeScreen` | Five ways to help, no money involved |
| حماية المعطيات | `PrivacyScreen` | Plain-language data protection commitments |
| الإعدادات | `SettingsScreen` | Language (Arabic/French/English), text size, spacing, link emphasis, reduced motion |
| مساحة العائلات | `FamilyGateScreen` / `FamilySpaceScreen` | Private, verified-families-only space: the public gate (which reveals nothing) → access states → four tabs (المجتمع، المجموعات، الرسائل، مساحتي), composer, story, group, chat, requests, report, settings, guidelines. Designed for elderly users with little tech experience: large targets (≥48px), plain language, one primary action per view |

### Honest scope

Reading goes through the website's open API (`GET`). Writing goes through three
public endpoints of the same site, over HTTPS only:

- **Candles** (`POST /api/candles`): a public candle waits for review before its
  message is shown. A candle can also stay on the device only.
- **Testimony** (`POST /api/testimonies`): text, photo (12 MB), audio (40 MB),
  video (60 MB from the phone) or document (15 MB). The server checks the real
  file type, scans it and strips photo location data. Recording on the spot and
  larger videos use the website form.
- **Track** (`POST /api/testimonies/status`): status and withdrawal of consent.
- **Ask** sends the query straight to `/martyrs`: answers are real records,
  never generated prose.
- **Family space** has two modes. By default it is a demo kept on the device
  (`features/family-community/mock.ts`). With `EXPO_PUBLIC_FAMILY_LIVE=true` it
  uses real accounts through the website: activation code, family creation, join
  code, approvals, memories and chat. Access is always decided by the server.

Not done: several files in one testimony, push notifications, SMS delivery.

### Links and QR codes

Plaques carry `https://<site>/q/{code}`. The scanner opens only addresses of the
register's own site and refuses any other. `athar://m/ATH-0001`,
`athar://monuments/{slug}` and `athar://q/{code}` open the same screens.
Opening the site's `https://` links directly in the app needs the store signing
certificate published on the site (`assetlinks.json`, `apple-app-site-association`),
so it comes with the first signed build.

### Permissions

| Permission | Why | When |
| --- | --- | --- |
| Camera | read a plaque's QR code; no picture is taken | on the scan screen |
| Location | order the nearest memorials; computed on the phone, never sent | on request, once, in the memory walk |

---

## 2. Tech stack

- **Expo SDK 58** (`expo ~58.1.3`), **React Native 0.88.2**, **React 19.3**
- **TypeScript** strict, no path aliases (plain relative imports)
- **React Navigation 7** — native-stack + bottom-tabs
- **AsyncStorage 2.2** for cache and drafts
- **expo-status-bar**, **expo-constants**, **expo-linking**, **expo-splash-screen**
- **expo-camera** (QR codes), **expo-location** (memory walk),
  **expo-document-picker** + **expo-file-system** (testimony files)
- **@expo/vector-icons** (outlined Ionicons) for every icon
- **react-native-svg** for the code-drawn map, flag, candle vigil and jasmine
  artwork — no stock imagery, no generated people
- **@expo-google-fonts** + **expo-font**: Reem Kufi (display — the register's
  wordmark face), Readex Pro (text), Aref Ruqaa (hand) — the same families as the
  web register — plus its wordmark font (Amiri subset) and Cinzel for the Latin
  wordmark, converted from the web's woff2 files to TTF
- **react-native-web** + **react-dom** for the web build used in verification
- No maps SDK and no router: the map is a projected SVG of Tunisia, navigation
  is React Navigation.
- **Family microservice** (`family-service/`): Fastify + Drizzle ORM on
  PostgreSQL (Neon), its own database (`athar_family`), separate deployment —
  the public website API is unchanged. See [`docs/backend/microservice-plan.md`](docs/backend/microservice-plan.md).

Every library, font and image is listed with its licence in [`CREDITS.md`](CREDITS.md).

---

## 3. Project structure

```
athar-mobile/
├── App.tsx                    # SafeAreaProvider → NavigationContainer → RootNavigator
├── navigation/
│   ├── RootNavigator.tsx      # Tabs + stack, navigation theme
│   └── types.ts               # RootStackParamList, TabParamList, useAppNavigation()
├── screens/                   # One file per screen
│   ├── family/                # Family space: gate, access, space (4 panels),
│   │                          # composer, story, group, chat, requests, report…
│   └── …                      # Home, Register, Map, Candle, Martyr, …
├── components/
│   ├── ui/index.tsx           # Text, Icon, Screen, PageHeader, Card, Button, Field,
│   │                          # Chip, SectionTitle, Stat, KeyValue, Badge, Divider,
│   │                          # Loading/Error/Empty states, Offline/Stale banners
│   ├── rows.tsx               # MartyrRow (jasmine garland), MonumentRow,
│   │                          # DemoNote, InfoNote, BarRow
│   ├── identity/              # TunisianFlag, JasmineChain, MosaicMark,
│   │                          # ArchiveBanner, ArchMark (code-drawn SVG identity)
│   └── candle/                # CandleArt (vigil scene), VigilGlow
├── features/
│   └── family-community/      # Family domain: types (client contract), demo
│                              # adapter, provider, primitives, cards
├── hooks/
│   └── useResource.ts         # loading / refreshing / error / cache / stale semantics
├── lib/
│   ├── api.ts                 # Typed GET client, ApiError (network|timeout|http|parse)
│   ├── design-tokens.ts       # colours, spacing, radii, type scale, layout
│   ├── catalog.ts             # Source-string translation catalog (AR/FR/EN)
│   ├── format.ts              # Arabic dates, numbers, age, haversine, hashes
│   ├── links.ts               # Accepted links and QR codes
│   ├── walk.ts                # Memory walk route
│   ├── date-input.ts          # Typed dates and periods
│   ├── public-write.ts        # POST client: candles, testimonies, tracking
│   ├── storage.ts             # AsyncStorage wrapper + timestamped cache
│   └── strings.ts             # nav labels, app copy, relation/scope labels
├── family-service/            # Private family microservice (Fastify + Drizzle)
├── docs/backend/              # Backend handoff: API, data model, security,
│                              # frontend contract, microservice plan (D1–D7)
├── .verify/                   # Headless screenshot harness (Edge) for visual QA
└── types/
    ├── api.ts                 # Models matching the backend serialisers
    └── env.d.ts               # process.env declaration
```

**Data flow:** screen → `useResource(key, loader, { cacheKey })` → `lib/api.ts` →
backend. Every screen therefore has loading, success, empty, error, offline and
stale-cache states without duplicating logic.

`useResource` semantics:

- cached payload is shown instantly, then replaced by the network response;
- `fromCache` is true **only** when the visible data came from the cache *and* the
  refresh failed — a successful background refresh never shows the stale banner;
- an offline refresh with a cached payload keeps the content and raises the banner;
  an offline refresh with nothing cached shows the error state with retry.

---

## 4. Running it

### Prerequisites

- Node.js ≥ 20
- The **Expo Go** app on the phone (SDK 58 client)

### Install

```powershell
npm install
```

### Start for the phone (same Wi-Fi)

```powershell
npx expo start --clear
```

Scan the QR code with Expo Go. If the phone cannot reach the PC, allow `node.exe`
through Windows Firewall on the private network, or use `npx expo start --tunnel`
(needs an Expo account).

### Web (quick check)

```powershell
npx expo start --web
```

### Android APK

```powershell
$env:EXPO_PUBLIC_API_BASE = "https://your-site.example/api/v1"
$env:EXPO_PUBLIC_FAMILY_LIVE = "true"     # leave unset for the on-device family demo
npx expo prebuild --platform android
cd android; .\gradlew.bat assembleRelease
```

Needs the Android SDK and a JDK. The file is written to
`android/app/build/outputs/apk/release/app-release.apk`. Both variables are fixed
at build time. The generated project signs with the **debug key**: good for a
demonstration, not for a store release. `android/` is generated and not committed.

### Family microservice

```powershell
cd family-service
Copy-Item .env.example .env   # set DATABASE_URL (Neon), PORT defaults to 4310
npm install
npm run db:migrate            # apply Drizzle migrations
npm run dev                   # or: npm run build && npm start
npm test                      # no database needed
```

Set `FAMILY_AUTH_KEY` (`openssl rand -hex 32`) as well: accounts need it. To run the
service with the website, use the website's `docker-compose.family.yml`. See
[`family-service/README.md`](family-service/README.md); the original design is in
[`docs/backend/`](docs/backend/README.md).

### Checks

```powershell
npm run typecheck
npm run lint
npm test                              # links, dates, walk, translations
npx expo export --platform web        # production web bundle
npx expo install --check              # dependency versions vs SDK 58
cd family-service; npm run typecheck; npm test
```

> Visual QA uses the headless-Edge harness in `.verify/` (`shot.ps1`, scenarios:
> home, register, candle, gate, space… at 320–1024px, AR/FR/EN, light/dark).
> `expo export` deletes `dist/`, so re-copy `.verify/harness-src.html` to
> `dist/__harness.html` and re-run `node .verify\make-labels.js` after each export.

---

## 5. API surface used

Public website API:

| Endpoint | Use |
| --- | --- |
| `GET /martyrs?q&region&from&to&place&sort&page&page_size` | register search |
| `GET /martyrs/{publicId}` | record detail |
| `GET /monuments` | memorial list |
| `GET /monuments/{slug}` | memorial detail |
| `GET /regions` | 24 governorates |
| `GET /events` | the timeline |
| `GET /stats` | totals, by region/day/age |
| `GET /export/*`, `GET /openapi.json` | map points, open data links |
| `POST /api/candles`, `/api/testimonies`, `/api/testimonies/status` | candles, testimonies, tracking |

Set a different backend with `EXPO_PUBLIC_API_BASE` (Expo inlines it at build time).

Family microservice (`family-service/`, under `/api/family/v1`):

| Endpoint | Use |
| --- | --- |
| `GET /access` | resolve the caller's server-side access state |
| `POST /access/request` | submit a join request |
| `POST /access/information` | supply requested missing information |
| `POST /auth/register`, `/auth/activate`, `/auth/login`, `/auth/logout`, `/auth/recover` | accounts and sessions |
| `POST /auth/mfa/setup`, `/auth/mfa/confirm`, `/auth/sessions/revoke-others` | optional second factor, other sessions |
| `GET`/`POST /family`, `POST /family/code`, `/family/join`, `/family/requests`, `/family/members` | create a family, join code, approvals, members |
| `GET`/`POST /family/messages`, `POST /family/messages/delete` | family chat |
| `GET`/`POST /memories`, `POST /memories/media`, `/memories/:id/share`, `DELETE /memories/:id` | private memories and sharing with the Foundation |

Routes under `/internal` serve the website's staff pages only and need the staff key.

Access states are server-resolved: `not_authenticated`, `not_started`,
`pending_review`, `needs_information`, `approved`, `rejected`, `suspended`,
`revoked`. Full contract: [`docs/backend/api.md`](docs/backend/api.md) and
[`frontend-contract.md`](docs/backend/frontend-contract.md).

Known public-API facts the app relies on:

- names are `{ar, fr}`; region names, biographies, captions and addresses are
  `{ar, fr, en}`, with `null` when a translation has not been written;
- `/stats` counts memorials as `totals.memorials`;
- monument **detail** has no `martyr_count` — the app derives it from
  `martyrs.length`; the list endpoint does include it;
- rate limit: 120 requests/minute per client.

---

## 6. Design system

Mirrors the web design system, "The Living Memory Archive"
(`lib/design-tokens.ts`): paper and charcoal first, the **Tunisian flag red**
carries action, gold is the archival accent. Flat archival corners; no elevation,
no gradients, no glassmorphism, no gamified counters.

The flag itself (`components/identity/TunisianFlag.tsx`) is the authentic,
unmodified national flag — official 2:3 proportions, red field, white disc,
red crescent and star (`#E70013`).

| Token | Value | Role |
| --- | --- | --- |
| Flame | `#e70013` | Primary action — Tunisian flag red (Wikipedia colour scheme) |
| Flame 2 | `#a8000f` | Deeper flag red for text on paper (AA; `#E70013` on paper is 4.48:1) |
| Flame dark | `#7d000b` | Pressed / deepest brand shade |
| On flame | `#ffffff` | Text/icons on the red surface |
| Gold | `#b58a61` | Archival accent (ember) — garland vine, centres, candle dish |
| Gold ink | `#6f4c2e` | Accent text / outlines on paper |
| Gold soft | `#efe2d2` | Accent surface |
| Night | `#f2eee4` | Page ground (paper) |
| Night 2 | `#e9e3d5` | Deep ground |
| Ink | `#252822` | Primary text |
| Ink 2 | `#3d4239` | Secondary text |
| Mute | `#5c6357` | Tertiary text |
| Panel | `#fbf8f1` | Surface |
| Line | `#d9d2c6` | Hairline |
| OK | `#3f6b4f` | Success / foliage green |
| Err | `#a2473e` | Corrections / demonstration notices |

Dark mode lifts the flag red (`#ef7a7e`/`#f2a0a3`) so it stays legible on the
warm charcoal ground; every surface is token-driven (no raw hex in components).

Arabic-first: right-aligned type, RTL layout on native, Latin script for URLs and
the French biography (LTR). Body text is 17px with a 30px line height for Arabic
reading, and touch controls are at least 44–50px (≥48px throughout the family
space, whose main users are elderly people: plain language, generous spacing,
one primary action per view, no clutter). Corners are soft (6–18px), not sharp
and not pill-shaped. RTL is applied through the root view's direction on native
and the document's `dir` attribute on web, so switching language flips the
layout without an app restart.

Type uses the web register's families: **Reem Kufi** for display and titles
(the register's own wordmark face), Readex Pro for text and Aref Ruqaa for the
epigraph, loaded from `@expo-google-fonts` through `expo-font` (`lib/fonts.ts`).

Interface copy is translated to French and English through a source-string
catalog (`lib/catalog.ts`); API content (names, biographies, regions, events) is
displayed in the selected language when the API provides it, always falling back
to the authoritative Arabic. Tunisian Darija is listed as pending editorial
review and is never machine-translated.

---

## 7. Accessibility & resilience

- Every tappable element has `accessibilityRole` + Arabic `accessibilityLabel`;
  catalogue rows announce the whole record (name, date, age, place), not just
  the name, and decorative artwork (flag, garlands, candle) is hidden from
  assistive technology.
- Visible headings use `accessibilityRole="header"`.
- A persistent settings screen offers text size, comfortable spacing, link
  emphasis and reduced motion; preferences are stored on the device, complement
  the system settings, and can be reset in one action.
- Pull-to-refresh on every data screen; retry buttons on every error state.
- Cached content survives restarts and is usable offline.
- Images degrade to a labelled fallback instead of an empty box.
- Chips announce `selected` state; the tab bar announces labels.

---

## 8. Status & next steps

- ✅ Public app: register, map, candle, testimonies, stats — shipped to `main`
- ✅ Family space UI (demo adapter) + backend handoff docs
- ✅ Family microservice: accounts, activation, optional second factor, private memories
- ✅ Public candles, testimonies with files, tracking, QR scanner, memory walk
- ✅ Imported family creators, join codes, approvals and family chat (live mode only)
- ✅ Portrait, father's name and official list number on the martyr record
- ⏳ Community groups, posts, direct messages and reports: demo only, no server routes yet
- ⏳ Public demo site: still on an older version, so the newest record fields do not
  appear until it is redeployed
- ⏳ Store-signed builds, SMS and push notifications, several files per testimony
- ⏳ Physical-device and TalkBack/VoiceOver verification

---

## Rights

In accordance with the competition brief, the rights to use the solution belong to
the Fidaa Foundation. Third-party components keep their own licences: see
[`CREDITS.md`](CREDITS.md).
