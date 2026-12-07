# Fieldnotes Blog

A React blog app with Axios CRUD operations and JSON Server storage. Posts support text, image URLs, YouTube or direct video URLs, keyword search, and a 1,000-word content limit.

## Run locally

Requires Node.js 18+.

```sh
npm install
```

Run the API and app in two terminals:

```sh
npm run api
npm run dev
```

Vite prints the app URL. JSON Server serves `db.json` at `http://localhost:3001/blogs`; the app uses the `/api` Vite proxy.

## Deploy

Vercel serves the React app and routes `/api/*` to the JSON Server function in `api/[...path].js`. The deployed function uses in-memory storage, so it is suitable for a demo but data can reset when the serverless function restarts. Local development uses JSON Server's file-backed `db.json`.

## Data

Each record in the `blogs` collection has `title`, `author`, `content`, optional `image` and `video` URLs, and creation/update timestamps.
