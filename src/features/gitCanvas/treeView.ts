import { getHeadCommitId, getHeadLabel, type GitScene } from '../../lib/gitSimulator'

export const GUIDED_TREE_LAYOUT = {
  axisHeight: 34,
  leftMargin: 164,
  rightMargin: 220,
  topMargin: 34,
  bottomMargin: 48,
  rowGap: 116,
  columnGap: 216,
  nodeCardWidth: 168,
  nodeCardHeight: 56,
  nodeCardOffsetX: 18,
  nodeCardOffsetY: 28,
  nodeTextInsetX: 14,
  rowFocusHeight: 68,
  branchRefOffsetY: 58,
  detachedHeadOffsetY: 72,
}

export interface GuidedTreeSummaryStat {
  label: string
  value: string
}

export interface GuidedTreeRow {
  id: string
  lane: number
  label: string
  fullLabel: string
  isCurrent: boolean
  hasLiveBranch: boolean
  y: number
}

export interface GuidedTreeNode {
  id: string
  shortId: string
  message: string
  lane: number
  parentCount: number
  x: number
  y: number
  isHeadCommit: boolean
  tagLabels: string[]
}

export interface GuidedTreeEdge {
  id: string
  path: string
  crossLane: boolean
  secondaryParent: boolean
}

export interface GuidedTreeBranchRef {
  id: string
  label: string
  fullLabel: string
  lane: number
  x: number
  y: number
  targetY: number
  targetId: string | null
  isCurrent: boolean
}

export interface GuidedTreeDetachedHeadRef {
  x: number
  y: number
}

export interface GuidedTreeCallout {
  title: string
  body: string[]
}

export interface GuidedTreeModel {
  width: number
  height: number
  rows: GuidedTreeRow[]
  nodes: GuidedTreeNode[]
  edges: GuidedTreeEdge[]
  branchRefs: GuidedTreeBranchRef[]
  detachedHeadRef: GuidedTreeDetachedHeadRef | null
  callout: GuidedTreeCallout | null
}

export function buildGuidedTreeSummary(scene: GitScene): GuidedTreeSummaryStat[] {
  const branchNames = Object.keys(scene.branches).sort((left, right) => left.localeCompare(right))
  const dirtyCount = scene.workingTree.length + Object.keys(scene.staging).length

  return [
    {
      label: 'Current branch',
      value: scene.currentBranch ?? (scene.head.mode === 'detached' ? 'Detached HEAD' : 'None'),
    },
    {
      label: 'HEAD points to',
      value:
        scene.initialized && scene.head.mode === 'branch'
          ? scene.head.value ?? 'No branch checked out'
          : scene.initialized
            ? getHeadLabel(scene)
            : 'Run git init',
    },
    {
      label: 'Live branches',
      value: branchNames.length ? `${branchNames.length}: ${branchNames.join(', ')}` : '0 branches',
    },
    {
      label: 'Working tree',
      value: dirtyCount ? `${dirtyCount} pending change${dirtyCount === 1 ? '' : 's'}` : 'Clean',
    },
  ]
}

