# ElectIQ — Feature Roadmap

A planning document for evolving the current basic civic-education website into a full-featured global elections knowledge platform.

---

## 1. Current State Analysis

### What exists today (`src/App.jsx`)
| Area | Status | Notes |
|---|---|---|
| Hero section | ✅ | Animated `BlurText` / `SplitText` with framer-motion |
| Scroll progress bar | ✅ | `useScroll` + `useSpring` |
| Marquee strip | ✅ | Static list of election phases |
| Simulation section | ⚠️ Partial | CSS-only zones (queue → booth → storage), no real animation logic |
| Interactive Journey | ✅ | 5 hard-coded steps (Register → Campaign → Vote → Counting → Results) with inline SVGs |
| FAQ | ✅ | 3 hard-coded items, no accordion toggle wired up |
| Chatbot | ⚠️ Basic | 5 hard-coded keyword replies, no memory, no LLM, English only |
| Navigation | ✅ | Hamburger + 3 anchor links (hero / journey / faq) |
| i18n | ❌ | English only |
| Country scope | ❌ | India-only (NVSP, EVM, VVPAT, Form 6) |
| Auth / user accounts | ❌ | None |
| Backend | ❌ | Pure static SPA |
| Tests | ❌ | None |
| SEO / meta | ❌ | Default Vite template likely |

### Limitations to fix
- Chatbot doesn't actually understand questions — strict keyword match
- FAQ accordion has no expand/collapse logic (always shows answer)
- Simulation has no motion / state machine
- Hard-coded India context with no abstraction for other countries
- All copy is hard-coded English strings inside JSX

---

## 2. Proposed Features

### Tier 1 — Core upgrades (high value, moderate effort)

#### 1.1 LLM-powered Chatbot
- Replace keyword matcher with an LLM backend (Claude API via a small serverless function)
- System prompt scoped to elections / civics; refuses unrelated topics
- Streaming responses, conversation memory within the session
- Suggested-question chips that adapt to the active country
- Persist chat history in `localStorage`
- "Cite source" mode — bot links to the journey step or external source (ECI, IFES, etc.)

#### 1.2 Multi-language support (i18n)
- Library: `react-i18next` (mature, namespace-based, lazy-load JSON bundles)
- Initial languages: English, Hindi, Spanish, French, Arabic (RTL), Portuguese, Bengali, Tamil
- Language switcher in nav with flag + native name
- Detect browser language on first visit
- RTL layout flip for Arabic/Urdu via `dir="rtl"` and CSS logical properties
- Translation files under `src/locales/<lang>/common.json`

#### 1.3 Country selector & multi-country data
- Move country-specific content out of JSX into `src/data/countries/<iso>.json`
- Each country defines: journey steps, voting system (FPTP / PR / Ranked / Mixed), ID requirements, official body, key dates, sources
- Initial set: 🇮🇳 India, 🇺🇸 USA, 🇬🇧 UK, 🇨🇦 Canada, 🇦🇺 Australia, 🇩🇪 Germany, 🇫🇷 France, 🇧🇷 Brazil, 🇿🇦 South Africa, 🇯🇵 Japan
- Country picker in nav (with search), persisted in `localStorage`
- Dynamic hero copy + journey steps per country
- "Compare countries" page — side-by-side table of voting systems, turnout, suffrage age

### Tier 2 — Engagement features

#### 2.1 Voter eligibility quiz
- Country-aware: asks 5–7 questions, returns eligibility verdict + next steps
- Animated progress + result card

#### 2.2 Election calendar / countdown
- Upcoming elections worldwide with countdown timers
- Filter by region / type (presidential / parliamentary / local)
- Data source: static JSON, refreshable manually

#### 2.3 Real Simulation with state machine
- Animated voter sprites move through queue → ID check → booth → EVM → strong room
- Click any zone to see explanation tooltip
- Speed controls + pause

#### 2.4 Civic literacy quiz / game
- "How well do you know your democracy?" — 10 multiple-choice questions
- Country-specific question bank
- Scoreboard with shareable result image (canvas → PNG)
- Streak / badges via `localStorage`

#### 2.5 Glossary
- Searchable list of civic terms (NOTA, FPTP, gerrymandering, EVM, VVPAT, recount, etc.)
- Inline tooltips wherever the term appears in journey/FAQ copy

#### 2.6 Voting systems explainer
- Interactive visual: drag voters between candidates and watch FPTP vs Ranked Choice vs Proportional outcomes diverge
- Useful in every country

### Tier 3 — Personalization & community

