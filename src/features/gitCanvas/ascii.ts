import {
  getHeadCommitId,
  getHeadLabel,
  getHeadSnapshot,
  type GitScene,
  type StagedChangeStatus,
  type WorkingChange,
} from '../../lib/gitSimulator'

const ASCII_PANEL_WIDTH = 98

export const DEMO_COMMANDS = [
  'git init',
  'touch README.md',
  'git add README.md',
  'git commit -m "bootstrap"',
  'git branch feature/ascii',
  'git switch feature/ascii',
  'edit README.md',
  'touch docs/flow.txt',
  'git add .',
  'git commit -m "ascii branch work"',
  'git switch main',
  'git merge feature/ascii',
  'git tag v0.1.0',
]

export const QUICK_COMMANDS = [
  'git init',
  'touch README.md',
  'git status',
  'git add .',
  'git diff --staged',
  'git commit -m "checkpoint"',
  'git stash',
  'git stash pop',
  'git branch feature',
  'git switch feature',
]

export const ASCII_LOGO = [
  '  ____ _ _    ____',
  ' / ___(_) |_ / ___|__ _ _ ____   ____ _ ___',
  "| |  _| | __| |   / _` | '_ \\ \\ / / _` / __|",
  '| |_| | | |_| |__| (_| | | | \\ V / (_| \\__ \\',
  ' \\____|_|\\__|\\____\\__,_|_| |_|\\_/ \\__,_|___/',
].join('\n')

export interface RepoStat {
  label: string
  value: string
}

export function buildRepoStats(scene: GitScene): RepoStat[] {
  return [
    { label: 'HEAD', value: getHeadLabel(scene) },
    { label: 'COMMITS', value: String(scene.commits.length).padStart(2, '0') },
    {
      label: 'DIRTY',
      value: String(scene.workingTree.length + Object.keys(scene.staging).length).padStart(2, '0'),
    },
    { label: 'BRANCHES', value: String(Object.keys(scene.branches).length).padStart(2, '0') },
  ]
}

export function buildAsciiCanvas(scene: GitScene) {
  const headCommitId = getHeadCommitId(scene)
  const snapshot = [
    `head         : ${getHeadLabel(scene)}`,
    `current mode : ${scene.head.mode}`,
    `current ref  : ${scene.currentBranch ?? 'none'}`,
    `tracked files: ${Object.keys(getHeadSnapshot(scene)).length}`,
    `stash entries: ${scene.stashes.length}`,
    `command log  : ${scene.commandHistory.length}`,
  ]

  return [
    ...createBox('repo snapshot', snapshot, ASCII_PANEL_WIDTH),
    '',
    ...createBox('ascii topology', buildTopologyLines(scene, headCommitId), ASCII_PANEL_WIDTH, false),
    '',
    ...createBox('working set', buildWorkingSetLines(scene), ASCII_PANEL_WIDTH),
    '',
    ...createBox('references', buildReferenceLines(scene), ASCII_PANEL_WIDTH),
    '',
    ...createBox('stash stack', buildStashLines(scene), ASCII_PANEL_WIDTH),
  ].join('\n')
}

export function buildOperatorNotes(scene: GitScene) {
  return [
    '$ bootstrap',
    '  git init',
    '  touch README.md',
    '  git add README.md',
    '  git commit -m "bootstrap"',
    '',
    '$ useful verbs',
    '  touch/edit/rm <path>',
    '  git diff [--staged]',
    '  git show [ref]',
    '  git stash / stash pop',
    '  git rm <path>',
    '  git clean -n / -fd',
    '  git cherry-pick <ref>',
    '  git revert <ref>',
    '  git branch <name>',
    '  git switch <name>',
    '  git merge <name>',
    '  git tag <name>',
    '',
    '$ live state',
    `  head    : ${getHeadLabel(scene)}`,
    `  mode    : ${scene.initialized ? 'repository online' : 'idle / uninitialized'}`,
    `  stash   : ${scene.stashes.length} entries`,
    `  history : ${scene.commandHistory.length} commands`,
    '',
    '$ controls',
    '  ArrowUp / ArrowDown -> command history',
    '  Demo                 -> load branching sample',
    '  Theme                -> reveal palette editor',
  ].join('\n')
}

