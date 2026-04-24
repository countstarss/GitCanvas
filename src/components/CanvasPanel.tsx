import { useMemo, useState } from 'react'
import { getHeadLabel, type GitScene } from '../lib/gitSimulator'
import { ASCII_LOGO, buildAsciiCanvas, buildRepoStats } from '../features/gitCanvas/ascii'
import { GitTreeView } from './GitTreeView'

interface CanvasPanelProps {
  scene: GitScene
}

type CanvasViewMode = 'tree' | 'ascii'

const VIEW_TABS: Array<{
  id: CanvasViewMode
  label: string
  title: string
  subtitle: string
}> = [
  {
    id: 'tree',
    label: 'Guided Tree',
    title: 'Guided Git Tree',
    subtitle: 'branch-first teaching view',
  },
  {
    id: 'ascii',
    label: 'ASCII',
    title: 'ASCII Canvas',
    subtitle: 'live topology feed',
  },
]

export function CanvasPanel({ scene }: CanvasPanelProps) {
  const [viewMode, setViewMode] = useState<CanvasViewMode>('tree')
  const repoStats = useMemo(() => buildRepoStats(scene), [scene])
  const asciiCanvas = useMemo(() => buildAsciiCanvas(scene), [scene])
  const activeView = VIEW_TABS.find((tab) => tab.id === viewMode) ?? VIEW_TABS[0]

  return (
    <section className="canvas-panel">
      <header className="workspace-bar panel-block">
        <div className="bar-title">
          <p className="eyebrow">GitCanvas // ASCII LAB</p>
          <pre className="ascii-logo" aria-hidden="true">
            {ASCII_LOGO}
          </pre>
        </div>
        <div className="bar-meta">
          <span>browser git simulator / text-mode topology</span>
          <span>{scene.initialized ? getHeadLabel(scene) : 'run git init'}</span>
        </div>
      </header>

      <div className="stats-strip">
        {repoStats.map((stat) => (
          <article className="stat-card panel-block" key={stat.label}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </div>

      <section className="canvas-board panel-block">
        <header className="section-header section-header--canvas">
          <div className="section-copy">
            <span>{activeView.title}</span>
            <span>{scene.initialized ? activeView.subtitle : 'waiting for first commit'}</span>
          </div>

          <div aria-label="Canvas views" className="canvas-tablist" role="tablist">
            {VIEW_TABS.map((tab) => (
              <button
                aria-controls={`canvas-panel-${tab.id}`}
                aria-selected={viewMode === tab.id}
                className={viewMode === tab.id ? 'is-active' : undefined}
                id={`canvas-tab-${tab.id}`}
                key={tab.id}
                onClick={() => setViewMode(tab.id)}
                role="tab"
                type="button"
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {viewMode === 'tree' ? (
          <div
            aria-labelledby="canvas-tab-tree"
            className="canvas-view"
            id="canvas-panel-tree"
            role="tabpanel"
          >
            <GitTreeView scene={scene} />
          </div>
        ) : (
          <div
            aria-labelledby="canvas-tab-ascii"
            className="canvas-view"
            id="canvas-panel-ascii"
            role="tabpanel"
          >
            <div className="ascii-canvas-wrap">
              <pre className="ascii-canvas">{asciiCanvas}</pre>
            </div>
          </div>
        )}
      </section>
    </section>
  )
}
