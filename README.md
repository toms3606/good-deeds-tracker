# Good Deeds Tracker

Plan, log and remember acts of kindness.

- **Website** (this folder): Vite, React and Tailwind. Hosted on Vercel; `main` is the live site.
- **Phone app** (`mobile/`): Expo and React Native, for iPhone and Android. See `mobile/README.md`.

## Run the website

```sh
npm ci
npm run dev
```

`api/event.ts` is a small Vercel function that reads the public details of an event page when someone pastes its link. `npm run dev` doesn't run it, so links pasted there open a form with only the link. It doesn't read Eventbrite or Idealist, because their terms don't allow it.

`api/opportunities.ts` lists volunteer events in national parks for the zip code search. It needs `NPS_API_KEY` in Vercel, a [free key](https://www.nps.gov/subjects/developer/get-started.htm). Without it, the rest of the page still works.

The website has no database yet. There are no accounts: anyone can use every page, and deeds are saved only in the browser.
