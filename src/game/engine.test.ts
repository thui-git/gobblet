/// <reference types="node" />

import assert from 'node:assert/strict'
import test from 'node:test'
import { applyMove, createInitialState, getVisibleWinner, validateMove } from './rules'
import type { GameState, Move } from './types'

function playSequence(moves: Move[]): GameState {
  return moves.reduce((state, move) => applyMove(state, move), createInitialState())
}

test('opening restriction forbids X from playing a big stone in the center on move 1', () => {
  const state = createInitialState()
  assert.equal(
    validateMove(state, { cellIndex: 4, size: 'big' }),
    'opening rule forbids big-in-center for X on move 1',
  )
})

test('players may not cover their own stones', () => {
  const state = playSequence([
    { cellIndex: 0, size: 'small' },
    { cellIndex: 4, size: 'small' },
    { cellIndex: 1, size: 'small' },
  ])

  assert.equal(
    validateMove(state, { cellIndex: 4, size: 'medium' }),
    'cannot cover your own stone',
  )
})

test('covering requires a strictly larger stone and only works on opponent stones', () => {
  const state = playSequence([
    { cellIndex: 0, size: 'small' },
    { cellIndex: 4, size: 'small' },
    { cellIndex: 1, size: 'small' },
  ])

  assert.equal(
    validateMove(state, { cellIndex: 0, size: 'small' }),
    'stone too small to cover',
  )
  assert.equal(
    validateMove(state, { cellIndex: 0, size: 'medium' }),
    null,
  )
})

test('hidden lines do not count when the visible top layer changes', () => {
  const state: GameState = {
    board: [
      [
        { player: 'X', size: 'small' },
        { player: 'O', size: 'medium' },
      ],
      [{ player: 'X', size: 'small' }],
      [{ player: 'X', size: 'small' }],
      [],
      [],
      [],
      [],
      [],
      [],
    ],
    remaining: {
      X: { small: 0, medium: 3, big: 2 },
      O: { small: 3, medium: 2, big: 2 },
    },
    currentPlayer: 'O',
    moveCount: 4,
    result: 'ongoing',
    winner: null,
  }

  assert.equal(getVisibleWinner(state.board), null)
  assert.equal(state.result, 'ongoing')
})

test('win detection uses only the visible top stones after the move', () => {
  const state = playSequence([
    { cellIndex: 0, size: 'small' },
    { cellIndex: 3, size: 'small' },
    { cellIndex: 1, size: 'small' },
    { cellIndex: 4, size: 'small' },
    { cellIndex: 2, size: 'small' },
  ])

  assert.equal(state.result, 'X-win')
  assert.equal(state.winner, 'X')
})
