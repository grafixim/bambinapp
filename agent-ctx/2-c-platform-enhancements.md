# Task 2-c: WorldMapPage Styling Enhancement & Daily Streak Calendar

## Summary
Enhanced WorldMapPage with advanced visual effects and added a Daily Streak Calendar to ChildDashboardPage.

## Files Modified

### 1. `/home/z/my-project/src/types/index.ts`
- Added `streakDays: string[]` and `bestStreak: number` to `ChildProfile` interface

### 2. `/home/z/my-project/src/lib/store.ts`
- Enhanced `updateChildStats` to:
  - Track streak days (ISO date strings)
  - Add current date to streakDays when playing
  - Calculate consecutive streak from streakDays array
  - Update bestStreak record
  - Keep max 90 days of streak history

### 3. `/home/z/my-project/src/app/globals.css`
Added new CSS animations and classes:
- **`world-card-glow`**: Animated conic-gradient border glow effect per world color (uses `@property` for angle animation)
- **`locked-dramatic` / `locked-fog`**: Dramatic lock overlay with blur, desaturation, and pulsing opacity
- **`path-connector`**: Dotted vertical line between world cards
- **`xp-pulse`**: Scale/color pulse animation for XP gains
- **`streak-flame`**: Fire flicker animation for streak emojis
- **`streak-day-*`**: Calendar day circle styles (played, active streak, empty, today outline)
- **`mini-star` / `mini-star-filled`**: Small star rating with glow effect
- **`levelup-bar`**: Thin progress bar with shimmer for header
- **`motivation-banner`**: Animated gradient border for motivational messages

### 4. `/home/z/my-project/src/components/platform/WorldMapPage.tsx`
**Header Improvements:**
- Star and coin values pulse animation on change (using `key` prop with motion)
- Streak fire uses new `streak-flame` CSS animation (larger, more dramatic)
- Animated level-up progress bar below child name in the profile button (desktop only)
- New `LevelUpBar` component with shimmer effect

**World Card Enhancements:**
- `TiltCard` wrapper component: Parallax 3D tilt on mouse hover using Framer Motion springs
- `world-card-glow` class: Animated gradient border glow matching each world's color
- `locked-dramatic` class: Dramatic lock effect with foggy/blur overlay + animated 🔒 icon
- `path-connector` class: Dotted line between cards (except last card)
- `WorldStarRating` component: 3-star rating based on completion percentage (0/1/2/3 stars)
- Mini progress ring (slightly smaller, 52px)

### 5. `/home/z/my-project/src/components/platform/ChildDashboardPage.tsx`
**Daily Streak Calendar:**
- New `StreakCalendar` component inserted between "Dernières activités" and "Succès"
- Weekly calendar strip showing 7 days (Mon-Sun)
- Day indicators: 🟢 green (played), 🔴 orange (active streak), ⚪ gray (no activity)
- Today outlined with colored border
- Current streak count display with spring animation
- Best streak record display with trophy emoji
- Context-aware motivational messages (different for 0, 1-2, 3-6, 7+ day streaks)
- Uses demo data (`DEMO_STREAK_DAYS`) when no real streak data exists
- Gradient top border decoration

## Technical Notes
- All animations use Framer Motion for component-level animations
- CSS-only animations for continuous effects (shimmer, glow, flame)
- `@property` used for animated CSS custom properties (glow angle)
- Mobile-responsive: weekly calendar fits on small screens with flex-1 layout
- Existing functionality preserved, no breaking changes
- Lint passes with zero errors
