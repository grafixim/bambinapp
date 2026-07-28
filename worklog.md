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

---

## Session: 2026-07-28 (continued)

### Task 4: Lessons / Courses Feature
- **Status**: ✅ Completed
- **User Request**: "intégration d'un cours (plusieurs leçons) pour chaque module avec des images du texte et de l'audio avant que l'enfant ne passe aux différents quiz pour tester ses connaissances, aussi intégrer les images des éléments dont on parle pour faciliter l'assimilation surtout chez les 3 - 6 ans"
- **Implementation**:

  1. **Types** (`src/types/index.ts`):
     - Added `LessonSlide` interface: `{ id, title, content, emoji, image?, funFact? }`
     - Added `LessonData` interface: `{ id, worldId, title, description, emoji, orderIndex, slides[] }`
     - Added `'lessons'` to `ViewType` union

  2. **Lesson Seed Data** (`src/lib/lesson-data.ts` — NEW, ~590 lines):
     - 14 lessons across all 7 worlds (2 lessons each)
     - Each lesson has 3-5 slides with educational content in French
     - Every slide has: title, content text, emoji, optional image, optional "Le savais-tu ?" fun fact
     - Topics per world:
       - Hardware City: "Les pièces de l'ordinateur" (5 slides), "Les périphériques" (5 slides)
       - Internet Galaxy: "Qu'est-ce qu'Internet ?" (4 slides), "Naviguer sur le web" (4 slides)
       - Code Island: "Les bases du code" (4 slides), "Les algorithmes" (4 slides)
       - Cyber Academy: "La sécurité en ligne" (4 slides), "Les bons réflexes" (4 slides)
       - AI Lab: "Qu'est-ce que l'IA ?" (4 slides), "L'IA créative" (3 slides)
       - Robot Factory: "Les bases de la robotique" (4 slides), "Les capteurs" (3 slides)
       - Creator Studio: "La création numérique" (4 slides), "Les formats et le partage" (3 slides)
     - Helper function `getLessonsForWorld(worldId)` to filter by world

  3. **Illustrative Images** (generated via AI image generation, stored in `public/lessons/`):
     - `monitor.png`, `keyboard.png`, `mouse.png`, `cpu.png` — Hardware City
     - `internet.png`, `browser.png`, `wifi.png` — Internet Galaxy
     - `code.png` — Code Island
     - `security.png` — Cyber Academy
     - `ai-brain.png` — AI Lab
     - `robot.png` — Robot Factory
     - `digital-art.png` — Creator Studio
     - All images: 1024x1024, cute cartoon kawaii style, white background, no text

  4. **State Management** (`src/lib/store.ts`):
     - Added `currentLesson: LessonData | null` + `setCurrentLesson()`
     - Added `completedLessons: string[]` + `markLessonCompleted(lessonId)` with dedup
     - Both persisted to localStorage (completedLessons survives page reloads)
     - Added to `initialState` for proper `resetApp()` behavior

  5. **LessonPage Component** (`src/components/platform/LessonPage.tsx` — NEW, ~540 lines):
     - Slide-based viewer with AnimatePresence transitions (left/right swipe feel)
     - Each slide: image section (clickable to enlarge) + emoji fallback + title + content + fun fact box
     - TTS auto-read (toggle on/off) — reads slide title + content + fun fact
     - Manual read-aloud button (🗣️/🔊) for each slide
     - Progress bar with clickable dots
     - Navigation buttons: Précédent / Suivant / Terminer la leçon
     - Lesson selector tabs at top for switching between lessons in the same world
     - Completion tracking: marks lesson as completed when "Terminer" is clicked
     - Keyboard navigation: ArrowLeft, ArrowRight, Space, Escape (closes modal or goes back)
     - Image modal: click image to view full-size in a dialog overlay
     - "Autres leçons" quick-access section at bottom
     - Responsive design: sm/md breakpoints for padding, font sizes, image heights
     - ARIA: aria-pressed on auto-play toggle, aria-modal on image dialog, aria-labels

  6. **WorldDetailPage Integration** (`src/components/platform/WorldDetailPage.tsx`):
     - New "📚 Cours — Apprends avant de jouer !" section appears before activities
     - Shows completion progress (N/M terminées)
     - Lists all lessons with emoji, title, description, slide count
     - Visual badges: ✅ for completed, 🆕 pulsing for new
     - "Commencer les cours" / "Continuer les cours" quick-start button
     - Smart resume: starts from first incomplete lesson

  7. **Routing** (`src/components/BambinApp.tsx`):
     - Added `LessonPage` import and `{currentView === 'lessons' && <LessonPage />}`

- **User Flow**: WorldMap → WorldDetail → (NEW) Lessons Section → LessonPage → Quiz Activities
- **Commit**: Ready to push to `grafixim/bambinapp` main branch

### Files Created
- `src/lib/lesson-data.ts` (14 lessons with educational content)
- `src/components/platform/LessonPage.tsx` (lesson viewer component)
- `public/lessons/monitor.png`, `keyboard.png`, `mouse.png`, `cpu.png`
- `public/lessons/internet.png`, `browser.png`, `wifi.png`
- `public/lessons/code.png`, `security.png`, `ai-brain.png`
- `public/lessons/robot.png`, `digital-art.png`

### Files Modified
- `src/types/index.ts` (LessonSlide, LessonData types, 'lessons' ViewType)
- `src/lib/store.ts` (lesson state management, localStorage persistence)
- `src/components/platform/WorldDetailPage.tsx` (lessons section before activities)
- `src/components/BambinApp.tsx` (LessonPage routing)

### Technical Notes
- All lesson content is in French, age-appropriate for 3-12 years
- TTS uses rate 0.75 (slower than quiz rate 0.8) for better comprehension
- Images are kawaii cartoon style for children's appeal
- No backend needed — all data embedded client-side
- Completed lessons persist across sessions via localStorage