function buildTopologyLines(scene: GitScene, headCommitId: string | null) {
  if (!scene.commits.length) {
    return [
      '(empty history)',
      'run `git init`, then `touch README.md`, `git add README.md`, `git commit -m "bootstrap"`.',
    ]
  }

  const commits = [...scene.commits].sort((left, right) => right.index - left.index)
  const laneCount = Math.max(1, ...commits.map((commit) => commit.lane + 1))
  const laneSpacing = 12
  const positioned = commits.map((commit, order) => ({
    commit,
    row: 2 + order * 4,
    col: 4 + commit.lane * laneSpacing,
  }))
  const graphRows = positioned[positioned.length - 1].row + 3
  const graphCols = Math.max(88, 36 + laneCount * laneSpacing + 52)
  const grid = Array.from({ length: graphRows }, () =>
    Array.from({ length: graphCols }, () => ' '),
  )
  const positions = new Map(positioned.map((entry) => [entry.commit.id, entry]))

  for (let lane = 0; lane < laneCount; lane += 1) {
    writeText(grid, 0, Math.max(0, 2 + lane * laneSpacing), `lane${String(lane).padStart(2, '0')}`)
  }

  positioned.forEach((entry) => {
    entry.commit.parents.forEach((parentId) => {
      const parent = positions.get(parentId)
      if (parent) {
        drawEdge(grid, entry.row, entry.col, parent.row, parent.col)
      }
    })
  })

  positioned.forEach((entry) => {
    const refs = getDecorations(scene, entry.commit.id)
    const marker = headCommitId === entry.commit.id ? '@' : '*'
    const details = `${entry.commit.shortId} ${truncate(entry.commit.message, 32)}`
    const refLabel = refs.length ? ` [${refs.join(' | ')}]` : ''
    const fileCount = Object.keys(entry.commit.files).length

    putChar(grid, entry.row, entry.col, marker)
    writeText(grid, entry.row, entry.col + 4, `${details}${refLabel}`)
    writeText(
      grid,
      entry.row + 1,
      entry.col + 4,
      `lane:${String(entry.commit.lane).padStart(2, '0')} parents:${entry.commit.parents.length} files:${fileCount}`,
    )
  })

  return trimGrid(grid)
}

function buildWorkingSetLines(scene: GitScene) {
  const lines = ['staging']
  const stagedEntries = Object.entries(scene.staging)

  if (!stagedEntries.length) {
    lines.push('  [clean]')
  } else {
    stagedEntries.forEach(([path, status]) => {
      lines.push(`  ${getStatusGlyph(status)} ${path}`)
    })
  }

  lines.push('')
  lines.push('working tree')

  if (!scene.workingTree.length) {
    lines.push('  [clean]')
  } else {
    scene.workingTree.forEach((change) => {
      lines.push(`  ${getStatusGlyph(change.status)} ${change.path}`)
    })
  }

  return lines
}

function buildReferenceLines(scene: GitScene) {
  const lines: string[] = []
  const branches = Object.values(scene.branches).sort((left, right) => left.lane - right.lane)

  if (!branches.length && !Object.keys(scene.tags).length) {
    return ['no refs yet']
  }

  if (branches.length) {
    lines.push('branches')
    branches.forEach((branch) => {
      const label =
        scene.currentBranch === branch.name && scene.head.mode === 'branch'
          ? `${branch.name} (HEAD)`
          : branch.name
      lines.push(`  ${label.padEnd(18, ' ')} -> ${formatCommitRef(branch.target)}`)
    })
  }

  if (Object.keys(scene.tags).length) {
    lines.push('')
    lines.push('tags')
    Object.entries(scene.tags)
      .sort(([left], [right]) => left.localeCompare(right))
      .forEach(([name, commitId]) => {
        lines.push(`  ${name.padEnd(18, ' ')} -> ${formatCommitRef(commitId)}`)
      })
  }

  return lines
}

function buildStashLines(scene: GitScene) {
  if (!scene.stashes.length) {
    return ['stash stack empty']
  }

  return scene.stashes.flatMap((stash, index) => [
    `${formatStashRef(index)} ${truncate(stash.message, 64)}`,
    `  base:${formatCommitRef(stash.baseCommitId)} branch:${stash.branch ?? 'detached'} staged:${Object.keys(stash.staging).length} work:${stash.workingTree.length}`,
  ])
}

