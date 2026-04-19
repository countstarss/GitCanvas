import type { GitScene } from '../types'
import {
  ensureCleanScene,
  formatStashRef,
  getCommit,
  pushLine,
  readFlagValue,
  requireRepo,
  resolveStashIndex,
} from '../helpers'
import { getHeadCommitId } from '../selectors'

export function handleStash(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  const [subcommand, ...rest] = args
  const effectiveSubcommand =
    !subcommand || subcommand.startsWith('-')
      ? 'push'
      : subcommand === 'save'
        ? 'push'
        : subcommand

  switch (effectiveSubcommand) {
    case 'push':
      stashPush(scene, subcommand?.startsWith('-') ? args : rest)
      return
    case 'list':
      stashList(scene)
      return
    case 'apply':
      stashApply(scene, rest, false)
      return
    case 'pop':
      stashApply(scene, rest, true)
      return
    case 'drop':
      stashDrop(scene, rest)
      return
    case 'clear':
      scene.stashes = []
      pushLine(scene, 'output', 'Cleared stash stack.')
      return
    default:
      pushLine(
        scene,
        'error',
        'Usage: git stash [push [-u] [-m "msg"] | list | apply | pop | drop | clear]',
      )
  }
}

function stashPush(scene: GitScene, args: string[]) {
  const includeUntracked = args.includes('-u') || args.includes('--include-untracked')
  const message = readFlagValue(args, '-m')
  const stashedWorkingTree = scene.workingTree.filter(
    (change) => includeUntracked || change.status !== 'untracked',
  )

  if (!Object.keys(scene.staging).length && !stashedWorkingTree.length) {
    pushLine(scene, 'output', 'No local changes to save.')
    return
  }

  const baseCommitId = getHeadCommitId(scene)
  const baseCommit = baseCommitId ? getCommit(scene, baseCommitId) : null
  const fallbackMessage = scene.currentBranch
    ? `WIP on ${scene.currentBranch}: ${baseCommit?.shortId ?? 'root'} ${baseCommit?.message ?? '(initial state)'}`
    : `WIP on detached HEAD: ${baseCommit?.shortId ?? 'root'} ${baseCommit?.message ?? '(initial state)'}`

  scene.stashes.unshift({
    id: `stash-${scene.nextStashNumber}`,
    message: message ?? fallbackMessage,
    branch: scene.currentBranch,
    baseCommitId,
    staging: structuredClone(scene.staging),
    workingTree: structuredClone(stashedWorkingTree),
  })
  scene.nextStashNumber += 1
  scene.staging = {}
  scene.workingTree = scene.workingTree.filter(
    (change) => !stashedWorkingTree.some((entry) => entry.path === change.path),
  )

  pushLine(scene, 'output', `Saved ${formatStashRef(0)}: ${scene.stashes[0].message}`)
  if (!includeUntracked && scene.workingTree.some((change) => change.status === 'untracked')) {
    pushLine(
      scene,
      'hint',
      'Untracked files were left in the working tree. Use `git stash -u` to include them.',
    )
  }
}

function stashList(scene: GitScene) {
  if (!scene.stashes.length) {
    pushLine(scene, 'output', 'No stash entries.')
    return
  }

  scene.stashes.forEach((stash, index) => {
    pushLine(scene, 'output', `${formatStashRef(index)}: ${stash.message}`)
  })
}

function stashApply(scene: GitScene, args: string[], dropAfterApply: boolean) {
  if (!ensureCleanScene(scene)) {
    return
  }

  const stashIndex = resolveStashIndex(scene, args[0])
  if (stashIndex === null) {
    pushLine(scene, 'error', `Could not resolve ${args[0] ?? 'stash@{0}'} to a stash entry.`)
    return
  }

  const stash = scene.stashes[stashIndex]
  scene.staging = structuredClone(stash.staging)
  scene.workingTree = structuredClone(stash.workingTree)

  if (dropAfterApply) {
    scene.stashes.splice(stashIndex, 1)
    pushLine(scene, 'output', `Applied and dropped ${formatStashRef(stashIndex)}.`)
    return
  }

  pushLine(scene, 'output', `Applied ${formatStashRef(stashIndex)}.`)
}

function stashDrop(scene: GitScene, args: string[]) {
  const stashIndex = resolveStashIndex(scene, args[0])
  if (stashIndex === null) {
    pushLine(scene, 'error', `Could not resolve ${args[0] ?? 'stash@{0}'} to a stash entry.`)
    return
  }

  scene.stashes.splice(stashIndex, 1)
  pushLine(scene, 'output', `Dropped ${formatStashRef(stashIndex)}.`)
}
