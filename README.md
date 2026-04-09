## Game

This is a variant of Tic-Tac-Toe game with a few more complicating rules:
- Each player has 2 big stones, 2 medium stones, and 3 small stones.
- Player can place a stone onto an empty cell or on top of an opponent's smaller stone to replace it.
- The first player to get 3 in a row wins.

You can play the game with human or AI at https://gobblet-five.vercel.app or run it locally with

```bash
npm install
npm run dev
```

## AI Winning Strategy

It turns out the first player have winning strategies. The AI player will use that to play the game optimally. The strategies were discovered by running minimax algorithm to completion in [`src/game/solver.ts`](./src/game/solver.ts). 

## Formalization

For fun, one winning strategy is attepmted to be verified by Lean 4. The final proof is in [`GobbletProof/Proof.lean`](./GobbletProof/Proof.lean). The game rules are in [`GobbletProof/Game.lean`](./GobbletProof/Game.lean), and the strategy used by AI is in [`GobbletProof/StrategyData.lean`](./GobbletProof/StrategyData.lean). 

The proof works by formalizing the game rules in Lean, and generating a strategy graph from the solver, and finally checking in Lean that the graph covers every legal `O` response and always ends in `X` winning.

[`scripts/generate-lean-strategy.cjs`](./scripts/generate-lean-strategy.cjs) generates the strategy graph to lean.



