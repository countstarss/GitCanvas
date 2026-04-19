import type { CommitNode, CreateCommitOptions, GitScene } from '../types'
import {
  ensureCleanScene,
  getCommit,
  getCommitFiles,
  isAncestor,
  pushLine,
  readFlagValue,
  requireRepo,
  resolveRef,
} from '../helpers'
import { getHeadCommitId } from '../selectors'
import { applyDiffEntries, diffSnapshots, getCurrentLane } from '../snapshots'

export function handleCommit(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  const allowEmpty = args.includes('--allow-empty')
  const message = readFlagValue(args, '-m') ?? 'checkpoint'
  const stagedEntries = Object.entries(scene.staging)

  if (!stagedEntries.length && !allowEmpty) {
    pushLine(
      scene,
      'error',
      'No staged changes found. Use `git add` first, or pass `--allow-empty`.',
    )
    return
  }

  const parentId = getHeadCommitId(scene)
  const snapshot = parentId ? getCommitFiles(scene, parentId) : {}

  stagedEntries.forEach(([path, status]) => {
    if (status === 'deleted') {
      delete snapshot[path]
      return
    }

    snapshot[path] = (snapshot[path] ?? 0) + 1
  })

  const lane = getCurrentLane(scene)
  const branchName = scene.currentBranch ?? 'detached'
  const commit = createCommit(scene, {
    message,
    parents: parentId ? [parentId] : [],
    snapshot,
    lane,
    branch: branchName,
  })

  if (scene.head.mode === 'branch' && scene.currentBranch) {
    scene.branches[scene.currentBranch].target = commit.id
    scene.head.value = scene.currentBranch
  } else {
    scene.head = {
      mode: 'detached',
      value: commit.id,
    }
  }

  scene.staging = {}
  pushLine(
    scene,
    'output',
    scene.currentBranch
      ? `[${scene.currentBranch} ${commit.shortId}] ${message}`
      : `[detached ${commit.shortId}] ${message}`,
  )
}

export function handleMerge(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!scene.currentBranch) {
    pushLine(scene, 'error', 'Merge requires an attached branch HEAD in this MVP.')
    return
  }

  if (!ensureCleanScene(scene)) {
    return
  }

  const sourceBranch = args[0]
  if (!sourceBranch) {
    pushLine(scene, 'error', 'Usage: git merge <branch>')
    return
  }

  if (!scene.branches[sourceBranch]) {
    pushLine(scene, 'error', `Branch ${sourceBranch} does not exist.`)
    return
  }

  if (sourceBranch === scene.currentBranch) {
    pushLine(scene, 'output', 'Already up to date.')
    return
  }

  const currentId = getHeadCommitId(scene)
  const sourceId = scene.branches[sourceBranch].target

  if (!sourceId) {
    pushLine(scene, 'output', `Branch ${sourceBranch} has no commits to merge.`)
    return
  }

  if (!currentId) {
    scene.branches[scene.currentBranch].target = sourceId
    pushLine(scene, 'output', `Fast-forwarded ${scene.currentBranch} to ${sourceBranch}.`)
    return
  }

  if (isAncestor(scene, sourceId, currentId)) {
    pushLine(scene, 'output', 'Already up to date.')
    return
  }

  if (isAncestor(scene, currentId, sourceId)) {
    scene.branches[scene.currentBranch].target = sourceId
    pushLine(scene, 'output', `Fast-forwarded ${scene.currentBranch} to ${sourceBranch}.`)
    return
  }

  const mergedSnapshot = {
    ...getCommitFiles(scene, currentId),
    ...getCommitFiles(scene, sourceId),
  }

  const commit = createCommit(scene, {
    message: `Merge branch '${sourceBranch}' into ${scene.currentBranch}`,
    parents: [currentId, sourceId],
    snapshot: mergedSnapshot,
    lane: getCurrentLane(scene),
    branch: scene.currentBranch,
  })

  scene.branches[scene.currentBranch].target = commit.id
  pushLine(scene, 'output', `Created merge commit ${commit.shortId}.`)
}