function createBox(title: string, lines: string[], minimumWidth = 76, wrap = true) {
  const content = wrap ? lines.flatMap((line) => wrapLine(line, Math.max(20, minimumWidth - 4))) : lines
  const contentWidth = Math.max(
    minimumWidth - 4,
    title.length + 2,
    ...content.map((line) => line.length),
  )
  const label = ` ${title.toUpperCase()} `
  const border = `+${label}${'-'.repeat(Math.max(0, contentWidth - label.length + 2))}+`

  return [
    border,
    ...content.map((line) => `| ${line.padEnd(contentWidth, ' ')} |`),
    `+${'-'.repeat(contentWidth + 2)}+`,
  ]
}

function wrapLine(line: string, width: number) {
  if (line.length <= width || !line.trim()) {
    return [line]
  }

  const chunks: string[] = []
  let remainder = line

  while (remainder.length > width) {
    let breakIndex = remainder.lastIndexOf(' ', width)
    if (breakIndex < Math.floor(width * 0.45)) {
      breakIndex = width
    }

    chunks.push(remainder.slice(0, breakIndex).trimEnd())
    remainder = remainder.slice(breakIndex).trimStart()
  }

  if (remainder) {
    chunks.push(remainder)
  }

  return chunks
}

function trimGrid(grid: string[][]) {
  const lines = grid.map((row) => row.join('').replace(/\s+$/, ''))

  while (lines.length && !lines[0]) {
    lines.shift()
  }

  while (lines.length && !lines[lines.length - 1]) {
    lines.pop()
  }

  return lines.map((line) => line || ' ')
}

function drawEdge(grid: string[][], startRow: number, startCol: number, endRow: number, endCol: number) {
  if (endRow <= startRow) {
    return
  }

  if (startCol === endCol) {
    for (let row = startRow + 1; row < endRow; row += 1) {
      putChar(grid, row, startCol, '|')
    }
    return
  }

  const midRow = Math.min(endRow - 1, startRow + 2)

  for (let row = startRow + 1; row < midRow; row += 1) {
    putChar(grid, row, startCol, '|')
  }

  putChar(grid, midRow, startCol, '+')

  const left = Math.min(startCol, endCol)
  const right = Math.max(startCol, endCol)
  for (let col = left + 1; col < right; col += 1) {
    putChar(grid, midRow, col, '-')
  }

  putChar(grid, midRow, endCol, '+')

  for (let row = midRow + 1; row < endRow; row += 1) {
    putChar(grid, row, endCol, '|')
  }
}

function putChar(grid: string[][], row: number, col: number, value: string) {
  const current = grid[row]?.[col]
  if (!current || !value) {
    return
  }

  if (current === ' ' || current === value) {
    grid[row][col] = value
    return
  }

  if (isLineChar(current) && isLineChar(value)) {
    grid[row][col] = '+'
    return
  }

  grid[row][col] = value
}

function writeText(grid: string[][], row: number, col: number, text: string) {
  if (!grid[row]) {
    return
  }

  for (let index = 0; index < text.length; index += 1) {
    const targetCol = col + index
    if (targetCol >= 0 && targetCol < grid[row].length) {
      grid[row][targetCol] = text[index]
    }
  }
}

function getDecorations(scene: GitScene, commitId: string) {
  const refs = Object.values(scene.branches)
    .filter((branch) => branch.target === commitId)
    .map((branch) =>
      scene.currentBranch === branch.name && scene.head.mode === 'branch'
        ? `HEAD->${branch.name}`
        : branch.name,
    )

  if (scene.head.mode === 'detached' && scene.head.value === commitId) {
    refs.unshift('HEAD')
  }

  const tags = Object.entries(scene.tags)
    .filter(([, taggedCommitId]) => taggedCommitId === commitId)
    .map(([name]) => `tag:${name}`)

  return [...refs, ...tags]
}

function getStatusGlyph(status: WorkingChange['status'] | StagedChangeStatus) {
  switch (status) {
    case 'added':
      return 'A'
    case 'modified':
      return 'M'
    case 'deleted':
      return 'D'
    case 'untracked':
      return '?'
    default:
      return '*'
  }
}

function formatCommitRef(commitId: string | null) {
  return commitId ? commitId.replace('commit-', '') : 'none'
}

function formatStashRef(index: number) {
  return `stash@{${index}}`
}

function isLineChar(value: string) {
  return value === '|' || value === '-' || value === '+'
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value
  }

  return `${value.slice(0, Math.max(0, maxLength - 3))}...`
}
