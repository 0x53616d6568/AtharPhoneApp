# أثر — Athar Mobile

تطبيق الهاتف الرسمي لمنصّة **أثر — السجل الرقمي لذاكرة الثورة** (مؤسسة فداء).
Mobile companion to the Athar web platform: the digital register of the memory of the
Tunisian revolution (17 December 2010 → 14 January 2011).

- **الموقع / Site:** https://athar-demo-chi.vercel.app
- **الواجهة البرمجية / API:** https://athar-demo-chi.vercel.app/api/v1
- **النسخة التجريبية:** كل الأسماء والسير والشهادات وهميّة (`is_demo: true`).

---

## 1. What it does

| الشاشة | Screen | Content |
| --- | --- | --- |
| الرئيسية | `HomeScreen` | Masthead + mission, one search action, live totals, four ways in, the Chabbi poem, first days of the revolution |
| السجل | `RegisterScreen` | Search by name / governorate / date range / place, sorting, pagination |
| الخريطة | `MapScreen` | Clickable Tunisia graphic: real martyr coordinates grouped into counted clusters, expandable name lists, memorial diamonds, per-region list |
| شمعة | `CandleScreen` | Light a memorial candle (kept on the device) and share the message |
| المزيد | `MoreScreen` | Every secondary destination + local data controls |
| ملفّ الشهيد | `MartyrScreen` | Identity, dates, biography (AR/FR), gallery, testimonies, linked memorials, record hash |
| النصب التذكارية | `MonumentsScreen` | Memorials filtered by governorate |
| نصب تذكاري | `MonumentScreen` | Photo, story, coordinates, directions, the names it honours |
| الخط الزمني | `TimelineScreen` | The 29 days, each linking to that day's records |
| شارك شهادة | `TestifyScreen` | Consent, three scopes, a draft kept on the phone + link to the official form |
| متابعة شهادة | `TrackScreen` | What a tracking code is, the four statuses, withdrawal |
| اسأل الأثر | `AskScreen` | Free-text search over the verified register, example queries |
| إحصائيات | `StatsScreen` | Totals, by governorate, by day (bar chart), by age band |
| البيانات المفتوحة | `DevelopersScreen` | Endpoints, OpenAPI, downloadable exports, citation, licence |
| كيف تساهم | `ContributeScreen` | Five ways to help, no money involved |
| حماية المعطيات | `PrivacyScreen` | Plain-language data protection commitments |
| الإعدادات | `SettingsScreen` | Language (Arabic/French/English), text size, spacing, link emphasis, reduced motion |

### Honest scope

The public API is **read-only** (`GET` only). The website's candle lighting,
testimony submission and tracking are Next.js server actions with no public REST
equivalent, so the app does not pretend otherwise:

- **Candles** are stored on the device (`AsyncStorage`) and can be shared; the app
  shows the register-wide candle count but never claims to have written to it.
- **Testimony** is prepared as a local draft (with explicit consent + scope) and
  submitted through the official web form, which issues the tracking code.
- **Track** validates the code format, remembers it on the device, and opens the
  official tracking page.
- **Ask** sends the query straight to `/martyrs` — answers are real records,
  never generated prose. Compound natural-language questions are linked to the site.

---

## 2. Tech stack

- **Expo SDK 58** (`expo ~58.1.3`), **React Native 0.88.2**, **React 19.3**
- **TypeScript** strict, no path aliases (plain relative imports)
- **React Navigation 7** — native-stack + bottom-tabs
- **AsyncStorage 2.2** for cache and drafts
- **expo-status-bar**, **expo-constants**
- **@expo/vector-icons** (outlined Ionicons) for every icon
- **react-native-svg** for the code-drawn map and the vigil illustration
- **@expo-google-fonts** + **expo-font**: Reem Kufi (display), Readex Pro (text),
  Aref Ruqaa (hand) — the same families as the web register — plus its wordmark
  font (Amiri subset) and Cinzel for the Latin wordmark, converted from the web's
  woff2 files to TTF
- No maps SDK and no router: the map is a projected SVG of Tunisia, navigation
  is React Navigation.

> Note: `sudo-prompt` is a transitive requirement of `@expo/package-manager`; keep it.

---

## 3. Project structure

