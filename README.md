# Sole — AI-Assisted Checkout Recovery

> Intervene before the buyer leaves. Not after.

Cart abandonment is a 70% problem. Most recovery today is a follow-up email sent hours later. Sole detects hesitation in real time — idle time, exit intent, rage scroll — and opens a targeted AI conversation before the buyer leaves the page.

---

## Demo Video

🎥 **https://drive.google.com/file/d/1kwasHrnIoqiDT64_gRLppgk-DdaL_5C-/view?usp=sharing**

---

## What It Does

- Detects four friction signals using plain JavaScript (no library): idle time, exit intent, rage scroll, field hesitation
- Opens an AI chat assistant automatically when a signal fires
- The AI knows your exact cart — product, price, shipping threshold, valid coupon codes
- When the AI offers a coupon, it auto-applies in the UI and the total updates live
- The assistant is draggable so it never blocks the checkout form

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend + Backend | Next.js 14 (App Router) |
| LLM | Llama 3 via Groq API |
| Language | JavaScript |
| Deployment | Vercel |

---

## Project Structure

```
sole/
├── app/
│   ├── checkout/
│   │   └── page.js              ← Checkout UI + state management
│   └── api/
│       └── recover/
│           └── route.js         ← LLM API route
├── components/
│   └── CheckoutAssistant.js     ← Draggable chat widget
├── hooks/
│   └── useFrictionDetector.js   ← Behavioral tracking
├── lib/
│   └── cartData.js              ← Cart state (static for demo)
└── docs/
    ├── PRODUCT.docx             ← Product document
    ├── TECHNICAL.docx           ← Technical document
    └── DECISIONS.docx           ← Decision log
```

---

## Local Setup

**1. Clone**
```bash
git clone https://github.com/yourusername/sole
cd sole
```

**2. Install**
```bash
npm install
npm install groq-sdk
```

**3. Environment**

Create `.env.local` in the project root:
```
GROQ_API_KEY=your_key_here
```

Get a free API key at [console.groq.com](https://console.groq.com) — no credit card required.

**4. Run**
```bash
npm run dev
```

Open [http://localhost:3000/checkout](http://localhost:3000/checkout)

---

## Demo Flow

| What to do | What you'll see |
|------------|----------------|
| Stay idle for 3 seconds | Chat widget slides in with a context-aware greeting |
| Move mouse to top of browser | Exit intent triggers — AI offers a discount urgently |
| Scroll up and down 3 times | AI asks what you are looking for |
| Ask "any discount codes?" | AI replies with real codes from the cart |
| AI offers SAVE10 | Coupon applies automatically, total drops live |
| Drag the chat header | Widget moves anywhere on screen |

---

## Test Coupon Codes

| Code | Discount |
|------|----------|
| `SAVE10` | 10% off |
| `FIRST20` | 20% off |

---

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add `GROQ_API_KEY` in Vercel dashboard → Settings → Environment Variables.

---

## Documentation

All docs are in the `/docs` folder:

- `PRODUCT.docx` — What we built, for whom, why, and what we chose not to build
- `TECHNICAL.docx` — Architecture, AI vs deterministic code boundary, failure handling
- `DECISIONS.docx` — 8 key decisions with considered/chose/because for each

---

## Contribution Note

Solo project built over 7 days.

**Time split:**
- 40% product thinking — friction signal design, system prompt engineering, scope decisions, demo flow
- 60% engineering — Next.js setup, Groq integration, JSON action system, draggable UI, failure handling

 