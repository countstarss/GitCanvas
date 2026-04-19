import type { GitScene } from '../types'
import {
  formatCommitRef,
  getCommit,
  getCommitFiles,
  getRefLabels,
  normalizePath,
  pushLine,
  removeWorkingChange,
  requireRepo,
  resolveRef,
  setWorkingChange,
} from '../helpers'
import { getHeadCommitId, getHeadSnapshot } from '../selectors'
import {
  diffSnapshots,
  getIndexSnapshot,
  getWorkingSnapshot,
  renderDiffEntries,
} from '../snapshots'

export function handleWorkspaceMutation(
  scene: GitScene,
  args: string[],
  mode: 'edit' | 'delete',
) {
  const pathToken = args[0]
  const path = normalizePath(pathToken)

  if (!path) {
    pushLine(
      scene,
      'error',
      mode === 'edit'
        ? 'Missing file path. Example: touch README.md'
        : 'Missing file path. Example: rm README.md',
    )
    return
  }

  const trackedFiles = getHeadSnapshot(scene)
  const isTracked = path in trackedFiles
  delete scene.staging[path]

  if (mode === 'delete') {
    if (isTracked) {
      setWorkingChange(scene, path, 'deleted')
      pushLine(scene, 'output', `Marked ${path} as deleted in the working tree.`)
      return
    }

    removeWorkingChange(scene, path)
    pushLine(scene, 'output', `Removed untracked file ${path} from the sandbox.`)
    return
  }

  const status = isTracked ? 'modified' : 'untracked'
  setWorkingChange(scene, path, status)
  pushLine(
    scene,
    'output',
    isTracked
      ? `Edited tracked file ${path}; the change is now unstaged again.`
      : `Created untracked file ${path}.`,
  )
}

export function handleInit(scene: GitScene, args: string[]) {
  if (scene.initialized) {
    pushLine(scene, 'output', 'Reinitialized existing GitCanvas repository.')
    return
  }

  const branchFlagIndex = args.indexOf('-b')
  const explicitBranch =
    branchFlagIndex >= 0 ? normalizePath(args[branchFlagIndex + 1]) : normalizePath(args[0])
  const branchName = explicitBranch || 'main'

  scene.initialized = true
  scene.currentBranch = branchName
  scene.head = {
    mode: 'branch',
    value: branchName,
  }
  scene.branches[branchName] = {
    name: branchName,
    target: null,
    lane: 0,
  }
  scene.nextLane = 1

  pushLine(
    scene,
    'output',
    `Initialized empty GitCanvas repository with default branch ${branchName}.`,
  )
  pushLine(
    scene,
    'hint',
    'Try `touch README.md`, then `git add README.md`, then `git commit -m "bootstrap"`.',
  )
}

export function handleStatus(scene: GitScene) {
  if (!requireRepo(scene)) {
    return
  }

  if (scene.currentBranch) {
    pushLine(scene, 'output', `On branch ${scene.currentBranch}`)
  } else if (scene.head.mode === 'detached') {
    pushLine(
      scene,
      'output',
      `HEAD detached at ${getCommit(scene, scene.head.value ?? '')?.shortId ?? 'unknown'}`,
    )
  }

  const stagedEntries = Object.entries(scene.staging)
  const unstaged = scene.workingTree.filter((change) => change.status !== 'untracked')
  const untracked = scene.workingTree.filter((change) => change.status === 'untracked')

  if (!stagedEntries.length && !scene.workingTree.length) {
    pushLine(scene, 'output', 'nothing to commit, working tree clean')
    return
  }

  if (stagedEntries.length) {
    pushLine(scene, 'output', 'Changes to be committed:')
    stagedEntries.forEach(([path, status]) => {
      pushLine(scene, 'output', `  ${status.padEnd(8, ' ')} ${path}`)
    })
  }

  if (unstaged.length) {
    pushLine(scene, 'output', 'Changes not staged for commit:')
    unstaged.forEach((change) => {
      pushLine(scene, 'output', `  ${change.status.padEnd(8, ' ')} ${change.path}`)
    })
  }

  if (untracked.length) {
    pushLine(scene, 'output', 'Untracked files:')
    untracked.forEach((change) => {
      pushLine(scene, 'output', `  ${change.path}`)
    })
  }
}