```
athar-mobile/
├── App.tsx                    # SafeAreaProvider → NavigationContainer → RootNavigator
├── navigation/
│   ├── RootNavigator.tsx      # Tabs + stack, navigation theme
│   └── types.ts               # RootStackParamList, TabParamList, useAppNavigation()
├── screens/                   # One file per screen (16)
├── components/
│   ├── ui/index.tsx           # Text, Icon, Screen, PageHeader, Card, Button, Field,
│   │                          # Chip, SectionTitle, Stat, KeyValue, Badge, Divider,
│   │                          # Loading/Error/Empty states, Offline/Stale banners
│   └── rows.tsx               # MartyrRow, MonumentRow, DemoNote, InfoNote, BarRow
├── hooks/
│   └── useResource.ts         # loading / refreshing / error / cache / stale semantics
├── lib/
│   ├── api.ts                 # Typed GET client, ApiError (network|timeout|http|parse)
│   ├── design-tokens.ts       # colours, spacing, radii, type scale, shadows, layout
│   ├── format.ts              # Arabic dates, numbers, age, haversine, hashes
│   ├── storage.ts             # AsyncStorage wrapper + timestamped cache
│   └── strings.ts             # nav labels, app copy, relation/scope labels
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
cd "D:\athar phone app\athar-mobile"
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

### Checks

```powershell
npx tsc --noEmit                      # type check
npx expo export --platform android    # production bundle
npx expo install --check              # dependency versions vs SDK 58
```

---

## 5. API surface used

| Endpoint | Use |
| --- | --- |
| `GET /martyrs?q&region&from&to&place&sort&page&page_size` | register search |
| `GET /martyrs/{publicId}` | record detail |
| `GET /monuments` | memorial list |
| `GET /monuments/{slug}` | memorial detail |
| `GET /regions` | 24 governorates |
| `GET /events` | the timeline |
| `GET /stats` | totals, by region/day/age |
| `GET /export/*`, `GET /openapi.json` | open data links |

Set a different backend with `EXPO_PUBLIC_API_BASE` (Expo inlines it at build time).

Known API facts the app relies on:

- names are `{ar, fr}`; region names and biographies are `{ar, fr, en}`;
- `/stats` counts memorials as `totals.memorials`;
- monument **detail** has no `martyr_count` — the app derives it from
  `martyrs.length`; the list endpoint does include it;
- rate limit: 120 requests/minute per client.

---

## 6. Design system

Mirrors the web design system, "The Living Memory Archive"
(`lib/design-tokens.ts`): paper and charcoal first, olive carries action, red and
ember are indexing accents, never surfaces. Flat archival corners; no elevation,
no gradients, no ornamental glyphs.

| Token | Value | Role |
| --- | --- | --- |
| Flame | `#59664e` | Primary action (olive) |
| Flame 2 | `#3f4a37` | Action text / emphasis |
| Gold | `#b58a61` | Archival accent (ember) |
| Gold ink | `#6f4c2e` | Accent text on paper |
| Gold soft | `#efe2d2` | Accent surface |
| Night | `#f2eee4` | Page ground (paper) |
| Night 2 | `#e9e3d5` | Deep ground |
| Ink | `#252822` | Primary text |
| Ink 2 | `#3d4239` | Secondary text |
| Mute | `#5c6357` | Tertiary text |
| Panel | `#fbf8f1` | Surface |
| Line | `#d9d2c6` | Hairline |
| Err | `#a2473e` | Corrections / demonstration notices |

Arabic-first: right-aligned type, RTL layout on native, Latin script for URLs and
the French biography (LTR). Body text is 17px with a 30px line height for Arabic
reading, and touch controls are at least 44–50px. Corners are soft (6–18px), not
sharp and not pill-shaped. RTL is applied through the root view's direction on
native and the document's `dir` attribute on web, so switching language flips the
layout without an app restart.

Type uses the web register's families: Reem Kufi for display, Readex Pro for
text and Aref Ruqaa for the epigraph, loaded from `@expo-google-fonts` through
`expo-font` (`lib/fonts.ts`).

Interface copy is translated to French and English through a source-string
catalog (`lib/catalog.ts`); API content (names, biographies, regions, events) is
displayed in the selected language when the API provides it, always falling back
to the authoritative Arabic. Tunisian Darija is listed as pending editorial
review and is never machine-translated.

---

## 7. Accessibility & resilience

- Every tappable element has `accessibilityRole` + Arabic `accessibilityLabel`.
- Visible headings use `accessibilityRole="header"`.
- A persistent settings screen offers text size, comfortable spacing, link
  emphasis and reduced motion; preferences are stored on the device, complement
  the system settings, and can be reset in one action.
- Pull-to-refresh on every data screen; retry buttons on every error state.
- Cached content survives restarts and is usable offline.
- Images degrade to a labelled fallback instead of an empty box.
- Chips announce `selected` state; the tab bar announces labels.

---

## License

MIT
