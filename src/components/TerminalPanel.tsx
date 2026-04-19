import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { QUICK_COMMANDS, buildOperatorNotes } from '../features/gitCanvas/ascii'
import {
  THEME_FIELDS,
  THEME_PRESETS,
  isSamePalette,
  type ThemeKey,
  type ThemePalette,
} from '../features/theme/theme'
import { type GitScene } from '../lib/gitSimulator'

interface TerminalPanelProps {
  scene: GitScene
  theme: ThemePalette
  onCommand: (command: string) => void
  onRunDemo: () => void
  onResetScene: () => void
  onThemeReplace: (palette: ThemePalette) => void
  onThemeUpdate: (key: ThemeKey, value: string) => void
}

export function TerminalPanel({
  scene,
  theme,
  onCommand,
  onRunDemo,
  onResetScene,
  onThemeReplace,
  onThemeUpdate,
}: TerminalPanelProps) {
  const [command, setCommand] = useState('')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isManualOpen, setIsManualOpen] = useState(false)
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const [draftBeforeHistory, setDraftBeforeHistory] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const terminalRef = useRef<HTMLDivElement>(null)

  const activePreset = useMemo(
    () => THEME_PRESETS.find((preset) => isSamePalette(preset.palette, theme)) ?? null,
    [theme],
  )
  const operatorNotes = useMemo(() => buildOperatorNotes(scene), [scene])

  useEffect(() => {
    terminalRef.current?.scrollTo({
      top: terminalRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [scene.terminal])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function resetInputState() {
    setCommand('')
    setHistoryIndex(null)
    setDraftBeforeHistory('')
  }

  function focusInput() {
    window.requestAnimationFrame(() => inputRef.current?.focus())
  }

  function applyCommand(raw: string) {
    const trimmed = raw.trim()
    if (!trimmed) {
      return
    }

    onCommand(trimmed)
    resetInputState()
    focusInput()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    applyCommand(command)
  }

  function handleRunDemo() {
    onRunDemo()
    resetInputState()
    focusInput()
  }

  function handleResetScene() {
    onResetScene()
    resetInputState()
    focusInput()
  }

  function handleHistory(event: KeyboardEvent<HTMLInputElement>) {
    if (!scene.commandHistory.length) {
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHistoryIndex((currentIndex) => {
        if (currentIndex === null) {
          setDraftBeforeHistory(command)
          const nextIndex = scene.commandHistory.length - 1
          setCommand(scene.commandHistory[nextIndex] ?? '')
          return nextIndex
        }

        const nextIndex = Math.max(0, currentIndex - 1)
        setCommand(scene.commandHistory[nextIndex] ?? '')
        return nextIndex
      })
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHistoryIndex((currentIndex) => {
        if (currentIndex === null) {
          return null
        }

        const nextIndex = currentIndex + 1
        if (nextIndex >= scene.commandHistory.length) {
          setCommand(draftBeforeHistory)
          return null
        }

        setCommand(scene.commandHistory[nextIndex] ?? '')
        return nextIndex
      })
    }
  }

  return (
    <aside className="terminal-panel">
      <header className="workspace-bar panel-block terminal-head">
        <div className="bar-title">
          <p className="eyebrow">Console</p>
          <h2>TTY / Command Bus</h2>
        </div>
        <div className="action-row">
          <button type="button" onClick={handleRunDemo}>
            Demo
          </button>
          <button type="button" onClick={handleResetScene}>
            Reset
          </button>
          <button
            type="button"
            className={isSettingsOpen ? 'is-active' : ''}
            onClick={() => setIsSettingsOpen((current) => !current)}
          >
            {isSettingsOpen ? 'Hide Theme' : 'Theme'}
          </button>
        </div>
      </header>

      {isSettingsOpen ? (
        <section className="panel-block settings-panel">
          <header className="section-header">
            <span>Palette Override</span>
            <span>{activePreset ? `current: ${activePreset.name}` : 'current: Custom'}</span>
          </header>

          <div className="preset-row">
            {THEME_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className={`preset-button ${activePreset?.name === preset.name ? 'is-active' : ''}`}
                onClick={() => onThemeReplace({ ...preset.palette })}
              >
                {preset.name}
              </button>
            ))}
          </div>

          <div className="theme-grid">
            {THEME_FIELDS.map((field) => (
              <label className="theme-field" key={field.key}>
                <span>{field.label}</span>
                <div className="theme-control">
                  <input
                    type="color"
                    value={theme[field.key]}
                    onChange={(event) => onThemeUpdate(field.key, event.target.value)}
                  />
                  <code>{theme[field.key]}</code>
                </div>
              </label>
            ))}
          </div>
        </section>
      ) : null}

      <section className="panel-block terminal-window" ref={terminalRef}>
        {scene.terminal.map((line) => (
          <div className={`terminal-line terminal-${line.kind}`} key={line.id}>
            <span className="terminal-marker">{getTerminalMarker(line.kind)}</span>
            <span>{line.text}</span>
          </div>
        ))}
      </section>

      <form className="panel-block command-form" onSubmit={handleSubmit}>
        <div className="command-meta">
          <label className="command-label" htmlFor="git-command">
            command
          </label>
          <span className="command-history-indicator">
            {historyIndex === null
              ? 'history idle'
              : `history ${historyIndex + 1}/${scene.commandHistory.length}`}
          </span>
        </div>
        <div className="command-row">
          <span className="command-prompt">~/gitcanvas $</span>
          <input
            id="git-command"
            ref={inputRef}
            value={command}
            onChange={(event) => setCommand(event.target.value)}
            onKeyDown={handleHistory}
            placeholder='git commit -m "learn merge"'
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit">Exec</button>
        </div>
      </form>

      <section className={`panel-block utility-drawer ${isManualOpen ? 'is-open' : ''}`}>
        <button
          type="button"
          className="utility-toggle"
          onClick={() => setIsManualOpen((current) => !current)}
          aria-expanded={isManualOpen}
        >
          <span>Man Page</span>
          <span>{isManualOpen ? 'Collapse' : 'Expand'}</span>
        </button>

        <div className="utility-content">
          <div className="utility-content-inner">
            <pre className="manual-sheet">{operatorNotes}</pre>

            <div className="macro-grid">
              {QUICK_COMMANDS.map((quickCommand) => (
                <button
                  key={quickCommand}
                  type="button"
                  className="macro-chip"
                  onClick={() => applyCommand(quickCommand)}
                >
                  {quickCommand}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </aside>
  )
}

function getTerminalMarker(kind: GitScene['terminal'][number]['kind']) {
  switch (kind) {
    case 'input':
      return '$'
    case 'error':
      return '!'
    case 'hint':
      return ':'
    default:
      return '#'
  }
}