export function handleAdd(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!args.length) {
    pushLine(scene, 'error', 'Nothing specified, nothing added.')
    return
  }

  const matchedPaths = new Set<string>()

  args.forEach((pathToken) => {
    getMatchingWorkingPaths(scene, pathToken).forEach((path) => matchedPaths.add(path))
  })

  if (!matchedPaths.size) {
    pushLine(scene, 'error', 'No matching working tree changes found for staging.')
    return
  }

  matchedPaths.forEach((path) => {
    const change = scene.workingTree.find((entry) => entry.path === path)
    if (!change) {
      return
    }

    scene.staging[path] =
      change.status === 'untracked'
        ? 'added'
        : change.status === 'deleted'
          ? 'deleted'
          : 'modified'
    removeWorkingChange(scene, path)
  })

  pushLine(scene, 'output', `Staged ${matchedPaths.size} path(s).`)
}

export function handleRestore(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!args.length) {
    pushLine(scene, 'error', 'Usage: git restore [--staged] <path>')
    return
  }

  const staged = args.includes('--staged')
  const paths = args.filter((token) => token !== '--staged')

  if (!paths.length) {
    pushLine(scene, 'error', 'Usage: git restore [--staged] <path>')
    return
  }

  const matchedPaths = new Set<string>()

  if (staged) {
    paths.forEach((pathToken) => {
      getMatchingStagedPaths(scene, pathToken).forEach((path) => matchedPaths.add(path))
    })

    if (!matchedPaths.size) {
      pushLine(scene, 'error', 'No staged changes matched that restore request.')
      return
    }

    matchedPaths.forEach((path) => {
      const status = scene.staging[path]
      if (!status) {
        return
      }

      delete scene.staging[path]
      setWorkingChange(
        scene,
        path,
        status === 'added' ? 'untracked' : status === 'deleted' ? 'deleted' : 'modified',
      )
    })

    pushLine(scene, 'output', `Moved ${matchedPaths.size} staged path(s) back to the working tree.`)
    return
  }

  paths.forEach((pathToken) => {
    getMatchingWorkingPaths(scene, pathToken).forEach((path) => matchedPaths.add(path))
  })

  if (!matchedPaths.size) {
    pushLine(scene, 'error', 'No working tree changes matched that restore request.')
    return
  }

  matchedPaths.forEach((path) => removeWorkingChange(scene, path))
  pushLine(scene, 'output', `Discarded ${matchedPaths.size} working tree change(s).`)
}

export function handleDiff(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  const staged = args.includes('--staged') || args.includes('--cached')
  const pathFilters = args.filter((token) => token !== '--staged' && token !== '--cached')
  const baseSnapshot = staged ? getHeadSnapshot(scene) : getIndexSnapshot(scene)
  const compareSnapshot = staged
    ? getIndexSnapshot(scene)
    : getWorkingSnapshot(scene, {
        includeUntracked: false,
      })
  const entries = diffSnapshots(baseSnapshot, compareSnapshot, pathFilters)

  if (!entries.length) {
    pushLine(
      scene,
      'output',
      staged
        ? 'No staged diff to show.'
        : 'No unstaged diff to show. Untracked files are reported by `git status`.',
    )
    return
  }

  renderDiffEntries(entries).forEach((line) => pushLine(scene, 'output', line))
}

