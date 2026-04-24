import { useMemo } from 'react'
import {
  buildGuidedTreeModel,
  buildGuidedTreeSummary,
  GUIDED_TREE_LAYOUT,
} from '../features/gitCanvas/treeView'
import type { GitScene } from '../lib/gitSimulator'

interface GitTreeViewProps {
  scene: GitScene
}

export function GitTreeView({ scene }: GitTreeViewProps) {
  const summary = useMemo(() => buildGuidedTreeSummary(scene), [scene])
  const model = useMemo(() => buildGuidedTreeModel(scene), [scene])

  return (
    <div className="git-tree-view">
      <div className="git-tree-summary">
        {summary.map((item) => (
          <article className="git-tree-summary-card" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </article>
        ))}
      </div>

      <p className="git-tree-legend">
        Older commits stay on the left, newer commits move to the right. Branch pills show what each
        branch points to, and the bright pill marks your active HEAD.
      </p>

      <div className="git-tree-scroll">
        <svg
          aria-label="Guided Git tree view"
          className="git-tree-svg"
          height={model.height}
          role="img"
          viewBox={`0 0 ${model.width} ${model.height}`}
          width={model.width}
        >
          <g className="git-tree-axis">
            <line
              className="git-tree-axis-line"
              x1={GUIDED_TREE_LAYOUT.leftMargin}
              x2={model.width - 44}
              y1={GUIDED_TREE_LAYOUT.topMargin}
              y2={GUIDED_TREE_LAYOUT.topMargin}
            />
            <text className="git-tree-axis-text" x={GUIDED_TREE_LAYOUT.leftMargin} y={22}>
              older commits
            </text>
            <text className="git-tree-axis-text git-tree-axis-text--right" x={model.width - 44} y={22}>
              newer commits
            </text>
          </g>

          {model.rows.map((row) => {
            const rowLabelWidth = getChipWidth(row.label, row.hasLiveBranch ? 118 : 128)

            return (
              <g key={row.id}>
                {row.isCurrent ? (
                  <rect
                    className="git-tree-row-focus"
                    height={GUIDED_TREE_LAYOUT.rowFocusHeight}
                    rx={18}
                    width={model.width - 28}
                    x={14}
                    y={row.y - GUIDED_TREE_LAYOUT.rowFocusHeight / 2}
                  />
                ) : null}

                <line
                  className="git-tree-lane-line"
                  x1={GUIDED_TREE_LAYOUT.leftMargin}
                  x2={model.width - 44}
                  y1={row.y}
                  y2={row.y}
                />

                <g className="git-tree-lane-label">
                  <title>{row.fullLabel}</title>
                  <rect
                    className={`git-tree-lane-pill${row.isCurrent ? ' is-current' : ''}${row.hasLiveBranch ? '' : ' is-history'}`}
                    height={34}
                    rx={16}
                    width={rowLabelWidth}
                    x={18}
                    y={row.y - 17}
                  />
                  <text className="git-tree-lane-pill-text" x={32} y={row.y + 5}>
                    {row.label}
                  </text>
                </g>
              </g>
            )
          })}

          {model.edges.map((edge) => (
            <path
              className={`git-tree-edge${edge.crossLane ? ' is-cross-lane' : ''}${edge.secondaryParent ? ' is-secondary' : ''}`}
              d={edge.path}
              key={edge.id}
            />
          ))}

          {model.branchRefs.map((branchRef) => {
            const refWidth = getChipWidth(branchRef.label, branchRef.isCurrent ? 116 : 72)
            const refX = branchRef.x - refWidth / 2
            const refY = branchRef.y - GUIDED_TREE_LAYOUT.branchRefOffsetY
            const connectorStartY = branchRef.targetY < branchRef.y ? refY : refY + 26
            const connectorEndY = branchRef.targetY < branchRef.y ? branchRef.targetY + 11 : branchRef.targetY - 11

            return (
              <g key={branchRef.id}>
                <title>{branchRef.fullLabel}</title>
                {branchRef.targetId ? (
                  <line
                    className={`git-tree-branch-link${branchRef.targetY !== branchRef.y ? ' is-cross-lane' : ''}`}
                    x1={branchRef.x}
                    x2={branchRef.x}
                    y1={connectorStartY}
                    y2={connectorEndY}
                  />
                ) : null}

                <rect
                  className={`git-tree-ref-pill${branchRef.isCurrent ? ' is-current' : ''}`}
                  height={26}
                  rx={13}
                  width={refWidth}
                  x={refX}
                  y={refY}
                />
                <text className="git-tree-ref-pill-text" x={branchRef.x} y={refY + 17}>
                  {branchRef.label}
                </text>
              </g>
            )
          })}

          {model.nodes.map((node) => (
            <g key={node.id}>
              <title>{`${node.shortId} ${node.message}`}</title>

              <circle className={`git-tree-node-ring${node.isHeadCommit ? ' is-head' : ''}`} cx={node.x} cy={node.y} r={10} />
              <circle className={`git-tree-node-dot${node.parentCount > 1 ? ' is-merge' : ''}`} cx={node.x} cy={node.y} r={5.5} />

              <rect
                className={`git-tree-node-card${node.isHeadCommit ? ' is-head' : ''}`}
                height={GUIDED_TREE_LAYOUT.nodeCardHeight}
                rx={12}
                width={GUIDED_TREE_LAYOUT.nodeCardWidth}
                x={node.x + GUIDED_TREE_LAYOUT.nodeCardOffsetX}
                y={node.y - GUIDED_TREE_LAYOUT.nodeCardOffsetY}
              />
              <text
                className="git-tree-node-short"
                x={node.x + GUIDED_TREE_LAYOUT.nodeCardOffsetX + GUIDED_TREE_LAYOUT.nodeTextInsetX}
                y={node.y - 6}
              >
                {node.shortId}
              </text>
              <text
                className="git-tree-node-message"
                x={node.x + GUIDED_TREE_LAYOUT.nodeCardOffsetX + GUIDED_TREE_LAYOUT.nodeTextInsetX}
                y={node.y + 15}
              >
                {truncateToWidth(
                  node.message,
                  GUIDED_TREE_LAYOUT.nodeCardWidth - GUIDED_TREE_LAYOUT.nodeTextInsetX * 2,
                )}
              </text>

              {node.tagLabels.map((tag, index) => {
                const tagWidth = getChipWidth(`tag:${tag}`, 64)

                return (
                  <g key={`${node.id}-tag-${tag}`}>
                    <rect
                      className="git-tree-tag-pill"
                      height={22}
                      rx={11}
                      width={tagWidth}
                      x={node.x + GUIDED_TREE_LAYOUT.nodeCardOffsetX + index * (tagWidth + 8)}
                      y={node.y + 30}
                    />
                    <text
                      className="git-tree-tag-pill-text"
                      x={
                        node.x +
                        GUIDED_TREE_LAYOUT.nodeCardOffsetX +
                        index * (tagWidth + 8) +
                        tagWidth / 2
                      }
                      y={node.y + 45}
                    >
                      {truncate(`tag:${tag}`, 18)}
                    </text>
                  </g>
                )
              })}
            </g>
          ))}

          {model.detachedHeadRef ? (
            <g className="git-tree-detached-head">
              <line
                className="git-tree-branch-link is-cross-lane"
                x1={model.detachedHeadRef.x}
                x2={model.detachedHeadRef.x}
                y1={model.detachedHeadRef.y + 26}
                y2={model.detachedHeadRef.y + 51}
              />
              <rect
                className="git-tree-ref-pill is-detached"
                height={26}
                rx={13}
                width={64}
                x={model.detachedHeadRef.x - 32}
                y={model.detachedHeadRef.y}
              />
              <text className="git-tree-ref-pill-text" x={model.detachedHeadRef.x} y={model.detachedHeadRef.y + 17}>
                HEAD
              </text>
            </g>
          ) : null}

          {model.callout ? (
            <g className="git-tree-callout">
              <rect className="git-tree-callout-card" height={90} rx={16} width={360} x={228} y={82} />
              <text className="git-tree-callout-title" x={252} y={116}>
                {model.callout.title}
              </text>
              {model.callout.body.map((line, index) => (
                <text className="git-tree-callout-copy" key={line} x={252} y={140 + index * 18}>
                  {line}
                </text>
              ))}
            </g>
          ) : null}
        </svg>
      </div>
    </div>
  )
}

function getChipWidth(label: string, minimumWidth: number) {
  return Math.max(minimumWidth, label.length * 7.8 + 26)
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value
  }

  return `${value.slice(0, Math.max(0, maxLength - 3))}...`
}

function truncateToWidth(value: string, maxWidth: number) {
  const estimatedCharWidth = 6.8
  const maxLength = Math.max(6, Math.floor(maxWidth / estimatedCharWidth))
  return truncate(value, maxLength)
}
