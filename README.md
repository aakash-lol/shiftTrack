# ShiftTrack

iOS-first React Native (Expo) + TypeScript app for logging work shifts.
Built for the NexBrix mobile developer assessment.

## Run it

```bash
npm install
npx expo start        # press "i" for iOS Simulator, or scan the QR in Expo Go
```

Test login: `staff@shifttrack.test` / `Password123`

## What's implemented

- **Login**: email/password, clear error for wrong credentials, token kept in `expo-secure-store` (Keychain), restored on launch, logout.
- **This week's shifts**: date, start/end, break, total worked time; pull to refresh; refreshes on screen focus.
- **Create shift**: native date/time pickers, validation (end after start, break shorter than shift, whole-number break), double-submit blocked.
- **Active shift**: start / end with a live timer. The timer is *derived* from the stored `startTime` (`now - startTime`), not a counter, so it is correct after backgrounding (also resynced on `AppState` "active") and after a full app restart (the active shift is loaded from the API on launch).
- **States**: loading, empty, error with retry (full-screen, or inline banner if data is already on screen).
- **Mock API**: `POST /auth/login`, `GET /shifts?weekStart=`, `POST /shifts`, `PATCH /shifts/:id`, persisted in AsyncStorage, with latency, validation (422), one-active-shift rule (409) and auth checks (401). Toggle **"Simulate API errors"** (bottom of Login / Shifts screens) to make every call fail and demo the error states.

## Structure

```
App.tsx                  providers + navigation container
src/navigation.tsx       auth-gated stack (Login | Shifts, CreateShift modal)
src/api/                 types, ApiError, client.ts (the only thing screens call), mockServer.ts
src/auth/AuthContext     session state + SecureStore persistence
src/hooks/               useShifts (data loading, race-safe), useNow (ticking clock)
src/components/          Button, ShiftCard, ActiveShiftCard, PickerField, state views
src/screens/             Login, Shifts, CreateShift
src/utils/time.ts        all date/duration logic in one testable place
```
UI never calls the mock directly: swapping in a real backend means changing one function (`request` in `client.ts`).

## Key decisions

- **Timer from timestamps, not counters**: correctness over restarts/backgrounding comes for free.
- **Guard refs for double submission**: a `useRef` flag blocks re-entry synchronously (state updates are async, so `disabled` alone can race).
- **Latest-request-wins** in `useShifts` so a slow, stale response can't overwrite newer data.
- **401 handling**: any authenticated 401 logs the user out via a handler registered by `AuthContext`.
- **Date picker limited to the current week** so a created shift always appears in the list shown.
- Only a token + user object are stored, in SecureStore. No secrets in the code (the test credentials are the ones given in the brief and only live in the mock).

## Known limitations / next steps

- A shift left running across a week boundary won't show in the new week's list (would add `GET /shifts?active=true`).
- Edit/delete shifts, break entry when ending a shift, week navigation (prev/next).
- Unit tests for `utils/time.ts` and the mock validation; component tests for the create form.
- Overnight shifts (end past midnight), timezone handling beyond the device's local zone.
- Token refresh / expiry handling with a real backend.
- More accessibility testing with VoiceOver and Dynamic Type.

## AI usage

Built with AI assistance; I reviewed and can walk through every file.
