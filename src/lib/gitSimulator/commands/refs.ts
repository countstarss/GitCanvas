import type { GitScene } from '../types'
import {
  collectReachableCommits,
  ensureCleanScene,
  getCommit,
  pushLine,
  requireRepo,
  resolveRef,
} from '../helpers'
import { getHeadCommitId } from '../selectors'

export function handleBranch(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!args.length) {
    const branchNames = Object.keys(scene.branches)
    if (!branchNames.length) {
      pushLine(scene, 'output', 'No branches yet.')
      return
    }

    branchNames.forEach((branchName) => {
      pushLine(scene, 'output', `${scene.currentBranch === branchName ? '*' : ' '} ${branchName}`)
    })
    return
  }

  if (args[0] === '-d') {
    const targetBranch = args[1]

    if (!targetBranch) {
      pushLine(scene, 'error', 'Usage: git branch -d <name>')
      return
    }

    if (!scene.branches[targetBranch]) {
      pushLine(scene, 'error', `Branch ${targetBranch} does not exist.`)
      return
    }

    if (scene.currentBranch === targetBranch) {
      pushLine(scene, 'error', `Cannot delete branch ${targetBranch} while it is checked out.`)
      return
    }

    delete scene.branches[targetBranch]
    pushLine(scene, 'output', `Deleted branch ${targetBranch}.`)
    return
  }

  const branchName = args[0]
  if (!branchName) {
    pushLine(scene, 'error', 'Usage: git branch <name>')
    return
  }

  if (scene.branches[branchName]) {
    pushLine(scene, 'error', `A branch named ${branchName} already exists.`)
    return
  }

  scene.branches[branchName] = {
    name: branchName,
    target: getHeadCommitId(scene),
    lane: scene.nextLane,
  }
  scene.nextLane += 1

  pushLine(scene, 'output', `Created branch ${branchName}.`)
}

export function handleSwitch(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!args.length) {
    pushLine(scene, 'error', 'Usage: git switch <branch> | git switch -c <branch>')
    return
  }

  if (!ensureCleanScene(scene)) {
    return
  }

  if (args[0] === '-c') {
    const branchName = args[1]
    if (!branchName) {
      pushLine(scene, 'error', 'Usage: git switch -c <branch>')
      return
    }

    if (scene.branches[branchName]) {
      pushLine(scene, 'error', `A branch named ${branchName} already exists.`)
      return
    }

    scene.branches[branchName] = {
      name: branchName,
      target: getHeadCommitId(scene),
      lane: scene.nextLane,
    }
    scene.nextLane += 1
    checkoutBranch(scene, branchName)
    pushLine(scene, 'output', `Switched to a new branch ${branchName}.`)
    return
  }

  const branchName = args[0]

  if (!branchName || !scene.branches[branchName]) {
    pushLine(scene, 'error', `Branch ${branchName ?? '(missing)'} does not exist.`)
    return
  }

  checkoutBranch(scene, branchName)
  pushLine(scene, 'output', `Switched to branch ${branchName}.`)
}

export function handleCheckout(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!args.length) {
    pushLine(scene, 'error', 'Usage: git checkout <branch|commit> | git checkout -b <branch>')
    return
  }

  if (!ensureCleanScene(scene)) {
    return
  }

  if (args[0] === '-b') {
    handleSwitch(scene, ['-c', args[1] ?? ''])
    return
  }

  const target = args[0]

  if (scene.branches[target]) {
    checkoutBranch(scene, target)
    pushLine(scene, 'output', `Switched to branch ${target}.`)
    return
  }

  const commitId = resolveRef(scene, target)
  if (!commitId) {
    pushLine(scene, 'error', `Could not resolve ${target} to a branch, tag, or commit.`)
    return
  }

  scene.currentBranch = null
  scene.head = {
    mode: 'detached',
    value: commitId,
  }
  scene.staging = {}
  scene.workingTree = []
  pushLine(
    scene,
    'output',
    `HEAD is now detached at ${getCommit(scene, commitId)?.shortId ?? commitId}.`,
  )
}

export function handleTag(scene: GitScene, args: string[]) {
  if (!requireRepo(scene)) {
    return
  }

  if (!args.length) {
    const tagEntries = Object.entries(scene.tags)
    if (!tagEntries.length) {
      pushLine(scene, 'output', 'No tags yet.')
      return
    }

    tagEntries.forEach(([name, commitId]) => {
      pushLine(scene, 'output', `${name} -> ${getCommit(scene, commitId)?.shortId ?? commitId}`)
    })
    return
  }

  const headId = getHeadCommitId(scene)
  if (!headId) {
    pushLine(scene, 'error', 'You need a commit before creating a tag.')
    return
  }

  const tagName = args[0]
  if (!tagName) {
    pushLine(scene, 'error', 'Usage: git tag <name>')
    return
  }

  scene.tags[tagName] = headId
  pushLine(scene, 'output', `Created tag ${tagName} at ${getCommit(scene, headId)?.shortId ?? headId}.`)
}

export function handleLog(scene: GitScene) {
  if (!requireRepo(scene)) {
    return
  }

  const headId = getHeadCommitId(scene)
  if (!headId) {
    pushLine(scene, 'output', 'No commits yet.')
    return
  }

  const commits = collectReachableCommits(scene, headId)
  commits.forEach((commit) => {
    const refs = [
      ...Object.values(scene.branches)
        .filter((branch) => branch.target === commit.id)
        .map((branch) => branch.name),
      ...Object.entries(scene.tags)
        .filter(([, commitId]) => commitId === commit.id)
        .map(([name]) => name),
    ]

    const headBadge =
      scene.head.mode === 'detached' && scene.head.value === commit.id
        ? 'HEAD'
        : scene.currentBranch &&
            scene.branches[scene.currentBranch]?.target === commit.id &&
            scene.head.mode === 'branch'
          ? `HEAD -> ${scene.currentBranch}`
          : null

    const refLabel = [headBadge, ...refs].filter(Boolean).join(', ')
    pushLine(
      scene,
      'output',
      `* ${commit.shortId} ${commit.message}${refLabel ? ` (${refLabel})` : ''}`,
    )
  })
}

function checkoutBranch(scene: GitScene, branchName: string) {
  scene.currentBranch = branchName
  scene.head = {
    mode: 'branch',
    value: branchName,
  }
  scene.staging = {}
  scene.workingTree = []
}
