# CampusKart web (Phase 2: Firebase)
Next.js 14, TypeScript, Tailwind, Firebase Auth + Firestore + Storage. No Cloud Functions, so it runs on the free Spark plan.

## Run
```
cd web && npm install && cp .env.example .env.local   # fill in the Firebase web config
npm run dev
```
Local emulators: set `NEXT_PUBLIC_USE_EMULATORS=true`, then from the project root `firebase emulators:start --only auth,firestore,storage`. In the emulator, verification links appear in the Emulator UI (Authentication tab), not in an inbox.

## Firebase Console setup (nothing is deployed for you)
1. Authentication > Sign-in method: enable Email/Password. Settings > Authorized domains: add your production domain (localhost is already allowed).
2. Project settings > Your apps: register a Web app and copy its config into `.env.local`.
3. Storage: create the default bucket. Google may require the Blaze plan for new buckets. If it does, listings still work but image uploads will not.
4. Deploy rules only: `firebase deploy --only firestore:rules,storage`. Do not deploy functions.
5. To make an admin, set the `admin: true` custom claim with the Admin SDK from a trusted machine. No client path can grant it.

## How the no-Functions design works
Price history, favourite counters and notifications are written by the client in batches, and `firestore.rules` only accepts them when they match the real change (getAfter/existsAfter). Previous function-based rules are kept in `firestore.blaze-functions.rules`.
