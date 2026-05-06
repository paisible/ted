# What If — Product Requirements Document

*A party game where AI provides the counterfactual, humans provide the comedy.*

---

## 1. Vision

A multilingual, AI-powered party game in which one player improvises a defence of comedic counterfactual histories ("what if France had been too busy with Bordeaux to help the 13 Colonies?"). Other players vote for the funniest, most creative improvisation. Cognitive *and* jocular — you laugh, and you accidentally learn something.

## 2. Why this, why now

- Party games are a proven, recurring hit category (Cards Against Humanity, Wavelength, We're Not Really Strangers).
- The "learn while you laugh" niche is real but underserved: Trivial Pursuit is cognitive-not-jocular; CAH is jocular-not-cognitive. **What If** sits between them.
- AI is the unlock: physical decks can't generate fresh, culturally-localized, era-specific scenarios on the fly. A printed game stales after one session; this game never plays the same twice.
- Distribution-friendly: web/mobile, no shipping, no inventory.

## 3. Target audience

- **Primary:** 25–55, dinner parties / family gatherings / bar nights, 3–8 players.
- **Secondary:** ESL & language teachers (storytelling practice), history enthusiasts, content creators (streamable rounds).

## 4. Game modes

| Mode | Status | Description |
|---|---|---|
| **History** | MVP | Real events + AI-generated counterfactual twists. The original concept. |
| **Romance** | MVP | "How you met your partner / first kiss / first job" — AI invents intrusive-but-gentle alternative scenarios. |
| **Custom** | v2 | Paste any topic; AI generates scenarios. |
| **Kids / family-safe** | v2 | Tighter content filter; whimsical twists ("what if dinosaurs paid taxes?"). |

## 5. Core game loop (≈3 min per round)

1. Group picks a **category & era** (e.g. "20th century", "Ancient world", "French history").
2. App displays a **Scenario Card** — one real event in one line plus 3 neutral facts so everyone has shared context.
   *Example: "1776 — the 13 Colonies declare independence from Britain."*
3. The active player (the **Defender**) privately receives a **Twist Card** — 3 AI-generated "what if" prompts.
   *Example: "What if France had stayed out, too busy perfecting Bordeaux?" / "What if King George had launched a Starbucks chain instead of taxing tea?" / "What if the colonies had decided independence was too much paperwork?"*
4. Defender reads the twists aloud and improvises a 60–90 sec story defending or extending them.
5. Other players each cast a vote (tap on the screen). Defender scores points.
6. Pass the device. Next Defender.

A full game = 6–12 rounds, 20–30 minutes.

## 6. Design pillars

- **Low expertise required.** Scenarios are mainstream; the *less* you know the history, the funnier your defence often is.
- **Improv-first, not trivia-first.** No right answers. The game rewards confidence and absurdity, not knowledge.
- **AI is the unfair partner.** Twists must feel surprising and provocative, never formulaic. This is the whole product — it lives or dies on twist quality.
- **Conversation, not consumption.** A round ends; the table talk doesn't. The Bordeaux tangent is the feature, not a bug.
- **Localizable.** Scenarios, twists, and humor must be re-rooted per culture, not just translated.

## 7. Non-goals

- Not a tactical / battlefield "what would you have done" simulator.
- Not a trivia game.
- Not solo (min 3 players; sweet spot 4–6).
- Not edgy / political. We avoid live-rail topics (active conflicts, religion, recent tragedies). Funny ≠ offensive.

## 8. MVP scope (Stage 1)

- **Form factor:** mobile-first web app, single shared device passed around. No accounts, no login.
- **Generation:** Claude API (Sonnet 4.6 — fast enough, cheap). Pre-cache ~20 scenarios per language; generate twists on demand.
- **Languages at launch:** English + French.
- **Mechanics:** category select, scenario reveal, private twist reveal (Defender holds device, others look away — honor system), 90s timer, vote, score, rotate.
- **No backend persistence** beyond an ephemeral session.
- **Distribution:** Vercel URL, share link.

## 9. Phase 2 (post-MVP)

- **Multi-device "room" mode.** One host device shows the scenario; each player joins via QR. Twists become genuinely private. Lightweight backend (Convex / Supabase).
- **Audio.** ElevenLabs TTS reads scenarios aloud — turns the phone into a "host" and frees eyes for the table.
- **Romance + Custom modes.**
- **Content moderation pass** for Custom mode.

## 10. Phase 3 (commercial)

- Monetization options (TBD — pick one):
  1. **Freemium app:** free core, $X for premium packs (eras, languages, themed packs).
  2. **B2B:** licensed to language schools, corporate retreats, event companies.
  3. **Live show / streamer kit:** twitch-friendly mode for content creators.
- Saved highlight rounds (shareable clip of a great improv).
- Analytics on which scenarios/twists land best → feedback loop into prompt tuning.

## 11. Key risks & open questions

| Risk | Mitigation |
|---|---|
| **Twist quality is dry / formulaic** | Iterate hard on the prompt. Keep a human-curated "hall of fame" of great twists as few-shot examples. |
| **AI cost per session** | Cache aggressively; generate twists in batches; Sonnet is cheap enough that 1000 rounds ≈ pennies. |
| **Humor doesn't translate** | Localize, don't translate. Hire 1 native speaker per launch language to curate seed scenarios. |
| **Cultural / political landmines** | Hard topic blocklist + pre-launch review of seed scenarios. |
| **Scoring feels arbitrary** | Player vote (not AI judge) — social, low-friction, no "AI was wrong" arguments. |

**Open product questions:**

1. **Monetization model** — pick one before Stage 3.
2. **Player vote vs. AI judge** — start with player vote; revisit only if rounds end in ties / drama.
3. **Edginess dial** — should the user pick "tame / spicy / unhinged"? Probably yes, defaults to tame.
4. **Branding** — "What If" is descriptive but ungoogleable. Needs a real name.

---

## 12. Build plan

### Stage 0 — Validate on paper (1 week, no code)

- Hand-write 5 scenarios × 3 twists each in English + French.
- Play with 2 groups of 4 friends, paper only.
- Decision gate: **is this actually fun?** If no, pivot or kill before writing code.
- Refine: scenario format, ideal twist count, round length, scoring.

### Stage 1 — Single-device MVP (2–3 weeks)

- Next.js + Tailwind + shadcn/ui, deployed to Vercel.
- Claude API integration (server-side route, cached responses).
- Local-only state — no DB.
- Flows: category picker → scenario → private twist reveal → timer → vote → score → next.
- Ship to ~10 households for playtest. Instrument basic events.

### Stage 2 — Polish & content (2 weeks)

- 50+ curated seed scenarios across eras × 2 languages.
- Romance mode.
- ElevenLabs TTS for read-aloud.
- Light tutorial / first-round walkthrough.

### Stage 3 — Multi-device room mode (3–4 weeks)

- Backend (Convex or Supabase) for room state.
- QR-code join.
- Truly private twists per Defender.
- Spectator mode for non-playing observers.

### Stage 4 — Commercial loop (open-ended)

- Pick monetization, integrate Stripe or app store.
- Analytics dashboard for which scenarios/twists score best → prompt tuning.
- Highlight clip export for sharing.

---

## 13. What I'd decide first

Before any code:

1. **Name.** "What If" is the working title.
2. **Stage 0 playtest.** Paper version with 5 scenarios. If the table doesn't laugh, no amount of polish saves it.
3. **The twist prompt.** This is the single most important asset in the product. Spend disproportionate time on it.
