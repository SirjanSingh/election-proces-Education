# Manual Test Plan — GlobalVoter

Run `npm run dev` and walk through these scenarios. Set `VITE_GEMINI_API_KEY` in
`.env.local` so the dev server can reach Gemini directly (no serverless function
in `vite dev`).

## Smoke

- [ ] App loads on `/` without console errors
- [ ] Nav shows all 8 links + country picker + language picker + theme toggle
- [ ] Footer renders at the bottom
- [ ] Floating chat button appears bottom-right

## Country switching

- [ ] Pick **United States** in the country picker
- [ ] Navigate to `/journey` — steps now mention Electoral College
- [ ] Navigate to `/compare` — US row visible
- [ ] Reload — selection persists (localStorage)

## Language switching

- [ ] Pick **हिन्दी (Hindi)** in language picker
- [ ] Spinner shows briefly while Gemini translates
- [ ] Nav, hero, and feature cards switch to Hindi
- [ ] Pick **العربية (Arabic)** — entire layout flips RTL
- [ ] Pick **English** again — instant (cached)

## Theme

- [ ] Click sun/moon icon — UI flips between dark and light
- [ ] Reload — theme persists

## AI Coach (chatbot)

- [ ] Open chat — greeting renders in current language
- [ ] Type "How do I register to vote?" — Gemini replies in current language
- [ ] Send 3 messages — context carries between turns
- [ ] Ask off-topic ("Tell me a joke") — bot politely refuses

## Personalized Path (`/coach`)

- [ ] Pick situation "First-time voter"
- [ ] Click "Generate My Path" — loader shows, then 5-7 steps render
- [ ] Each step has title, detail; some have deadline + link

## ID Checker (`/id`)

- [ ] Click upload area, choose an image (any image)
- [ ] Click "Analyze with Gemini Vision"
- [ ] Result has 3 markdown sections: Document type / Accepted / Tips
- [ ] Try a non-ID image (e.g. a cat photo) — Gemini says it's not an ID

## Quiz (`/quiz`)

- [ ] Click "Start Quiz" — Gemini generates 5 questions
- [ ] Pick an answer — correct turns green, wrong turns red, explanation shows
- [ ] Walk to end — final score displayed
- [ ] "Play Again" — fresh questions generated

## Calendar (`/calendar`)

- [ ] List of 10 upcoming elections, sorted by date
- [ ] Click "Add to Google Calendar" on any row — opens new tab to calendar.google.com pre-filled

## Map (`/map`)

- [ ] Default search shows polling stations near current country
- [ ] Type a custom address, click Search — map updates

## Compare (`/compare`)

- [ ] Table renders with all 10 countries
- [ ] Horizontal scroll works on narrow screens

## Mobile

- [ ] Resize to ~375 px wide — hamburger appears
- [ ] All pages remain readable, no horizontal overflow
- [ ] Chat panel fits screen

## Accessibility

- [ ] Tab through nav with keyboard — focus visible
- [ ] Run Lighthouse a11y audit — score ≥ 95
- [ ] Toggle OS reduced-motion — animations stop

## Failure modes

- [ ] Disable network, try chatbot — error message renders, app doesn't crash
- [ ] Hit rate limit (>12 req/min) on proxy — friendly 429 surfaces
