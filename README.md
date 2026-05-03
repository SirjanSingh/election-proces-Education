# 🏛️ GlobalVoter — AI Civic Coach

> **Your AI-powered civic coach for first-time and global voters.**
> Built for the Google Antigravity Challenge. Powered end-to-end by **Google Gemini**.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

---

## 🎯 Chosen Vertical

**First-time and expat voters.**

The world has hundreds of millions of people who are eligible to vote but don't —
because the process is intimidating, written in legalese, and varies wildly between
countries. **GlobalVoter** is the friend who explains it all, in your language,
no matter where you live.

Personas served:
1. **First-time voter** — turning 18, never voted before
2. **Expat / new immigrant** — naturalized citizen unsure of local rules
3. **Returning voter** — hasn't voted in years, deadlines and IDs have changed
4. **Diaspora voter** — citizen abroad who wants to vote remotely

---

## 🧠 Approach & Logic

A single React + Vite SPA with a **Vercel serverless proxy** that calls the
Google Gemini API. The proxy keeps the API key server-side and rate-limits
per IP, so the client never holds a credential.

The user picks a **country** (10 are pre-loaded, any other works on demand) and a
**language** (12 supported). Every page then adapts:

- The **AI Coach chatbot** receives a country-aware system prompt and replies in
  the chosen language
- The **journey wizard** shows that country's actual electoral steps
- The **personalized path generator** asks Gemini for a JSON checklist tailored
  to your situation
- The **ID document checker** sends an uploaded image to **Gemini Vision** to
  classify the document and explain whether it's accepted
- The **quiz** is generated fresh each play by Gemini in the user's language
- The **calendar** uses the **Google Calendar event-link URL scheme** so any
  upcoming election can be added to your calendar with one click — zero extra API
- The **polling-station map** uses the **Google Maps Embed URL scheme** — also
  zero extra credentials

### Why "make Gemini do everything"?

The challenge requires meaningful Google integration. Rather than bolt on five
APIs and five keys, we use **Gemini for chat, vision, translation, structured
JSON, and content generation** — five distinct surface areas of the LLM —
and combine that with two **keyless** Google services (Calendar URL + Maps
Embed) for breadth.

---

## 🚀 How the Solution Works

| Page | What happens | Google Service |
|---|---|---|
| `/` Home | Hero + 6 feature cards | — |
| `/journey` | Country-specific 5-step electoral wizard | — (static data) |
| `/coach` | User picks situation → Gemini returns a JSON action plan | **Gemini structured output** |
| `/id` | User uploads ID photo → Gemini Vision classifies it & explains acceptance | **Gemini Vision** |
| `/quiz` | Gemini writes 5 fresh trivia questions live | **Gemini** |
| `/calendar` | Upcoming elections worldwide; one-click add | **Google Calendar URL** |
| `/map` | Embedded Google Maps for polling-station search | **Google Maps Embed** |
| `/compare` | Side-by-side voting-system comparison table | — (static data) |
| Floating chat | Gemini-powered coach, country-aware, multi-language | **Gemini chat with history** |
| UI | Full UI translates on the fly when language switches | **Gemini translation** |

### Architecture

```
┌────────────────────┐         ┌─────────────────────────┐         ┌────────────┐
│  React SPA         │ POST    │  /api/gemini.js         │ HTTPS   │  Google    │
│  (Vite, Router)    │────────▶│  Vercel serverless      │────────▶│  Gemini    │
│                    │  JSON   │  - rate limit per IP    │         │  API       │
│  - Context state   │◀────────│  - text/vision/JSON     │◀────────│            │
│  - localStorage    │         │  - GEMINI_API_KEY       │         │            │
│    cache (TTL 7d)  │         │    server-side only     │         └────────────┘
└────────────────────┘         └─────────────────────────┘
```

### Key files

