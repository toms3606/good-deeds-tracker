# Good Deeds Tracker

Plan, log and remember acts of kindness.

- **Website** (this folder): Vite, React and Tailwind. Hosted on Vercel; `main` is the live site.
- **Phone app** (`mobile/`): Expo and React Native, for iPhone and Android. See `mobile/README.md`.

## Run the website

```sh
npm ci
npm run dev
```

`api/event.ts` is a small Vercel function that reads the public details of an event page when someone pastes its link. `npm run dev` doesn't run it, so links pasted there open a form with only the link.

The website has no database yet. There are no accounts: anyone can use every page, and deeds are saved only in the browser.
