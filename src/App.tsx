import { useEffect, useState } from 'react'
import './App.css'
import { CanvasPanel } from './components/CanvasPanel'
import { TerminalPanel } from './components/TerminalPanel'
import { DEMO_COMMANDS } from './features/gitCanvas/ascii'
import { loadScene, persistScene } from './features/gitCanvas/persistence'
import {
  applyTheme,
  loadTheme,
  persistTheme,
  type ThemeKey,
  type ThemePalette,
} from './features/theme/theme'
import {
  createInitialScene,
  executeBatch,
  executeCommand,
  type GitScene,
} from './lib/gitSimulator'

function App() {
  const [scene, setScene] = useState<GitScene>(() => loadScene())
  const [theme, setTheme] = useState<ThemePalette>(() => loadTheme())

  useEffect(() => {
    applyTheme(theme)
    persistTheme(theme)
  }, [theme])

  useEffect(() => {
    persistScene(scene)
  }, [scene])

  function handleCommand(command: string) {
    setScene((current) => executeCommand(current, command))
  }

  function runDemo() {
    setScene(executeBatch(createInitialScene(), DEMO_COMMANDS))
  }

  function resetScene() {
    setScene(createInitialScene())
  }

  function updateTheme(key: ThemeKey, value: string) {
    setTheme((current) => ({
      ...current,
      [key]: value,
    }))
  }

  return (
    <div className="app-shell">
      <h1 className="sr-only">GitCanvas：中文 Git 可视化学习工具</h1>
      <main className="workspace">
        <CanvasPanel scene={scene} />
        <TerminalPanel
          scene={scene}
          theme={theme}
          onCommand={handleCommand}
          onRunDemo={runDemo}
          onResetScene={resetScene}
          onThemeReplace={setTheme}
          onThemeUpdate={updateTheme}
        />
      </main>
    </div>
  )
}

export default App
