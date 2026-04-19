import type { GitScene } from './types'
import { getCommit, getCommitFiles } from './helpers'

export function getHeadCommitId(scene: GitScene) {
  if (scene.head.mode === 'branch') {
    const branchName = scene.head.value
    return branchName ? scene.branches[branchName]?.target ?? null : null
  }

  return scene.head.value
}

export function getHeadSnapshot(scene: GitScene) {
  const headId = getHeadCommitId(scene)
  if (!headId) {
    return {}
  }

  return getCommitFiles(scene, headId)
}

export function getHeadLabel(scene: GitScene) {
  if (!scene.initialized) {
    return 'uninitialized'
  }

  if (scene.head.mode === 'branch' && scene.head.value) {
    return `HEAD -> ${scene.head.value}`
  }

  if (scene.head.mode === 'detached' && scene.head.value) {
    const commit = getCommit(scene, scene.head.value)
    return `HEAD detached @ ${commit?.shortId ?? 'unknown'}`
  }

  return 'HEAD'
}
