# CampusKart backend core
Setup: `firebase init` (use existing files) → `firebase functions:secrets:set OTP_SECRET` and `RESEND_API_KEY` → set `MAIL_FROM` → `cd functions && npm i` → `firebase deploy`.
Region `asia-south1` must match your Firestore location.
First admin (never via client): `getAuth().setCustomUserClaims(uid, { verified: true, admin: true })` from a local Admin SDK script.
Client calls: registerStart → verifyOtp (→ signInWithCustomToken), createConversation, markConversationRead, respondToWanted.
Clients write directly (rule-gated): listings, favourites, messages, blocks, reports, wanted. Server writes: users, priceHistory, notifications, conversations, responses.
