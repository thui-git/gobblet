# Stack Tic-Tac-Toe

This app is a browser-playable 3x3 stacking tic-tac-toe variant with an exact minimax solver. It supports human vs human, human vs AI, and AI vs AI demo play. All rules and solving happen entirely in the browser.

## Install

```bash
npm install
```

## Run

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Lean 4 formalization

A Lean 4 proof package is included at the project root.

```bash
~/.elan/bin/lake build
```

Key files:

- [`GobbletProof/Game.lean`](./GobbletProof/Game.lean): formal game rules and strategy checker
- [`GobbletProof/StrategyData.lean`](./GobbletProof/StrategyData.lean): generated winning-strategy witness graph
- [`GobbletProof/Proof.lean`](./GobbletProof/Proof.lean): theorems

Main theorems:

- `GobbletProof.rootMove_is_medium_A1`
- `GobbletProof.winningStrategy_is_a_win`

The proof works by:

- formalizing the game rules in Lean
- generating a finite strategy graph from the exact TypeScript solver
- checking in Lean that the graph covers every legal `O` response and always ends in `X` winning

To regenerate the witness graph from the current TypeScript solver:

```bash
node scripts/generate-lean-strategy.cjs
```

## Run the game-logic tests

The tests live in [`src/game/engine.test.ts`](./src/game/engine.test.ts). This project keeps the scaffold unchanged, so there is no extra test script wired into `package.json`. You can still compile and run the tests with the built-in Node test runner:

```bash
npx tsc --module commonjs --moduleResolution node --target es2022 --esModuleInterop --outDir /tmp/gobblet-tests-cjs src/game/types.ts src/game/rules.ts src/game/engine.test.ts
node --test /tmp/gobblet-tests-cjs/engine.test.js
```

## Solver overview

The exact solver is implemented in [`src/game/solver.ts`](./src/game/solver.ts).

- It explores the full finite game tree for this exact ruleset.
- It uses minimax with alpha-beta pruning.
- It memoizes solved positions in a transposition table.
- It reduces duplicate work with symmetry-based canonical state keys across the 8 board symmetries.
- It returns the game-theoretic value from X's perspective:
  - `1`: X forced win
  - `0`: draw
  - `-1`: O forced win
- AI move choice is deterministic: among optimal moves it picks the first move in a stable ordering.

## Where the rules live

The pure game engine is in [`src/game/rules.ts`](./src/game/rules.ts).

- State representation: board stacks, remaining inventory, side to move, move count
- Legal move generation
- Opening rule enforcement: X cannot play a big stone in the center on move 1
- Covering restriction: only larger stones may cover, and only opponent stones may be covered
- Win detection based only on visible top stones
- Terminal detection for wins and no-legal-move draws

Core types are in [`src/game/types.ts`](./src/game/types.ts).

## UI structure

- [`src/App.tsx`](./src/App.tsx): top-level layout
- [`src/hooks/useGameController.ts`](./src/hooks/useGameController.ts): UI/game orchestration
- [`src/components/`](./src/components/): board, status, controls, inventory, move history
- [`src/styles/game.css`](./src/styles/game.css): app styling

## Rules implemented

- 3x3 board
- X moves first
- Each player has 3 small, 3 medium, and 2 big stones
- A larger stone may cover only the opponent's smaller visible stone
- You may not cover your own stone
- Hidden lines do not count
- If the visible top stones form 3 in a row immediately after a move, the mover wins immediately
- No moving existing stones; each turn is only placing one remaining stone
