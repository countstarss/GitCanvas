import { useMemo } from 'react'
import { getHeadLabel, type GitScene } from '../lib/gitSimulator'
import { ASCII_LOGO, buildAsciiCanvas, buildRepoStats } from '../features/gitCanvas/ascii'

interface CanvasPanelProps {
  scene: GitScene
}

export function CanvasPanel({ scene }: CanvasPanelProps) {
  const repoStats = useMemo(() => buildRepoStats(scene), [scene])
  const asciiCanvas = useMemo(() => buildAsciiCanvas(scene), [scene])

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
        <header className="section-header">
          <span>ASCII Canvas</span>
          <span>{scene.initialized ? 'live topology feed' : 'waiting for first commit'}</span>
        </header>

        <div className="ascii-canvas-wrap">
          <pre className="ascii-canvas">{asciiCanvas}</pre>
        </div>
      </section>
    </section>
  )
}
