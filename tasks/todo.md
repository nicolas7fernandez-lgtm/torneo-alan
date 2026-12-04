# Active Task Plan

## Torneo points: never remove, canjear globally from Inicio

Goal: tournament points (torneos) only ever go up. "Canjear" moves to Inicio as one global counter per player; it records a canje without lowering any sport's total.

### 1. Data fix (one-off script `tools/fix_torneos.mjs`)
- [x] AoE `torneos` → Nico 2, Alan 1
- [x] Squash `torneos` → Nico 2, Alan 0
- [x] Create `scores/canjes` → `{ nico, alan }` with starting values (confirm with user)
- [x] Log each change to history

### 2. Sport pages: remove torneo removal and canje
- [x] Squash: remove "−1 torneo" buttons
- [x] AoE: remove "−1 torneo" buttons
- [x] Mecca: remove "−1 torneo" buttons
- [x] Basketball: remove "X canjeados" label and "Canjear" button (keep total torneos)
- [x] Keep −1 fecha / −1 partido buttons (those are corrections, not torneo points)

### 3. Inicio: new "Puntos de torneo" card below the champion card
- [x] Per player: total torneos (Básquet + Squash + AoE + Mecca), canjeados tag, disponibles
- [x] "Canjear" button per player → +1 on `scores/canjes.{player}`, never touches sport totals
- [x] Button hidden/disabled when disponibles = 0
- [x] Log canjes to `scores/canjes/history`, show with ChangeHistory

### 4. Code plumbing
- [x] Type `CanjesData`, hook `useCanjes()` in useScores.ts
- [x] Update CLAUDE.md Firestore structure

### 5. Verify
- [x] `npm run build` passes
- [x] Run locally, check each page and Inicio card
