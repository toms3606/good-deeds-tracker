# Good Deeds Tracker phone app

iPhone and Android app, built with Expo and React Native. Deeds are stored on the phone. No account or internet connection is needed.

```sh
npm ci
npm start          # scan the code with the Expo Go app to open it on a phone
npm test           # deed and date logic
npm run typecheck
```

- `src/app/`: screens (My deeds, Calendar, Ideas, Map, add or edit a deed)
- `src/lib/deeds.ts`: deed rules, kept free of phone code so they can be tested
- `src/lib/storage.ts`: the only file that reads and writes phone storage

City data comes from GeoNames (CC BY 4.0), so the credit on the Map screen must stay. `scripts/build-places.js` rebuilds it.

Still to set before store builds: the app's permanent iPhone and Android IDs, and the final logo in `assets/`.