export function handleCherryPick(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!scene.currentBranch) {
    pushLine(scene, 'error', 'Cherry-pick requires an attached branch HEAD in this MVP.')
    return
  }

  if (!ensureCleanScene(scene)) {
    return
  }

  const ref = args[0]
  if (!ref) {
    pushLine(scene, 'error', 'Usage: git cherry-pick <ref>')
    return
  }

  const sourceId = resolveRef(scene, ref)
  const sourceCommit = sourceId ? getCommit(scene, sourceId) : null

  if (!sourceCommit) {
    pushLine(scene, 'error', `Could not resolve ${ref} to a commit.`)
    return
  }

  if (sourceCommit.parents.length > 1) {
    pushLine(scene, 'error', 'Cherry-pick of merge commits is not supported in this MVP.')
    return
  }

  const sourceBase = sourceCommit.parents[0] ? getCommitFiles(scene, sourceCommit.parents[0]) : {}
  const currentSnapshot = getHeadCommitId(scene)
    ? getCommitFiles(scene, getHeadCommitId(scene) ?? '')
    : {}
  const changes = diffSnapshots(sourceBase, sourceCommit.files)

  if (!changes.length) {
    pushLine(scene, 'output', 'Cherry-pick is empty; no changes to apply.')
    return
  }

  const nextSnapshot = applyDiffEntries(currentSnapshot, changes)
  const parentId = getHeadCommitId(scene)
  const commit = createCommit(scene, {
    message: sourceCommit.message,
    parents: parentId ? [parentId] : [],
    snapshot: nextSnapshot,
    lane: getCurrentLane(scene),
    branch: scene.currentBranch,
  })

  scene.branches[scene.currentBranch].target = commit.id
  pushLine(scene, 'output', `Cherry-picked ${sourceCommit.shortId} onto ${scene.currentBranch}.`)
}

export function handleRevert(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!scene.currentBranch) {
    pushLine(scene, 'error', 'Revert requires an attached branch HEAD in this MVP.')
    return
  }

  if (!ensureCleanScene(scene)) {
    return
  }

  const ref = args[0]
  if (!ref) {
    pushLine(scene, 'error', 'Usage: git revert <ref>')
    return
  }

  const targetId = resolveRef(scene, ref)
  const targetCommit = targetId ? getCommit(scene, targetId) : null

  if (!targetCommit) {
    pushLine(scene, 'error', `Could not resolve ${ref} to a commit.`)
    return
  }

  if (targetCommit.parents.length > 1) {
    pushLine(scene, 'error', 'Revert of merge commits is not supported in this MVP.')
    return
  }

  const currentId = getHeadCommitId(scene)
  if (!currentId) {
    pushLine(scene, 'error', 'You need at least one commit checked out before reverting.')
    return
  }

  const inverseChanges = diffSnapshots(
    targetCommit.files,
    targetCommit.parents[0] ? getCommitFiles(scene, targetCommit.parents[0]) : {},
  )
  const currentSnapshot = getCommitFiles(scene, currentId)
  const nextSnapshot = applyDiffEntries(currentSnapshot, inverseChanges)

  if (!diffSnapshots(currentSnapshot, nextSnapshot).length) {
    pushLine(scene, 'output', 'Revert produced no net changes.')
    return
  }

  const commit = createCommit(scene, {
    message: `Revert "${targetCommit.message}"`,
    parents: [currentId],
    snapshot: nextSnapshot,
    lane: getCurrentLane(scene),
    branch: scene.currentBranch,
  })

  scene.branches[scene.currentBranch].target = commit.id
  pushLine(scene, 'output', `Reverted ${targetCommit.shortId}.`)
}

export function handleReset(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!args.length) {
    pushLine(scene, 'error', 'Usage: git reset [--soft|--mixed|--hard] <ref>')
    return
  }

  let mode: '--soft' | '--mixed' | '--hard' = '--mixed'
  let ref = args[0]

  if (args[0] === '--soft' || args[0] === '--mixed' || args[0] === '--hard') {
    mode = args[0]
    ref = args[1]
  }

  if (!ref) {
    pushLine(scene, 'error', 'Usage: git reset [--soft|--mixed|--hard] <ref>')
    return
  }

  const targetId = ref === 'HEAD' ? getHeadCommitId(scene) : resolveRef(scene, ref)
  if (!targetId) {
    pushLine(scene, 'error', `Could not resolve reset target ${ref}.`)
    return
  }

  if (scene.head.mode === 'branch' && scene.currentBranch) {
    scene.branches[scene.currentBranch].target = targetId
    scene.head.value = scene.currentBranch
  } else {
    scene.head = {
      mode: 'detached',
      value: targetId,
    }
  }

  if (mode === '--mixed' || mode === '--hard') {
    scene.staging = {}
  }

  if (mode === '--hard') {
    scene.workingTree = []
  }

  pushLine(
    scene,
    'output',
    `Reset ${scene.currentBranch ?? 'HEAD'} to ${
      getCommit(scene, targetId)?.shortId ?? targetId
    } (${mode.slice(2)}).`,
  )
}

function createCommit(scene: GitScene, options: CreateCommitOptions) {
  const shortId = scene.nextCommitNumber.toString(16).padStart(4, '0')
  scene.nextCommitNumber += 1

  const commit: CommitNode = {
    id: `commit-${shortId}`,
    shortId,
    message: options.message,
    parents: options.parents,
    lane: options.lane,
    branch: options.branch,
    index: scene.commits.length,
    files: options.snapshot,
  }

  scene.commits.push(commit)
  return commit
}
