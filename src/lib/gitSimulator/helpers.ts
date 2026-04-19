import type {
  GitScene,
  CommitNode,
  TerminalLineKind,
  WorkingChangeStatus,
} from './types'

export function getCommit(scene: GitScene, commitId: string) {
  return scene.commits.find((commit) => commit.id === commitId || commit.shortId === commitId)
}

export function getCommitFiles(scene: GitScene, commitId: string) {
  const commit = getCommit(scene, commitId)
  return commit ? { ...commit.files } : {}
}

export function getRefLabels(scene: GitScene, commitId: string) {
  const branchLabels = Object.values(scene.branches)
    .filter((branch) => branch.target === commitId)
    .map((branch) =>
      scene.currentBranch === branch.name && scene.head.mode === 'branch'
        ? `HEAD -> ${branch.name}`
        : branch.name,
    )
  const tagLabels = Object.entries(scene.tags)
    .filter(([, taggedCommitId]) => taggedCommitId === commitId)
    .map(([name]) => `tag:${name}`)

  if (scene.head.mode === 'detached' && scene.head.value === commitId) {
    branchLabels.unshift('HEAD')
  }

  return [...branchLabels, ...tagLabels]
}

export function setWorkingChange(
  scene: GitScene,
  path: string,
  status: WorkingChangeStatus,
) {
  const existing = scene.workingTree.find((entry) => entry.path === path)

  if (existing) {
    existing.status = status
    return
  }

  scene.workingTree.push({
    path,
    status,
  })
}

export function removeWorkingChange(scene: GitScene, path: string) {
  scene.workingTree = scene.workingTree.filter((entry) => entry.path !== path)
}

export function readFlagValue(args: string[], flag: string) {
  const index = args.indexOf(flag)
  if (index === -1) {
    return null
  }

  return args[index + 1] ?? null
}

export function matchesPathFilters(path: string, filters: string[]) {
  if (!filters.length) {
    return true
  }

  return filters.some((filter) => {
    const normalized = normalizePath(filter)
    return normalized && (path === normalized || path.startsWith(`${normalized}/`))
  })
}

export function formatStashRef(index: number) {
  return `stash@{${index}}`
}

export function formatCommitRef(commitId: string | null) {
  return commitId ? commitId.replace('commit-', '') : 'none'
}

export function pushLine(scene: GitScene, kind: TerminalLineKind, text: string) {
  scene.terminal.push({
    id: `line-${scene.nextLineNumber}`,
    kind,
    text,
  })
  scene.nextLineNumber += 1
}

export function tokenize(input: string) {
  const matches = input.match(/"[^"]*"|'[^']*'|\S+/g) ?? []
  return matches.map((token) => token.replace(/^['"]|['"]$/g, ''))
}

export function normalizePath(value?: string | null) {
  if (!value) {
    return ''
  }

  return value.trim().replace(/^\.\//, '')
}

export function resolveRef(scene: GitScene, ref: string) {
  const normalized = normalizePath(ref)

  if (!normalized) {
    return null
  }

  if (scene.branches[normalized]) {
    return scene.branches[normalized].target
  }

  if (scene.tags[normalized]) {
    return scene.tags[normalized]
  }

  const directMatch = scene.commits.find(
    (commit) => commit.id === normalized || commit.shortId === normalized,
  )

  return directMatch?.id ?? null
}

export function resolveStashIndex(scene: GitScene, ref?: string | null) {
  if (!scene.stashes.length) {
    return null
  }

  if (!ref) {
    return 0
  }

  const match = ref.match(/^stash@\{(\d+)\}$/)
  if (!match) {
    return null
  }

  const index = Number(match[1])
  return Number.isInteger(index) && index >= 0 && index < scene.stashes.length
    ? index
    : null
}

export function collectReachableCommits(scene: GitScene, startId: string) {
  const stack = [startId]
  const visited = new Set<string>()
  const commits: CommitNode[] = []

  while (stack.length) {
    const currentId = stack.pop()
    if (!currentId || visited.has(currentId)) {
      continue
    }

    visited.add(currentId)
    const commit = getCommit(scene, currentId)
    if (!commit) {
      continue
    }

    commits.push(commit)
    commit.parents.forEach((parent) => stack.push(parent))
  }

  return commits.sort((left, right) => right.index - left.index)
}

export function isAncestor(scene: GitScene, ancestorId: string, descendantId: string) {
  const stack = [descendantId]
  const visited = new Set<string>()

  while (stack.length) {
    const currentId = stack.pop()
    if (!currentId || visited.has(currentId)) {
      continue
    }

    if (currentId === ancestorId) {
      return true
    }

    visited.add(currentId)
    const commit = getCommit(scene, currentId)
    commit?.parents.forEach((parent) => stack.push(parent))
  }

  return false
}

export function requireRepo(scene: GitScene) {
  if (scene.initialized) {
    return true
  }

  pushLine(scene, 'error', 'Not a GitCanvas repository yet. Run `git init` first.')
  return false
}

export function ensureCleanScene(scene: GitScene) {
  if (!scene.workingTree.length && !Object.keys(scene.staging).length) {
    return true
  }

  pushLine(
    scene,
    'error',
    'Working tree is dirty. Commit, restore, or reset changes before switching branches in this MVP.',
  )
  return false
}
