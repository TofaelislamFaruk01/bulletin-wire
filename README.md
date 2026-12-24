# The Bulletin Wire

[![CI](https://github.com/TofaelislamFaruk01/bulletin-wire/actions/workflows/ci.yml/badge.svg)](https://github.com/TofaelislamFaruk01/bulletin-wire/actions/workflows/ci.yml)

**Live site:** [English](https://bulletin-wire.vercel.app/) · [বাংলা](https://bulletin-wire.vercel.app/bn)

A modern news portal for Bangladesh and the world. It is the Next.js rebuild of the original React + Vite site, and it uses the same Firebase project, so existing accounts keep working.

## Features

- **Live news** from public RSS feeds (BBC News, Al Jazeera, Prothom Alo, The Business Standard). With a NewsData.io key it adds more sources. Feeds are cached for 10 minutes.
- **Front page**: a lead story, secondary stories, a numbered "Latest" list, a breaking-news ticker and eight sections. No story appears twice on the page.
- **Section pages** for Bangladesh, World, Business, Technology, Sports, Entertainment, Science and Health.
- **Article pages**: a summary, a link to the full story on the publisher's site, share buttons (Facebook, X, WhatsApp, LinkedIn, copy link, and the phone's own share menu), related stories, and Open Graph and JSON-LD for search and social previews.
- **Search** across every feed.
- **Accounts**: email/password and Google sign-in, password reset, and profile name and photo.
- **Saved stories**: kept in Firestore and read and written from the browser. Firebase checks the reader's sign-in token (a JWT) on every request, and `firestore.rules` lets each reader reach only their own saved stories.
- **Full Bangla site** at [`/bn`](https://bulletin-wire.vercel.app/bn) (English stays at `/`; the old `/bangla` link redirects to `/bn`). Menus, forms, dates, digits, prayer names and weather are all in Bangla. The news comes straight from Bangla publishers (Prothom Alo, BBC Bangla, Jago News, Dhaka Post), with no machine translation, and each story's URL decides its section. Trending topics are counted from Bangla headlines.
- **Local weather and prayer times** for the visitor's city, from their IP address (Vercel adds the city and coordinates to each request; the IP never leaves Vercel). Without those headers, as in local development, it shows Dhaka. Taka exchange rates are the same for everyone.
- **Recently read**: the last 30 stories a reader opened, kept only in their browser (no account needed).
- **Bangla calendar date** (বঙ্গাব্দ, Bangla Academy's revised calendar) next to the date in the header.
- **Installable as an app** (PWA) on phones and computers. Each edition is its own app, so the Bangla one opens in Bangla. With no connection, readers get an offline page; news pages are never stored, so old headlines are never shown as current.
- Dark mode, a mobile-first layout, skeleton loading states, [`sitemap.xml`](https://bulletin-wire.vercel.app/sitemap.xml) and [`robots.txt`](https://bulletin-wire.vercel.app/robots.txt).

## Performance

- Pages are prerendered and cached (Partial Prerendering). The news is in the HTML, so pages show fast and search engines read the full text. Only personal parts (sign-in, Save, local weather and prayer times) run in the browser.
- Firebase is not in the page bundle. Sign-in loads after the page has rendered, and Firestore loads only for signed-in readers. About 200 KB of JavaScript (gzipped) per page.
- Each edition downloads only its own fonts: English pages use the device's own Bangla font for the few Bangla words in the menus.
- Weather and prayer times are cached on the server, and in the browser for 30 minutes. Failed lookups are not cached.
- Switching between English and Bangla is a full page load, because the two editions have separate root layouts.

## Tech stack

[Next.js 16](https://nextjs.org) (App Router, Cache Components), [React 19](https://react.dev), [Tailwind CSS 4](https://tailwindcss.com), [Firebase](https://firebase.google.com) Auth and Firestore, hosted on [Vercel](https://vercel.com), with CI on [GitHub Actions](https://github.com/TofaelislamFaruk01/bulletin-wire/actions).

## Getting started

```bash
git clone https://github.com/TofaelislamFaruk01/bulletin-wire.git
cd bulletin-wire
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

The site runs without any keys: news comes from the free RSS feeds. Sign-in and saved stories need the Firebase values below.

### Environment variables

| Variable | Where to find it | Needed for |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_*` | [Firebase Console](https://console.firebase.google.com) → Project settings → General → Your apps | Sign-in |
| `NEWSDATA_API_KEY` | [newsdata.io](https://newsdata.io) dashboard | More news sources (optional, **secret**) |
| `NEXT_PUBLIC_SITE_URL` | Your live URL (this site: `https://bulletin-wire.vercel.app`) | Sitemap and share previews |

The NewsData key is a secret. Keep it only in `.env.local` and in your hosting provider's environment settings, never in git.

### Firebase setup

1. **Authentication → Sign-in method**: enable Email/Password and Google.
2. **Authentication → Settings → Authorized domains**: add your live domain (this site: `bulletin-wire.vercel.app`).
3. **Firestore Database** (under *Databases & Storage*): create a database (production mode; a nearby region such as `asia-south1`).
4. **Firestore Database → Rules**: paste the contents of [`firestore.rules`](firestore.rules) and select **Publish**. Saved stories are stored at `users/{uid}/bookmarks/{id}`; the rules let only that signed-in reader read or change them, and allow only the expected fields.

No service account key is needed.

## Deploying to Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com), import the repository. Vercel detects Next.js automatically.
3. Add the environment variables from the table above.
4. Deploy, then add the Vercel domain to Firebase's authorized domains.

### Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci`, `npm run lint` and `npm run build` on every push to `main` and on every pull request. It needs no secrets. In Vercel, **Settings → Build and Deployment → Deployment Checks** requires this `build` check, so a deployment whose build fails is never promoted to production.

To send visitors from the old Firebase Hosting URL to the new site, add a redirect to the old project's `firebase.json`:

```json
"redirects": [{ "source": "**", "destination": "https://bulletin-wire.vercel.app", "type": 301 }]
```

## Project structure

```
firestore.rules        security rules for saved stories (paste into the Firebase Console)
src/
  proxy.js             language routing: "/" is English, "/bn" is Bangla
  app/[lang]/          routes: front page, category/[slug], news/[slug], search, bookmarks, login, register, about
  components/          layout (header, ticker, footer), news cards, auth forms
  lib/
    categories.js      sections and the RSS feeds behind each one (English and Bangla)
    i18n/              en.js and bn.js dictionaries, URL and number helpers
    news.js            fetching, parsing and caching news
    firebase/          client SDK setup (Auth and Firestore), loaded on demand
    local.js           weather, prayer times and taka rates
```

To add a section or a news source, edit [`src/lib/categories.js`](src/lib/categories.js).

All interface text is in [`src/lib/i18n/en.js`](src/lib/i18n/en.js) and [`src/lib/i18n/bn.js`](src/lib/i18n/bn.js) (same keys in both). To change a Bangla word, edit `bn.js`. [`src/proxy.js`](src/proxy.js) maps the plain English URLs to the `[lang]` routes.

## About the news content

The site shows headlines, short summaries and images from publishers' public feeds, and every story links to its original source. The full articles stay on the publishers' sites.