```
election-process/
├── api/
│   └── gemini.js                    # Vercel serverless proxy (Gemini)
├── src/
│   ├── App.jsx                      # Router + layout
│   ├── main.jsx
│   ├── index.css                    # Single-file styled, light/dark themes
│   ├── context/AppContext.jsx       # country, lang, theme, t()
│   ├── lib/
│   │   ├── gemini.js                # Unified Gemini client (proxy or dev-direct)
│   │   ├── translate.js             # Gemini-powered i18n with cache
│   │   └── cache.js                 # localStorage TTL cache
│   ├── data/
│   │   ├── countries.js             # 10 countries pre-loaded
│   │   └── strings.js               # English UI dictionary (translated at runtime)
│   ├── components/
│   │   ├── Nav.jsx · Footer.jsx
│   │   ├── Chatbot.jsx              # Floating Gemini coach
│   │   ├── CountryPicker.jsx · LanguagePicker.jsx
│   │   ├── ScrollProgress.jsx · PageHead.jsx
│   └── pages/
│       ├── Home.jsx · Journey.jsx · Coach.jsx
│       ├── IDChecker.jsx · Quiz.jsx
│       ├── Calendar.jsx · Map.jsx · Compare.jsx
└── vercel.json
```

---

## ⚙️ Setup

### Local development

```bash
git clone https://github.com/<your-username>/globalvoter.git
cd globalvoter
npm install
cp .env.example .env.local
# Edit .env.local — set VITE_GEMINI_API_KEY (only for local dev)
npm run dev
```

In dev, the client falls back to the direct Gemini SDK using `VITE_GEMINI_API_KEY`
because there's no serverless function locally.

### Production (Vercel)

1. Push to GitHub
2. Import into Vercel
3. Add environment variable: **`GEMINI_API_KEY`** = your key
4. Deploy. Vercel auto-detects Vite + the `api/` serverless function.

The production client calls `/api/gemini` — your key never leaves the server.

### Get a Gemini API key

Free at [aistudio.google.com](https://aistudio.google.com/app/apikey).
Tier 1 free quota: 15 RPM, 1,500 RPD with `gemini-2.5-flash` — more than enough
for normal use thanks to client-side caching.

---

## 🛡️ Security

- **API key never reaches the client in production** — it lives only in the
  Vercel function's environment
- **In-memory rate limiter** (12 req/min per IP) on the proxy
- **No personal data stored.** The ID checker explicitly tells Gemini *not* to
  extract names, numbers, or DOB from uploaded images, and we don't persist
  uploads
- **All external links** use `target="_blank" rel="noopener noreferrer"`
- **CSP-friendly**: no inline scripts, no `eval`
- `.env*` files are git-ignored

---

## ♿ Accessibility

- Semantic HTML, single `<main>`, proper landmark roles
- All interactive elements have `aria-label` / `aria-expanded`
- Color contrast meets WCAG AA in both themes
- **Light + dark theme toggle**
- **RTL support** for Arabic and Urdu (UI flips automatically)
- `prefers-reduced-motion` respected — animations disabled if requested
- Keyboard-navigable nav, pickers, chatbot, and quiz

---

## 🧪 Testing

Manual test plan in [TESTING.md](./TESTING.md). Run the dev server and walk
through each page; the chatbot, coach, ID checker, and quiz all hit live Gemini.

---

## 🌍 Languages supported

English, Hindi, Spanish, French, German, Portuguese, Arabic (RTL), Chinese,
Japanese, Bengali, Tamil, Urdu (RTL).

Adding a language is a one-line change in `src/lib/translate.js` — Gemini
handles the actual translation at runtime, cached in `localStorage` for 30 days.

---

## 📌 Assumptions

- The user has internet access (Gemini calls require it)
- Country information for the 10 pre-loaded nations is accurate as of 2026.
  Always verify deadlines with the official source linked on each page
- The ID checker is **educational only** — it does not constitute legal advice
  or guarantee acceptance at a polling station
- Vercel serverless cold starts add ~500 ms to the first request after idle —
  acceptable for this use case
- Free-tier Gemini RPM is enough for personal/demo use; production scale would
  need paid tier

---

## 🔮 What's next (out of scope)

- Real-time election results integration
- Sign in with Google + persistent profiles
- PWA installable offline mode
- Voice input on the chatbot (Web Speech API)
- More countries (data-driven, no code change needed)

---

## 📄 License

MIT — built for the **Google Antigravity Challenge** by Sirjan Singh.
