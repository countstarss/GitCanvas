import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import { QUICK_COMMANDS, buildOperatorNotes } from '../features/gitCanvas/ascii'
import {
  GUIDE_LEVELS,
  searchGitGuide,
  type GitGuideLevel,
  type GitGuideSection,
} from '../features/gitCanvas/gitGuide'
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
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void
}

export function TerminalPanel({
  scene,
  theme,
  onCommand,
  onRunDemo,
  onResetScene,
  onThemeReplace,
  onThemeUpdate,
  onNavigate,
}: TerminalPanelProps) {
  const [command, setCommand] = useState('')
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isManualOpen, setIsManualOpen] = useState(false)
  const [isGuideOpen, setIsGuideOpen] = useState(false)
  const [guideQuery, setGuideQuery] = useState('')
  const [historyIndex, setHistoryIndex] = useState<number | null>(null)
  const [draftBeforeHistory, setDraftBeforeHistory] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const guideSearchRef = useRef<HTMLInputElement>(null)
  const terminalRef = useRef<HTMLDivElement>(null)

  const activePreset = useMemo(
    () => THEME_PRESETS.find((preset) => isSamePalette(preset.palette, theme)) ?? null,
    [theme],
  )
  const operatorNotes = useMemo(() => buildOperatorNotes(scene), [scene])
  const guideSections = useMemo(() => searchGitGuide(guideQuery), [guideQuery])

  useEffect(() => {
    if (isGuideOpen) {
      return
    }

    terminalRef.current?.scrollTo({
      top: terminalRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [isGuideOpen, scene.terminal])

  useEffect(() => {
    if (isGuideOpen) {
      terminalRef.current?.scrollTo({ top: 0 })
      window.requestAnimationFrame(() => guideSearchRef.current?.focus())
      return
    }

    inputRef.current?.focus()
  }, [isGuideOpen])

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

  function handleToggleSettings() {
    setIsSettingsOpen((current) => !current)
    setIsGuideOpen(false)
  }

  function handleToggleGuide() {
    const nextGuideState = !isGuideOpen
    setIsGuideOpen(nextGuideState)

    if (nextGuideState) {
      setIsSettingsOpen(false)
      setIsManualOpen(false)
    }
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
            onClick={handleToggleSettings}
          >
            {isSettingsOpen ? 'Hide Theme' : 'Theme'}
          </button>
          <button
            type="button"
            className={isGuideOpen ? 'is-active' : ''}
            onClick={handleToggleGuide}
          >
            {isGuideOpen ? 'Back' : 'Guide'}
          </button>
          <a href="/blog" onClick={(event) => onNavigate(event, '/blog')}>
            Blog
          </a>
        </div>
      </header>

      {isSettingsOpen && !isGuideOpen ? (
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

      <section
        className={`panel-block terminal-window ${isGuideOpen ? 'terminal-window--guide' : ''}`}
        ref={terminalRef}
      >
        {isGuideOpen ? (
          <GitGuideView
            query={guideQuery}
            searchRef={guideSearchRef}
            sections={guideSections}
            onQueryChange={setGuideQuery}
          />
        ) : (
          scene.terminal.map((line) => (
            <div className={`terminal-line terminal-${line.kind}`} key={line.id}>
              <span className="terminal-marker">{getTerminalMarker(line.kind)}</span>
              <span>{line.text}</span>
            </div>
          ))
        )}
      </section>

      {!isGuideOpen ? (
        <>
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
        </>
      ) : null}
    </aside>
  )
}

interface GitGuideViewProps {
  query: string
  searchRef: RefObject<HTMLInputElement | null>
  sections: GitGuideSection[]
  onQueryChange: (query: string) => void
}

function GitGuideView({ query, searchRef, sections, onQueryChange }: GitGuideViewProps) {
  const trimmedQuery = query.trim()
  const commandCount = sections.reduce((total, section) => total + section.commands.length, 0)
  const groupedSections = GUIDE_LEVELS.map((level) => ({
    level,
    sections: sections.filter((section) => section.level === level),
  })).filter((group) => group.sections.length > 0)

  return (
    <div className="git-guide">
      <div className="guide-toolbar">
        <label className="guide-search" htmlFor="git-guide-search">
          <span>搜索教程</span>
          <input
            id="git-guide-search"
            ref={searchRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="搜索：创建分支 / 撤销 / rebase"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <span className="guide-count">
          {trimmedQuery
            ? `${sections.length} 节 / ${commandCount} 条命令`
            : `${sections.length} 节完整教程`}
        </span>
      </div>

      {trimmedQuery && !sections.length ? (
        <div className="guide-empty">
          <strong>没有找到匹配内容</strong>
          <span>试试搜索“创建分支”“合并”“stash”“撤销”“rebase”或具体命令。</span>
        </div>
      ) : null}

      {groupedSections.map((group) => (
        <section className="guide-level" key={group.level}>
          <header className="guide-level-head">
            <span>{group.level}</span>
            <strong>{getLevelDescription(group.level)}</strong>
          </header>

          <div className="guide-card-list">
            {group.sections.map((section) => (
              <article className="guide-card" key={section.id}>
                <header className="guide-card-head">
                  <span className="guide-pill">{section.level}</span>
                  <h3>{highlightText(section.title, query)}</h3>
                </header>

                <p className="guide-summary">{highlightText(section.summary, query)}</p>

                <div className="guide-keywords" aria-label="教程关键词">
                  {section.keywords.map((keyword) => (
                    <span key={keyword}>{highlightText(keyword, query)}</span>
                  ))}
                </div>

                <div className="guide-detail-block">
                  <h4>核心概念</h4>
                  <ul>
                    {section.concepts.map((concept) => (
                      <li key={concept}>{highlightText(concept, query)}</li>
                    ))}
                  </ul>
                </div>

                <div className="guide-detail-block">
                  <h4>命令和中文解释</h4>
                  <div className="guide-command-list">
                    {section.commands.map((command) => (
                      <div className="guide-command-row" key={command.command}>
                        <code>{highlightText(command.command, query)}</code>
                        <span>{highlightText(command.explanation, query)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="guide-detail-block">
                  <h4>实践提示</h4>
                  <ul>
                    {section.tips.map((tip) => (
                      <li key={tip}>{highlightText(tip, query)}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function getLevelDescription(level: GitGuideLevel) {
  switch (level) {
    case '初级':
      return '日常提交、分支和远程同步'
    case '中级':
      return '合并、撤销、临时保存和历史排查'
    case '高级':
      return '重写历史、救援、二分定位和团队流程'
  }
}

function highlightText(text: string, query: string): ReactNode {
  const terms = query.trim().split(/\s+/).filter(Boolean)

  if (!terms.length) {
    return text
  }

  const pattern = terms.map(escapeRegExp).join('|')
  const matcher = new RegExp(`(${pattern})`, 'gi')

  return text.split(matcher).map((part, index) => {
    if (!part) {
      return null
    }

    const isMatch = terms.some((term) => part.toLowerCase() === term.toLowerCase())
    return isMatch ? <mark key={`${part}-${index}`}>{part}</mark> : part
  })
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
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
