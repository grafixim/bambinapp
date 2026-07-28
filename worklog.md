# BambinApp - Worklog

## Project Status
BambinApp is a Next.js 16 educational app for children (3-12 years) deployed on Vercel at `grafixim/bambinapp`. It features 7 worlds, 42+ activities, 200+ questions covering computer basics, internet, coding, cybersecurity, AI, robotics, and digital creation.

---

## Session: 2026-07-28

### Task 1: CSS Layout Fix (Welcome Page)
- **Status**: ✅ Completed
- The `.animated-bg::before` pseudo-element previously had `z-index: 0` which was blocking clicks.
- Previous fix added `.animated-bg > * { position: relative; z-index: 1 }` which disrupted layout.
- **Resolution**: The broad rule was already removed. Current CSS uses `isolation: isolate` on `.animated-bg` and `z-index: -1; pointer-events: none;` on `::before` — this properly contains the stacking context without affecting children.
- Verified via agent-browser: welcome page renders correctly with all elements properly positioned.

### Task 2: TTS Voice for Questions
- **Status**: ✅ Completed & Deployed
- **User Request**: "est possible d'avoir une voix qui les questions puis les questions dans le jeux pour aider les enfants qui ne savent pas bien lire?"
- **Implementation**:
  1. Created `src/lib/useTTS.ts` — React hook wrapping browser's SpeechSynthesis API
     - French voice (`fr-FR`) with slower rate (0.8) and higher pitch (1.1) for kid-friendly sound
     - Auto-selects French voice from available system voices
     - Handles speak/stop/isSpeaking state
  2. Updated `src/lib/store.ts` — Added `voiceEnabled: boolean` (default: true) to Zustand store with localStorage persistence
  3. Updated `src/components/platform/GamePlayPage.tsx` — Modified QuizEngine:
     - Auto-reads question + all answer options when a new question appears (400ms delay for animation)
     - Reads explanation after answering (correct/incorrect feedback)
     - Added speaker button (🗣️/🔊) next to question for manual re-read
     - Animated speaker icon while speaking
  4. Updated `src/components/platform/SettingsModal.tsx` — Added voice toggle ("Voix - lecture des questions") in accessibility section
- **Commit**: `dc24733` pushed to `grafixim/bambinapp` main branch → Vercel auto-deploys

### Files Modified
- `src/lib/useTTS.ts` (new)
- `src/lib/store.ts` (voiceEnabled state)
- `src/components/platform/GamePlayPage.tsx` (TTS in QuizEngine)
- `src/components/platform/SettingsModal.tsx` (voice toggle)

### Technical Notes
- Uses **Web Speech API** (SpeechSynthesis) — works entirely client-side, no server round-trip
- Voice quality depends on the user's device/OS French TTS engine
- Chrome, Edge, Safari all have good French TTS support
- The feature is opt-in via Settings and enabled by default

---

## Previous Sessions Summary
- App initialized with Next.js 16, Tailwind CSS 4, shadcn/ui
- 7 educational worlds with 42+ activities embedded as seed data
- Zustand store with localStorage persistence
- Client-side data service (no backend DB needed on Vercel)
- Vercel deployment via GitHub integration (repo: grafixim/bambinapp)
- Sound effects system, confetti animations, XP/coins/stars rewards
- Parent dashboard with progress tracking
- Settings modal with accessibility options
- TTS voice for quiz questions (auto-read + speaker button)

### Task 3: PWA Conversion (Mobile/Tablet App)
- **Status**: ✅ Completed & Deployed
- **User Request**: "est possible de faire une version application mobile pour tablette enfant et telephone, si oui cette version doit être compatible avec le mode paysage et portrait"
- **Implementation**:
  1. **App Icons**: Generated custom AI icon (coral-to-sky gradient with game controller + stars) in 192x192 and 512x512 sizes using image-generation skill
  2. **manifest.json**: Created PWA manifest with app name, icons, theme color (#FF6B6B), standalone display mode, orientation: "any" (supports both portrait & landscape)
  3. **Service Worker (sw.js)**: Offline support with smart caching:
     - Network-first for HTML navigation (cache fallback when offline)
     - Cache-first for static assets (JS, CSS, fonts, images)
     - Automatic cache versioning and cleanup
  4. **usePWA hook**: Detects install state, online/offline status, and captures beforeinstallprompt event
  5. **PWAInstallPrompt component**: Animated banner inviting users to install the app (A2HS - Add to Home Screen)
  6. **PWALoadingIndicator**: Orange banner showing "Hors ligne — Tu peux continuer à jouer !" when offline
  7. **Layout meta tags**: Added Apple touch icon, apple-mobile-web-app-capable, theme-color, viewport-fit=cover for notched devices
  8. **Landscape tablet optimizations** in globals.css:
     - Quiz: side-by-side question/options layout in landscape (`.quiz-landscape-layout`)
     - Welcome page: compact mode for low-height landscape screens
     - World map: 4-column grid in landscape
     - Safe area insets for iPhone notch / Android navigation bar
     - Standalone mode adjustments (hide install prompt when already installed)
     - Larger touch targets (48px min) for tablet coarse pointers
- **Commit**: `5a7a1b5` pushed to `grafixim/bambinapp` main → Vercel auto-deploys

### Files Modified/Created
- `public/icon-192.png`, `public/icon-512.png` (new - AI generated)
- `public/manifest.json` (new)
- `public/sw.js` (new - Service Worker)
- `src/app/layout.tsx` (PWA meta tags, viewport)
- `src/app/globals.css` (landscape CSS, safe area, standalone mode)
- `src/lib/usePWA.ts` (new - PWA hook)
- `src/components/platform/PWAInstallPrompt.tsx` (new - install banner + offline indicator)
- `src/components/BambinApp.tsx` (added PWA components, safe-area footer)
- `src/components/platform/GamePlayPage.tsx` (landscape quiz layout)
- `src/components/platform/WelcomePage.tsx` (welcome-compact class)

### How to Install on Tablet/Phone
1. Open the Vercel URL in Chrome/Edge (Android) or Safari (iOS)
2. Browser will show "Install" button or menu option "Add to Home screen"
3. App appears on home screen with custom icon
4. Opens in full-screen standalone mode (no browser chrome)
5. Works offline after first visit

---

## Unresolved Issues / Next Steps
1. **TTS voice quality**: The Web Speech API voice depends on the user's OS. On some devices, French TTS may not be available or sound robotic. Consider adding a server-side TTS API (using z-ai-web-dev-sdk) as a premium option for higher quality voices.
2. **Other game types**: TTS currently only implemented for Quiz games. Memory, DragDrop, Matching, and Scramble games don't have TTS yet.
3. **Welcome page decorative elements**: Some absolute-positioned emojis/mascots may overlap on very small screens. Consider responsive adjustments.
4. **Performance**: Many animated elements on welcome page (particles, floating emojis, stars, clouds) may impact performance on low-end devices. Consider reducing based on device capability.
