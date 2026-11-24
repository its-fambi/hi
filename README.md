# Closet Roulette

Digital wardrobe + rule-based AI stylist + social fashion challenges. One Expo (React Native + TypeScript) codebase for **Android** and **web/PWA**, with Supabase for auth, database and image storage.

> **Honest status:** this project was generated without a network connection, so it has **not been installed, type-checked or run**. Expect to fix a small number of typos or version mismatches on first run. Step 3 below shows how to find them quickly.

## 0. Cost warnings (read first)
Everything below can be done for KSh 0 and **none of these steps ask for a card**, but verify current limits on each provider's pricing page, because free tiers change:
- **Supabase free tier**: projects can be paused after about a week of inactivity (you can un-pause them) and have storage/bandwidth caps.
- **Expo Go + local dev + web build**: free.
- **EAS cloud builds** (APK for Android): free tier exists but is queue/limit based. Building locally with Android Studio is free.
- **Google Play Store** publishing has a **one-time developer fee** (paid, USD) and Apple's App Store is paid yearly. Skip both for now: share the web app link, or an APK directly.
- Never add the Supabase `service_role` key to this app.

## 1. Prerequisites
Install Node.js (LTS), Visual Studio Code, and the **Expo Go** app on your Android phone.

## 2. Supabase setup (free)
1. Create a project at supabase.com (no card needed).
2. **SQL Editor** > New query > paste all of `supabase/schema.sql` > Run.
3. **Authentication > Providers > Email**: for quick testing turn **Confirm email OFF** (otherwise users must click an emailed link; free email sending is rate limited).
4. **Project Settings > API**: copy the **Project URL** and the **anon public** key.
5. Copy `.env.example` to `.env` and paste both values.

## 3. Run locally
```bash
npm install
npx expo install --fix     # aligns package versions with your Expo SDK
npm run typecheck          # lists any TypeScript errors to fix
npx expo start -c
```
- Press **w** for the web version, or scan the QR code with Expo Go on Android.
- Create an account in the app, add 3+ clothing items (a top, a bottom, shoes), then spin the Roulette.
- To test social features, open the web version in a second browser profile, sign up another user, then join with the first user's invite code.

## 4. Deploy the web app free
```bash
npm run build:web          # outputs to ./dist
```
Upload `dist/` to a free static host (Cloudflare Pages, Netlify or Vercel hobby plan). Add the same two `EXPO_PUBLIC_...` variables in the host's settings *before* building. Configure the host to serve `index.html` for all routes (SPA fallback).

## 5. Android APK (when ready)
Use `npx eas build -p android --profile preview` (needs a free Expo account) or build locally. Test the APK on a real phone.

## Project map
- `app/` screens (Expo Router). `(tabs)/` holds Home, My Closet, Roulette, Friends, Profile. `challenge/` and `outfit/` are detail routes, `add-item.tsx` handles add/edit, `auth.tsx` sign in/up.
- `services/stylist.ts` the rule-based engine (random, chaos rules, scored "AI" picks). To use a real AI later, implement `StylistProvider` and call `setStylist()`.
- `services/*Service.ts` all Supabase calls. `hooks/` shared state. `components/` UI.
- `supabase/schema.sql` tables, RLS policies, triggers, storage rules.

## Security model
- Wardrobe, outfits and photos are private to their owner via Row Level Security and storage policies.
- Other players only see the specific photos inside a challenge submission, and only if they are members of that challenge.
- Points can only be changed by database triggers, never by clients. Voting for your own outfit is blocked by policy.
- Only the public anon key ships in the app.

## Known gaps / next steps
- Weather input exists in the stylist context but there is no weather source wired in yet.
- No push notifications, no account deletion UI, no image resizing beyond picker quality 0.6.
- PWA has a manifest and icons but no offline service worker.
- Chaos Roulette rules that need colour data only work when items have colours set.
