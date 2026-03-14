# BioLingo AT — Austrian Biology Study App

AI-powered study app for the Austrian StEOP biology exam, built with React + Anthropic Claude API.

## Features

- **Deep Learning Mode** — Exhaustive explanations for every syllabus topic
- **AI Bio Tutor** — Chat with an AI tutor about any biology topic
- **Flashcards** — AI-generated flashcards with spaced repetition levels
- **Interactive Quiz** — Multiple choice quizzes with explanations
- **Bio Glossary** — Searchable glossary of essential terms
- **12-Week Syllabus** — Complete study plan with progress tracking
- **Gamification** — Points, streaks, and badges
- **Bilingual** — German/English toggle throughout

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS 4, Framer Motion
- **Backend:** Vercel Serverless Functions
- **AI:** Anthropic Claude API (Sonnet)

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo in [vercel.com](https://vercel.com)
3. Add environment variable:
   - `ANTHROPIC_API_KEY` = your Anthropic API key
4. Deploy

## Local Development

```bash
npm install
npm run dev
```

For local API development, you'll need a separate Express server or use `vercel dev`:

```bash
npm i -g vercel
vercel dev
```

Create a `.env.local` file:

```
ANTHROPIC_API_KEY=sk-ant-...
```

## Get an Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account and add credits
3. Generate an API key under Settings → API Keys