export function buildGuidedTreeModel(scene: GitScene): GuidedTreeModel {
  const commits = [...scene.commits].sort((left, right) => left.index - right.index)
  const branchEntries = Object.values(scene.branches).sort((left, right) => left.lane - right.lane)
  const lanes = Array.from(new Set([...branchEntries.map((branch) => branch.lane), ...commits.map((commit) => commit.lane)])).sort(
    (left, right) => left - right,
  )

  const rows = lanes.map((lane, index) => {
    const branchesOnLane = branchEntries.filter((branch) => branch.lane === lane)
    const currentBranchOnLane = branchesOnLane.find((branch) => branch.name === scene.currentBranch)
    const primaryBranch = currentBranchOnLane ?? branchesOnLane[0]
    const fullLabel = primaryBranch?.name ?? `history lane ${lane}`

    return {
      id: `lane-${lane}`,
      lane,
      label: truncate(fullLabel, 18),
      fullLabel,
      isCurrent: Boolean(currentBranchOnLane),
      hasLiveBranch: branchesOnLane.length > 0,
      y: GUIDED_TREE_LAYOUT.topMargin + GUIDED_TREE_LAYOUT.axisHeight + index * GUIDED_TREE_LAYOUT.rowGap,
    }
  })

  const rowByLane = new Map(rows.map((row) => [row.lane, row]))
  const nodeMap = new Map<string, GuidedTreeNode>()
  const headCommitId = getHeadCommitId(scene)

  const nodes = commits.map((commit, index) => {
    const row = rowByLane.get(commit.lane)
    const tagLabels = Object.entries(scene.tags)
      .filter(([, taggedCommitId]) => taggedCommitId === commit.id)
      .map(([name]) => name)

    const node = {
      id: commit.id,
      shortId: commit.shortId,
      message: commit.message,
      lane: commit.lane,
      parentCount: commit.parents.length,
      x: GUIDED_TREE_LAYOUT.leftMargin + index * GUIDED_TREE_LAYOUT.columnGap,
      y: row?.y ?? GUIDED_TREE_LAYOUT.topMargin + GUIDED_TREE_LAYOUT.axisHeight,
      isHeadCommit: headCommitId === commit.id,
      tagLabels,
    }

    nodeMap.set(commit.id, node)
    return node
  })

  const edges = commits.flatMap((commit) =>
    commit.parents.flatMap((parentId, parentIndex) => {
      const childNode = nodeMap.get(commit.id)
      const parentNode = nodeMap.get(parentId)

      if (!childNode || !parentNode) {
        return []
      }

      return [
        {
          id: `${parentId}-${commit.id}-${parentIndex}`,
          path: buildEdgePath(parentNode.x, parentNode.y, childNode.x, childNode.y),
          crossLane: parentNode.y !== childNode.y,
          secondaryParent: parentIndex > 0,
        },
      ]
    }),
  )

  const branchRefs = branchEntries.map((branch) => {
    const row = rowByLane.get(branch.lane)
    const targetNode = branch.target ? nodeMap.get(branch.target) : null
    const baseLabel =
      scene.currentBranch === branch.name && scene.head.mode === 'branch'
        ? `HEAD -> ${branch.name}`
        : branch.name

    return {
      id: branch.name,
      label: truncate(baseLabel, 18),
      fullLabel: baseLabel,
      lane: branch.lane,
      x: targetNode?.x ?? GUIDED_TREE_LAYOUT.leftMargin + 30,
      y: row?.y ?? GUIDED_TREE_LAYOUT.topMargin + GUIDED_TREE_LAYOUT.axisHeight,
      targetY:
        targetNode?.y ?? row?.y ?? GUIDED_TREE_LAYOUT.topMargin + GUIDED_TREE_LAYOUT.axisHeight,
      targetId: branch.target,
      isCurrent: scene.currentBranch === branch.name && scene.head.mode === 'branch',
    }
  })

  const detachedHeadRef =
    scene.head.mode === 'detached' && scene.head.value
      ? (() => {
          const targetNode = nodeMap.get(scene.head.value)
          if (!targetNode) {
            return null
          }

          return {
            x: targetNode.x,
            y: targetNode.y - GUIDED_TREE_LAYOUT.detachedHeadOffsetY,
          }
        })()
      : null

  const width = Math.max(
    680,
    GUIDED_TREE_LAYOUT.leftMargin +
      Math.max(0, commits.length - 1) * GUIDED_TREE_LAYOUT.columnGap +
      GUIDED_TREE_LAYOUT.rightMargin,
  )
  const height = Math.max(
    260,
    GUIDED_TREE_LAYOUT.topMargin +
      GUIDED_TREE_LAYOUT.axisHeight +
      Math.max(1, rows.length) * GUIDED_TREE_LAYOUT.rowGap +
      GUIDED_TREE_LAYOUT.bottomMargin,
  )

  return {
    width,
    height,
    rows,
    nodes,
    edges,
    branchRefs,
    detachedHeadRef,
    callout: buildCallout(scene),
  }
}

function buildCallout(scene: GitScene): GuidedTreeCallout | null {
  if (!scene.initialized) {
    return {
      title: 'Repository not initialized',
      body: [
        'Run `git init` to create the first branch.',
        'Once you commit something, the tree will draw your branch history from left to right.',
      ],
    }
  }

  if (!scene.commits.length) {
    return {
      title: 'No commits yet',
      body: [
        `You are on ${scene.currentBranch ?? 'your first branch'}, but it has no commits yet.`,
        'Try `touch README.md`, then `git add README.md`, then `git commit -m "bootstrap"`.',
      ],
    }
  }

  return null
}

function buildEdgePath(startX: number, startY: number, endX: number, endY: number) {
  if (startY === endY) {
    return `M ${startX} ${startY} H ${endX}`
  }

  const horizontalGap = Math.max(32, endX - startX)
  const bendX = startX + Math.max(28, Math.min(72, horizontalGap / 2))

  return `M ${startX} ${startY} H ${bendX} V ${endY} H ${endX}`
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value
  }

  return `${value.slice(0, Math.max(0, maxLength - 3))}...`
}
