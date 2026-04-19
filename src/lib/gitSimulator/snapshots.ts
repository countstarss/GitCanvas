import type { FileDiffEntry, GitScene } from './types'
import { matchesPathFilters } from './helpers'
import { getHeadSnapshot } from './selectors'

export function getIndexSnapshot(scene: GitScene) {
  const snapshot = getHeadSnapshot(scene)
  Object.entries(scene.staging).forEach(([path, status]) => {
    if (status === 'deleted') {
      delete snapshot[path]
      return
    }

    snapshot[path] = (snapshot[path] ?? 0) + 1
  })
  return snapshot
}

export function getWorkingSnapshot(
  scene: GitScene,
  options: {
    includeUntracked: boolean
  },
) {
  const snapshot = getIndexSnapshot(scene)
  scene.workingTree.forEach((change) => {
    if (change.status === 'untracked' && !options.includeUntracked) {
      return
    }

    if (change.status === 'deleted') {
      delete snapshot[change.path]
      return
    }

    snapshot[change.path] = (snapshot[change.path] ?? 0) + 1
  })
  return snapshot
}

export function getCurrentLane(scene: GitScene) {
  if (scene.currentBranch && scene.branches[scene.currentBranch]) {
    return scene.branches[scene.currentBranch].lane
  }

  const headId = scene.head.mode === 'branch'
    ? scene.head.value
      ? scene.branches[scene.head.value]?.target ?? ''
      : ''
    : scene.head.value ?? ''
  const headCommit = scene.commits.find(
    (commit) => commit.id === headId || commit.shortId === headId,
  )
  return headCommit?.lane ?? 0
}

export function diffSnapshots(
  before: Record<string, number>,
  after: Record<string, number>,
  pathFilters: string[] = [],
): FileDiffEntry[] {
  const paths = Array.from(
    new Set([...Object.keys(before), ...Object.keys(after)]),
  ).sort((left, right) => left.localeCompare(right))

  return paths
    .filter((path) => matchesPathFilters(path, pathFilters))
    .flatMap<FileDiffEntry>((path) => {
      const beforeVersion = before[path] ?? null
      const afterVersion = after[path] ?? null

      if (beforeVersion === afterVersion) {
        return []
      }

      if (beforeVersion === null) {
        return [{ path, status: 'added', beforeVersion, afterVersion }]
      }

      if (afterVersion === null) {
        return [{ path, status: 'deleted', beforeVersion, afterVersion }]
      }

      return [{ path, status: 'modified', beforeVersion, afterVersion }]
    })
}

export function applyDiffEntries(
  snapshot: Record<string, number>,
  entries: FileDiffEntry[],
) {
  const nextSnapshot = { ...snapshot }

  entries.forEach((entry) => {
    if (entry.afterVersion === null) {
      delete nextSnapshot[entry.path]
      return
    }

    nextSnapshot[entry.path] = entry.afterVersion
  })

  return nextSnapshot
}

export function renderDiffEntries(entries: FileDiffEntry[]) {
  const lines: string[] = []

  entries.forEach((entry, index) => {
    if (index > 0) {
      lines.push('')
    }

    lines.push(`diff --git a/${entry.path} b/${entry.path}`)

    if (entry.status === 'added') {
      lines.push('--- /dev/null')
      lines.push(`+++ b/${entry.path}`)
      lines.push('@@ simulated @@')
      lines.push(`+ created version ${entry.afterVersion ?? 1}`)
      return
    }

    if (entry.status === 'deleted') {
      lines.push(`--- a/${entry.path}`)
      lines.push('+++ /dev/null')
      lines.push('@@ simulated @@')
      lines.push(`- deleted version ${entry.beforeVersion ?? 1}`)
      return
    }

    lines.push(`--- a/${entry.path}`)
    lines.push(`+++ b/${entry.path}`)
    lines.push('@@ simulated @@')
    lines.push(`- version ${entry.beforeVersion ?? 0}`)
    lines.push(`+ version ${entry.afterVersion ?? 0}`)
  })

  return lines
}
