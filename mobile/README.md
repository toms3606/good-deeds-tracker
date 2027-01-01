# Good Deeds Tracker phone app

iPhone and Android app, built with Expo and React Native. Deeds are stored on the phone. No account or internet connection is needed.

```sh
npm ci
npm start          # scan the code with the Expo Go app to open it on a phone
npm test           # deed and date logic
npm run typecheck
```

- `src/app/`: screens (My deeds, Ideas, add or edit a deed)
- `src/lib/deeds.ts`: deed rules, kept free of phone code so they can be tested
- `src/lib/storage.ts`: the only file that reads and writes phone storage

Still to set before store builds: the app's permanent iPhone and Android IDs, its icon and its splash screen. The icon files in `assets/` are Expo's placeholders.