export function handleShow(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  const targetId =
    !args.length || args[0] === 'HEAD' ? getHeadCommitId(scene) : resolveRef(scene, args[0])

  if (!targetId) {
    pushLine(scene, 'error', `Could not resolve ${args[0] ?? 'HEAD'} to a commit.`)
    return
  }

  const commit = getCommit(scene, targetId)
  if (!commit) {
    pushLine(scene, 'error', `Commit ${targetId} was not found.`)
    return
  }

  const baseSnapshot = commit.parents[0] ? getCommitFiles(scene, commit.parents[0]) : {}
  const refs = getRefLabels(scene, commit.id)
  const diffLines = renderDiffEntries(diffSnapshots(baseSnapshot, commit.files))

  pushLine(scene, 'output', `commit ${commit.shortId}`)
  pushLine(scene, 'output', `branch ${commit.branch}`)
  pushLine(
    scene,
    'output',
    `parents ${
      commit.parents.length
        ? commit.parents.map((parent) => formatCommitRef(parent)).join(' ')
        : '(root)'
    }`,
  )
  if (refs.length) {
    pushLine(scene, 'output', `refs ${refs.join(', ')}`)
  }
  pushLine(scene, 'output', '')
  pushLine(scene, 'output', `    ${commit.message}`)

  if (diffLines.length) {
    pushLine(scene, 'output', '')
    diffLines.forEach((line) => pushLine(scene, 'output', line))
  }
}

export function handleGitRm(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!args.length) {
    pushLine(scene, 'error', 'Usage: git rm <path>')
    return
  }

  const headSnapshot = getHeadSnapshot(scene)
  const matchedPaths = new Set<string>()

  args.forEach((pathToken) => {
    const normalized = normalizePath(pathToken)
    if (!normalized) {
      return
    }

    Object.keys(headSnapshot)
      .filter((path) => path === normalized || path.startsWith(`${normalized}/`))
      .forEach((path) => matchedPaths.add(path))

    scene.workingTree
      .filter((entry) => entry.path === normalized || entry.path.startsWith(`${normalized}/`))
      .forEach((entry) => matchedPaths.add(entry.path))

    Object.keys(scene.staging)
      .filter((path) => path === normalized || path.startsWith(`${normalized}/`))
      .forEach((path) => matchedPaths.add(path))
  })

  if (!matchedPaths.size) {
    pushLine(scene, 'error', 'No matching path found for git rm.')
    return
  }

  matchedPaths.forEach((path) => {
    const isTracked = path in headSnapshot
    const stagedStatus = scene.staging[path]
    removeWorkingChange(scene, path)

    if (stagedStatus === 'added' && !isTracked) {
      delete scene.staging[path]
      return
    }

    if (isTracked || stagedStatus) {
      scene.staging[path] = 'deleted'
      return
    }

    delete scene.staging[path]
  })

  pushLine(
    scene,
    'output',
    `Removed ${matchedPaths.size} path(s) and staged deletions where applicable.`,
  )
}

export function handleClean(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  const dryRun = args.includes('-n') || args.includes('--dry-run')
  const force = args.includes('-f') || args.includes('-fd') || args.includes('-df')
  const untracked = scene.workingTree.filter((change) => change.status === 'untracked')

  if (!untracked.length) {
    pushLine(scene, 'output', 'No untracked files to clean.')
    return
  }

  if (!dryRun && !force) {
    pushLine(
      scene,
      'error',
      'Refusing to clean without -f. Use `git clean -n` to preview or `git clean -fd` to remove.',
    )
    return
  }

  if (dryRun) {
    untracked.forEach((change) => pushLine(scene, 'output', `Would remove ${change.path}`))
    return
  }

  scene.workingTree = scene.workingTree.filter((change) => change.status !== 'untracked')
  pushLine(scene, 'output', `Removed ${untracked.length} untracked path(s).`)
}

function getMatchingWorkingPaths(scene: GitScene, pathToken: string) {
  const normalized = normalizePath(pathToken)

  if (!normalized || normalized === '.' || normalized === '-A') {
    return scene.workingTree.map((entry) => entry.path)
  }

  return scene.workingTree
    .filter((entry) => entry.path === normalized || entry.path.startsWith(`${normalized}/`))
    .map((entry) => entry.path)
}

function getMatchingStagedPaths(scene: GitScene, pathToken: string) {
  const normalized = normalizePath(pathToken)
  const stagedPaths = Object.keys(scene.staging)

  if (!normalized || normalized === '.' || normalized === '-A') {
    return stagedPaths
  }

  return stagedPaths.filter((path) => path === normalized || path.startsWith(`${normalized}/`))
}
