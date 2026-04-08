const fs = require('fs')
const path = require('path')
const childProcess = require('child_process')

const repoRoot = path.resolve(__dirname, '..')
const tmpDir = '/tmp/gobblet-proof-js'
const outFile = path.join(repoRoot, 'GobbletProof', 'StrategyData.lean')

childProcess.execFileSync(
  path.join(repoRoot, 'node_modules', '.bin', 'tsc'),
  [
    '--module',
    'commonjs',
    '--moduleResolution',
    'node',
    '--target',
    'es2022',
    '--esModuleInterop',
    '--outDir',
    tmpDir,
    path.join(repoRoot, 'src/game/types.ts'),
    path.join(repoRoot, 'src/game/rules.ts'),
    path.join(repoRoot, 'src/game/solver.ts'),
  ],
  { stdio: 'inherit' },
)

const { createInitialState, applyMove, generateLegalMoves, scoreResult } = require(path.join(
  tmpDir,
  'rules.js',
))
const { solver } = require(path.join(tmpDir, 'solver.js'))

const cache = new Map()
const nodes = []

function encodeState(state) {
  const board = state.board
    .map((cell) => cell.map((piece) => piece.player + piece.size[0]).join(''))
    .join('/')
  const { X, O } = state.remaining
  return [
    board,
    `${X.small}${X.medium}${X.big}`,
    `${O.small}${O.medium}${O.big}`,
    state.currentPlayer,
    state.moveCount,
    state.result,
  ].join('|')
}

function build(state) {
  const key = encodeState(state)
  if (cache.has(key)) {
    return cache.get(key)
  }

  const id = nodes.length
  cache.set(key, id)
  nodes.push(null)

  let node
  if (scoreResult(state.result) == null) {
    if (state.currentPlayer === 'X') {
      const move = solver.chooseMove(state)
      node = {
        kind: 'x',
        move,
        child: build(applyMove(state, move)),
      }
    } else {
      node = {
        kind: 'o',
        branches: generateLegalMoves(state).map((move) => ({
          move,
          child: build(applyMove(state, move)),
        })),
      }
    }
  } else {
    node = { kind: 'leaf' }
  }

  nodes[id] = node
  return id
}

function sizeCtor(size) {
  switch (size) {
    case 'small':
      return '.small'
    case 'medium':
      return '.medium'
    case 'big':
      return '.big'
    default:
      throw new Error(`unknown size ${size}`)
  }
}

function moveExpr(move) {
  return `{ cellIndex := ${move.cellIndex}, size := ${sizeCtor(move.size)} }`
}

function nodeExpr(node) {
  switch (node.kind) {
    case 'leaf':
      return '.leaf'
    case 'x':
      return `.xChoice ${moveExpr(node.move)} ${node.child}`
    case 'o':
      return `.oBranches [${node.branches
        .map((branch) => `(${moveExpr(branch.move)}, ${branch.child})`)
        .join(', ')}]`
    default:
      throw new Error(`unknown node kind ${node.kind}`)
  }
}

build(createInitialState())

const chunkSize = 200
const chunks = []
for (let start = 0; start < nodes.length; start += chunkSize) {
  chunks.push(nodes.slice(start, start + chunkSize))
}

const chunkDefs = chunks
  .map(
    (chunk, index) => `def strategyChunk${index} : Array StrategyNode := #[
${chunk.map((node) => `  ${nodeExpr(node)}`).join(',\n')}
]`,
  )
  .join('\n\n')

const graphExpr =
  chunks.length === 0
    ? '#[]'
    : chunks.map((_, index) => `strategyChunk${index}`).join(' ++ ')

const contents = `import GobbletProof.Game

namespace GobbletProof

${chunkDefs}

def strategyGraph : Array StrategyNode := ${graphExpr}

end GobbletProof
`

fs.writeFileSync(outFile, contents)
console.log(`wrote ${nodes.length} nodes to ${outFile}`)
