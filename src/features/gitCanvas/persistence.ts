import { createInitialScene, type GitScene } from '../../lib/gitSimulator'

export const SCENE_STORAGE_KEY = 'gitcanvas.scene'

export function loadScene() {
  try {
    const saved = localStorage.getItem(SCENE_STORAGE_KEY)
    return saved ? normalizeScene(JSON.parse(saved) as Partial<GitScene>) : createInitialScene()
  } catch {
    return createInitialScene()
  }
}

export function persistScene(scene: GitScene) {
  localStorage.setItem(SCENE_STORAGE_KEY, JSON.stringify(scene))
}

function normalizeScene(scene: Partial<GitScene>): GitScene {
  const fallback = createInitialScene()
  const maxCommitNumber =
    scene.commits?.reduce((max, commit) => Math.max(max, parseInt(commit.shortId, 16) || 0), 0) ??
    0
  const maxLineNumber =
    scene.terminal?.reduce((max, line) => {
      const parsed = Number(line.id.replace('line-', ''))
      return Number.isFinite(parsed) ? Math.max(max, parsed) : max
    }, 0) ?? 0
  const maxLane =
    Object.values(scene.branches ?? {}).reduce(
      (max, branch) => Math.max(max, branch.lane),
      0,
    ) ?? 0

  return {
    ...fallback,
    ...scene,
    head: {
      ...fallback.head,
      ...(scene.head ?? {}),
    },
    branches: scene.branches ?? {},
    commits: scene.commits ?? [],
    workingTree: scene.workingTree ?? [],
    staging: scene.staging ?? {},
    tags: scene.tags ?? {},
    stashes: scene.stashes ?? [],
    terminal: scene.terminal ?? fallback.terminal,
    commandHistory: scene.commandHistory ?? [],
    nextCommitNumber: scene.nextCommitNumber ?? Math.max(1, maxCommitNumber + 1),
    nextLineNumber: scene.nextLineNumber ?? Math.max(fallback.nextLineNumber, maxLineNumber + 1),
    nextLane: scene.nextLane ?? maxLane + 1,
    nextStashNumber: scene.nextStashNumber ?? (scene.stashes?.length ?? 0) + 1,
  }
}
