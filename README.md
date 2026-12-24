# 📰 The Bulletin Wire

[![CI](https://github.com/TofaelislamFaruk01/bulletin-wire/actions/workflows/ci.yml/badge.svg)](https://github.com/TofaelislamFaruk01/bulletin-wire/actions/workflows/ci.yml)

A fast, bilingual news portal for Bangladesh and the world, built with Next.js 16, React 19 and Firebase. It brings live headlines from trusted publishers together in full English and Bangla editions, with search, sign-in, saved stories, and local weather and prayer times.

## 🌐 Live Demo & Repository

**Live site (English)**: [https://bulletin-wire.vercel.app/](https://bulletin-wire.vercel.app/)  
**Live site (বাংলা)**: [https://bulletin-wire.vercel.app/bn](https://bulletin-wire.vercel.app/bn)  
**GitHub repository**: [https://github.com/TofaelislamFaruk01/bulletin-wire](https://github.com/TofaelislamFaruk01/bulletin-wire)

## 📸 Screenshots

| English front page | Bangla section page |
|---|---|
| ![English front page on a desktop](docs/screenshots/home-english.jpg) | ![Bangla health section on a desktop](docs/screenshots/section-bangla.jpg) |

| English, phone | Bangla, phone | Bangla, dark mode |
|---|---|---|
| ![English front page on a phone](docs/screenshots/phone-english.jpg) | ![Bangla health section on a phone](docs/screenshots/phone-bangla.jpg) | ![Bangla health section on a phone in dark mode](docs/screenshots/phone-bangla-dark.jpg) |

## ✨ Features

### 🗞️ News
- **Live headlines**: Public RSS feeds from seven sources, refreshed every 10 minutes
- **Front page**: Lead story, numbered "Latest" list, breaking-news ticker and eight sections, with no story shown twice
- **Sections**: Bangladesh, World, Business, Technology, Sports, Entertainment, Science and Health
- **Article pages**: Summary, link to the full story, share buttons and related stories
- **Search and trending topics**: Search every feed, or start from the names and places in today's headlines

### 🇧🇩 Full Bangla Edition
- **Everything in Bangla**: Menus, forms, dates, digits, prayer names and weather
- **Bangla publishers**: Stories come straight from Bangla news sites, with no machine translation
- **Bangla calendar**: Today's বঙ্গাব্দ date (Bangla Academy's revised calendar) in the header

### 👤 Reader Accounts
- **Sign-in**: Email and password or Google, with password reset and a profile name and photo
- **Saved stories**: Synced live through Firestore, and private to each reader
- **Recently read**: The last 30 stories opened, kept only in the browser, with no account needed

### 🎨 User Experience
- **Local information**: Weather and prayer times for the visitor's city, plus taka exchange rates
- **Installable app (PWA)**: A separate app for each edition, with an offline page
- **Responsive design**: Mobile-first, down to 320px wide
- **Dark/light theme**: Remembered between visits
- **Loading states**: Skeleton loaders while content arrives

### ⚡ Performance & SEO
- **Partial Prerendering**: The news is already in the HTML, so pages show fast and search engines can read them
- **Firebase on demand**: Sign-in loads after the page has rendered, and Firestore only for signed-in readers
- **Fonts per edition**: Each edition downloads only the fonts it uses
- **SEO**: Open Graph, JSON-LD, [`sitemap.xml`](https://bulletin-wire.vercel.app/sitemap.xml) and [`robots.txt`](https://bulletin-wire.vercel.app/robots.txt)

## 🛠️ Tech Stack

| Area | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Cache Components), [React 19](https://react.dev/) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com/), [Lucide](https://lucide.dev/) icons |
| Accounts and data | [Firebase](https://firebase.google.com/) Authentication and Cloud Firestore |
| News parsing | [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser) |
| Hosting and CI | [Vercel](https://vercel.com/), [GitHub Actions](https://github.com/TofaelislamFaruk01/bulletin-wire/actions) |

## 🚀 Getting Started

### Prerequisites

- Node.js 20.9 or newer
- npm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/TofaelislamFaruk01/bulletin-wire.git
   cd bulletin-wire
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   The site runs without any keys. Fill in the values below to turn on sign-in and saved stories.

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**

   Go to [http://localhost:3000](http://localhost:3000) for English or [http://localhost:3000/bn](http://localhost:3000/bn) for Bangla.

### 🔑 Environment Variables

| Variable | Where to find it | Needed for |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_*` | [Firebase Console](https://console.firebase.google.com/) → Project settings → General → Your apps | Sign-in and saved stories |
| `NEXT_PUBLIC_SITE_URL` | Your live URL (this site: `https://bulletin-wire.vercel.app`) | Sitemap and share previews |
| `NEWSDATA_API_KEY` | [NewsData.io](https://newsdata.io/) dashboard | More news sources (optional) |

> **Note:** `NEWSDATA_API_KEY` is a secret. Keep it in `.env.local` and your host's environment settings, never in git.

### 🔥 Firebase Setup

1. **Authentication → Sign-in method**: Enable Email/Password and Google.
2. **Authentication → Settings → Authorized domains**: Add your live domain (this site: `bulletin-wire.vercel.app`).
3. **Firestore Database**: Create a database in production mode, in a nearby region such as `asia-south1`.
4. **Firestore Database → Rules**: Paste the contents of [`firestore.rules`](firestore.rules) and select **Publish**.

No service account key is needed. Saved stories live at `users/{uid}/bookmarks/{id}`. The rules let only that signed-in reader read or change them, and accept only the expected fields.

## 📁 Project Structure

```
├── .github/workflows/ci.yml   # Lint and build on every push
├── firestore.rules            # Security rules for saved stories
├── public/                    # Service worker and offline page
└── src/
    ├── proxy.js               # Language routing: "/" is English, "/bn" is Bangla
    ├── app/
    │   ├── [lang]/            # Pages, shared by both editions
    │   │   ├── page.js        # Front page
    │   │   ├── category/      # Section pages
    │   │   ├── news/          # Article pages
    │   │   ├── search/        # Search
    │   │   ├── bookmarks/     # Saved stories
    │   │   ├── history/       # Recently read
    │   │   └── ...            # Login, register, about
    │   ├── api/local/         # Weather and prayer times for the visitor
    │   └── globals.css        # Theme colours and global styles
    ├── components/
    │   ├── layout/            # Header, menus, ticker, footer
    │   ├── news/              # Story cards, share and save buttons, skeletons
    │   ├── local/             # Weather, prayer times and exchange rates
    │   ├── auth/              # Sign-in forms and auth provider
    │   └── i18n/              # Language-aware links and numbers
    └── lib/
        ├── categories.js      # Sections and the feeds behind each one
        ├── news.js            # Fetching, parsing and caching news
        ├── local.js           # Weather, prayer times and exchange rates
        ├── i18n/              # English and Bangla text
        └── firebase/          # Firebase client, loaded on demand
```

### Where to Make Common Changes

- **Add a section or news source**: [`src/lib/categories.js`](src/lib/categories.js)
- **Change interface text**: [`src/lib/i18n/en.js`](src/lib/i18n/en.js) and [`src/lib/i18n/bn.js`](src/lib/i18n/bn.js) (the same keys in both)
- **Change URL routing**: [`src/proxy.js`](src/proxy.js)

## 🔌 Data Sources

| Data | Source |
|---|---|
| English news | BBC News, Al Jazeera, Prothom Alo English, The Business Standard |
| Bangla news | Prothom Alo, BBC Bangla, Jago News, Dhaka Post |
| Extra news (optional) | [NewsData.io](https://newsdata.io/) |
| Weather | [Open-Meteo](https://open-meteo.com/) |
| Prayer times | [AlAdhan](https://aladhan.com/prayer-times-api) |
| Exchange rates | [ExchangeRate-API](https://www.exchangerate-api.com/) |

The visitor's city comes from location headers that Vercel adds to each request. Without them, as in local development, the site shows Dhaka.

## 💻 Development

### Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Build for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint

### Continuous Integration

[GitHub Actions](.github/workflows/ci.yml) runs lint and a production build on every push to `main` and every pull request. It needs no secrets. In Vercel, **Settings → Build and Deployment → Deployment Checks** can require this `build` check, so a failing build never goes live.

## 🚢 Deployment

1. Push the project to a GitHub repository.
2. Import the repository on [Vercel](https://vercel.com/). It detects Next.js automatically.
3. Add the environment variables from the table above.
4. Deploy, then add the Vercel domain to Firebase's authorized domains.

<details>
<summary>Redirect an old Firebase Hosting URL to the new site</summary>

Add this to the old project's `firebase.json`:

```json
"redirects": [{ "source": "**", "destination": "https://bulletin-wire.vercel.app", "type": 301 }]
```

</details>

## 📄 News Content

The site shows headlines, short summaries and images from publishers' public feeds, and every story links to its original source. News text and pictures, including those in the screenshots, belong to their publishers.

## 🙏 Acknowledgments

- The publishers listed above, for their public feeds
- [Open-Meteo](https://open-meteo.com/), [AlAdhan](https://aladhan.com/) and [ExchangeRate-API](https://www.exchangerate-api.com/), for free data services
- [Next.js](https://nextjs.org/), [Tailwind CSS](https://tailwindcss.com/), [Firebase](https://firebase.google.com/) and [Lucide](https://lucide.dev/)