#### 3.1 User accounts (optional)
- Google / email magic-link auth (Supabase or Clerk)
- Saves preferred country, language, quiz scores, chatbot history

#### 3.2 Polling-station finder
- Geolocation → nearest polling station via country-specific API or static dataset
- India: ECI search; US: vote.gov; etc.

#### 3.3 Volunteer / poll-worker info hub
- Country-specific guidance on becoming a poll worker, observer, or volunteer

#### 3.4 News & misinformation tracker
- Curated feed of fact-checked election news (RSS aggregation)
- "Spot the misinformation" mini-quiz

### Tier 4 — Accessibility, polish, infra

#### 4.1 Accessibility (WCAG 2.1 AA)
- Audit all components: keyboard nav, focus rings, ARIA roles, color contrast
- Screen-reader pass on chatbot, journey stepper, simulation
- High-contrast theme toggle
- Reduced-motion media query respected by all framer-motion animations

#### 4.2 Theming
- Light / dark mode toggle (currently dark only)
- Respect `prefers-color-scheme`

#### 4.3 PWA / offline
- Service worker, installable, offline-cached journey content + glossary

#### 4.4 SEO & sharing
- Per-country dynamic meta tags + Open Graph images
- Sitemap, robots.txt, structured data (FAQ schema)

#### 4.5 Analytics (privacy-first)
- Plausible or self-hosted Umami; no cookies, no PII
- Track: country selected, journey step reached, chatbot questions

#### 4.6 Testing & quality
- Vitest + React Testing Library for components
- Playwright E2E for journey flow + chatbot
- ESLint + Prettier + Husky pre-commit

#### 4.7 Backend layer
- Currently pure SPA. Tier 1 chatbot needs an API key proxy:
  - Option A: Vercel / Cloudflare Workers serverless function
  - Option B: Tiny Node/Express server
- Rate limit per IP, never expose API keys client-side

---

## 3. Suggested Implementation Order

| Phase | Scope | Why first |
|---|---|---|
| **Phase 1** | i18n scaffold + extract all strings to JSON | Unblocks every other feature; cheap if done before more content lands |
| **Phase 2** | Country abstraction + 3 countries (IN, US, UK) | Core differentiator, validates data model |
| **Phase 3** | LLM chatbot (Claude API + serverless proxy) | Highest user-facing wow factor |
| **Phase 4** | Voter eligibility quiz + glossary | Reuses country data, low effort |
| **Phase 5** | Real simulation animation + voting-systems explainer | Polish + educational depth |
| **Phase 6** | Election calendar + civic quiz game | Engagement / retention |
| **Phase 7** | Accessibility audit + dark-light toggle + PWA | Production hardening |
| **Phase 8** | Auth + personalization + polling-station finder | Scope-expanding, optional |

---

## 4. Tech Stack Additions

| Need | Recommendation |
|---|---|
| i18n | `react-i18next` + `i18next-browser-languagedetector` |
| Routing (for /compare, /quiz, /calendar pages) | `react-router-dom` v6 |
| LLM API | `@anthropic-ai/sdk` on serverless function |
| Backend | Vercel Functions (free tier, zero infra) |
| Auth (if Tier 3) | Clerk or Supabase Auth |
| Forms / quiz | `react-hook-form` + `zod` |
| Testing | Vitest, React Testing Library, Playwright |
| Analytics | Plausible (hosted) or Umami (self-hosted) |
| Icons | Keep inline SVGs; add `lucide-react` for UI chrome |

---

## 5. Data Model Sketch — `country.json`

```json
{
  "iso": "IN",
  "name": { "en": "India", "hi": "भारत" },
  "flag": "🇮🇳",
  "system": "First-Past-The-Post",
  "suffrageAge": 18,
  "officialBody": { "name": "Election Commission of India", "url": "https://eci.gov.in" },
  "registrationPortal": "https://nvsp.in",
  "documents": ["Voter ID (EPIC)", "Aadhaar", "Passport", "Driving Licence", "PAN"],
  "journey": [
    { "id": "register", "titleKey": "journey.register.title", ... }
  ],
  "faq": [
    { "qKey": "faq.eligibility.q", "aKey": "faq.eligibility.a" }
  ],
  "upcomingElections": [
    { "name": "General Election 2029", "date": "2029-04-01", "type": "parliamentary" }
  ]
}
```

---

## 6. Out of Scope (for now)

- Real-time live election results (legal + sourcing complexity)
- Voter registration submission directly through the site (regulatory risk)
- Native mobile apps (PWA covers this)
- User-generated content / forums (moderation overhead)

---

*Last updated: 2026-05-03*
