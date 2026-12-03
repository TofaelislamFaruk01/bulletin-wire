# The Bulletin Wire

A modern news portal for Bangladesh and the world. It is the Next.js rebuild of the original React + Vite site, and it uses the same Firebase project, so existing accounts keep working.

## Features

- **Live news** from public RSS feeds (BBC News, Al Jazeera, Prothom Alo, The Business Standard). With a NewsData.io key it adds more sources. Feeds are cached for 10 minutes.
- **Front page**: a lead story, secondary stories, a numbered "Latest" list, a breaking-news ticker and eight sections. No story appears twice on the page.
- **Section pages** for Bangladesh, World, Business, Technology, Sports, Entertainment, Science and Health.
- **Article pages**: a summary, a link to the full story on the publisher's site, share buttons (Facebook, X, WhatsApp, LinkedIn, copy link, and the phone's own share menu), related stories, and Open Graph and JSON-LD for search and social previews.
- **Search** across every feed.
- **Accounts**: email/password and Google sign-in, password reset, and profile name and photo.
- **Saved stories**: kept in Firestore. The API checks the Firebase ID token (a JWT) on every request, and the Saved page checks an httpOnly session cookie on the server.
- **Full Bangla site** at `/bn` (English stays at `/`; the old `/bangla` link redirects to `/bn`). Menus, forms, dates, digits, prayer names and weather are all in Bangla. The news comes straight from Bangla publishers (Prothom Alo, BBC Bangla, Jago News, Dhaka Post), with no machine translation, and each story's URL decides its section. Trending topics are counted from Bangla headlines.
- **Local weather and prayer times** for the visitor's city, from their IP address (Vercel adds the city and coordinates to each request; the IP never leaves Vercel). Without those headers, as in local development, it shows Dhaka. Taka exchange rates are the same for everyone.
- Dark mode, a mobile-first layout, skeleton loading states, `sitemap.xml` and `robots.txt`.

## Tech stack

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, Firebase Auth, Firebase Admin and Firestore.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

The site runs without any keys: news comes from the free RSS feeds. Sign-in and saved stories need the Firebase values below.

### Environment variables

| Variable | Where to find it | Needed for |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_*` | Firebase Console → Project settings → General → Your apps | Sign-in |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Project settings → Service accounts → Generate new private key | Server JWT checks and saved stories (**secret**) |
| `NEWSDATA_API_KEY` | [newsdata.io](https://newsdata.io) dashboard | More news sources (optional, **secret**) |
| `NEXT_PUBLIC_SITE_URL` | Your live URL | Sitemap and share previews |

The service account and NewsData key are secrets. Keep them only in `.env.local` and in your hosting provider's environment settings, never in git.

### Firebase setup

1. **Authentication → Sign-in method**: enable Email/Password and Google.
2. **Authentication → Settings → Authorized domains**: add your live domain (for example `your-app.vercel.app`).
3. **Firestore Database**: create a database. Saved stories are stored at `users/{uid}/bookmarks/{id}` and are only written by the server.

## Deploying to Vercel

1. Push this folder to a GitHub repository.
2. On [vercel.com](https://vercel.com), import the repository. Vercel detects Next.js automatically.
3. Add the environment variables from the table above.
4. Deploy, then add the Vercel domain to Firebase's authorized domains.

To send visitors from the old Firebase Hosting URL to the new site, add a redirect to the old project's `firebase.json`:

```json
"redirects": [{ "source": "**", "destination": "https://your-app.vercel.app", "type": 301 }]
```

## Project structure

```
src/
  proxy.js             language routing: "/" is English, "/bn" is Bangla
  app/[lang]/          routes: front page, category/[slug], news/[slug], search, bookmarks, login, register, about
    api/auth/session   swaps a Firebase ID token for an httpOnly session cookie
    api/bookmarks      saved stories (requires Authorization: Bearer <ID token>)
  components/          layout (header, ticker, footer), news cards, auth forms
  lib/
    categories.js      sections and the RSS feeds behind each one (English and Bangla)
    i18n/              en.js and bn.js dictionaries, URL and number helpers
    news.js            fetching, parsing and caching news
    auth-server.js     server-side JWT and session-cookie checks
    firebase/          client and admin SDK setup
```

To add a section or a news source, edit `src/lib/categories.js`.

All interface text is in `src/lib/i18n/en.js` and `src/lib/i18n/bn.js` (same keys in both). To change a Bangla word, edit `bn.js`. `src/proxy.js` maps the plain English URLs to the `[lang]` routes.

## About the news content

The site shows headlines, short summaries and images from publishers' public feeds, and every story links to its original source. The full articles stay on the publishers' sites.
