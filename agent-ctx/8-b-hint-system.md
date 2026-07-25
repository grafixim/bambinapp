# Task 8-b: Hint System for Quiz Games

## Agent: Hint System Agent

## Summary
Implemented a complete hint system for quiz games that allows children to spend coins to reveal hints during gameplay.

## Changes Made

### 1. Type Updates (`/src/types/index.ts`)
- Added `hint?: string` to `QuestionData` interface

### 2. Prisma Schema (`prisma/schema.prisma`)
- Added `hint String?` column to `ActivityQuestion` model
- Ran `bun run db:push` to apply migration

### 3. Zustand Store (`/src/lib/store.ts`)
- Added `spendCoins(amount: number): boolean` method to AppState
- Added `hint?: string` to ActivityDef questions type
- Added hint data to 10 quiz questions across 7 worlds
- Updated seed handler to persist hint field

### 4. HintButton Component (`/src/components/platform/games/HintButton.tsx`)
- New component with `HintButton` and `HintCard` exports
- 💡 button with coin cost label (3🪙 / 5🪙)
- Spring-animated hint card slides in from bottom
- Coin balance check before reveal
- Sound effects: playPurchase() / playMismatch()
- French text throughout

### 5. GamePlayPage Integration (`/src/components/platform/GamePlayPage.tsx`)
- Added `hintedQuestions` state array tracking
- Hint button placed between question card and answer options
- Only shown for quiz type when current question has a hint
- Hint badge counter in progress bar area
- Scaling cost: first hint 3 coins, subsequent 5 coins
- HintedQuestions reset on replay

## Verification
- `bun run lint` passes with 0 errors
- 10 hints confirmed stored in database across all 7 worlds
- Database query verified hint field persists correctly
