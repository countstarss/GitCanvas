import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import './App.css'
import { CanvasPanel } from './components/CanvasPanel'
import { TerminalPanel } from './components/TerminalPanel'
import { BlogIndex, BlogNotFound, BlogPostPage } from './features/blog/BlogPages'
import { findBlogPost } from './features/blog/blogPosts'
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

const SITE_URL = 'https://gitcanvas.synaply.team'

type AppRoute =
  | {
      name: 'home'
      path: '/'
    }
  | {
      name: 'blog'
      path: '/blog'
    }
  | {
      name: 'blog-post'
      path: string
      slug: string
    }
  | {
      name: 'not-found'
      path: string
      slug?: string
    }

function App() {
  const [scene, setScene] = useState<GitScene>(() => loadScene())
  const [theme, setTheme] = useState<ThemePalette>(() => loadTheme())
  const [path, setPath] = useState(() => getNormalizedPath())
  const route = useMemo(() => resolveRoute(path), [path])

  useEffect(() => {
    applyTheme(theme)
    persistTheme(theme)
  }, [theme])

  useEffect(() => {
    persistScene(scene)
  }, [scene])

  useEffect(() => {
    function handlePopState() {
      setPath(getNormalizedPath())
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    updateDocumentMetadata(route)
  }, [route])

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

  function navigateTo(href: string) {
    const nextUrl = new URL(href, window.location.origin)
    window.history.pushState({}, '', nextUrl.pathname)
    setPath(getNormalizedPath())
    window.scrollTo({ top: 0 })
  }

  function handleInternalNavigation(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return
    }

    const nextUrl = new URL(href, window.location.origin)
    if (nextUrl.origin !== window.location.origin) {
      return
    }

    event.preventDefault()
    navigateTo(nextUrl.pathname)
  }

  if (route.name === 'blog') {
    return (
      <div className="app-shell app-shell--blog">
        <BlogIndex onNavigate={handleInternalNavigation} />
      </div>
    )
  }

  if (route.name === 'blog-post') {
    const post = findBlogPost(route.slug)

    return (
      <div className="app-shell app-shell--blog">
        {post ? (
          <BlogPostPage onNavigate={handleInternalNavigation} post={post} />
        ) : (
          <BlogNotFound onNavigate={handleInternalNavigation} slug={route.slug} />
        )}
      </div>
    )
  }

  if (route.name === 'not-found') {
    return (
      <div className="app-shell app-shell--blog">
        <BlogNotFound onNavigate={handleInternalNavigation} slug={route.slug} />
      </div>
    )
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
          onNavigate={handleInternalNavigation}
        />
      </main>
    </div>
  )
}

function getNormalizedPath() {
  const pathname = window.location.pathname || '/'
  if (pathname === '/') {
    return pathname
  }

  return pathname.replace(/\/+$/, '')
}

function resolveRoute(path: string): AppRoute {
  if (path === '/') {
    return { name: 'home', path }
  }

  if (path === '/blog') {
    return { name: 'blog', path }
  }

  if (path.startsWith('/blog/')) {
    const slug = safeDecodeURIComponent(path.slice('/blog/'.length))
    if (!slug) {
      return {
        name: 'not-found',
        path,
      }
    }

    return {
      name: 'blog-post',
      path,
      slug,
    }
  }

  return {
    name: 'not-found',
    path,
    slug: path.replace(/^\//, ''),
  }
}

function safeDecodeURIComponent(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return null
  }
}

function updateDocumentMetadata(route: AppRoute) {
  const path = route.path === '/' ? '/' : route.path
  const url = `${SITE_URL}${path === '/' ? '/' : path}`

  if (route.name === 'blog') {
    setPageMetadata({
      title: 'GitCanvas Blog｜中文 Git 学习笔记',
      description:
        'GitCanvas Blog 用中文解释 Git 初学者最常遇到的问题：git status、git add、暂存区、分支和合并。',
      url,
    })
    return
  }

  if (route.name === 'blog-post') {
    const post = findBlogPost(route.slug)
    if (post) {
      setPageMetadata({
        title: `${post.title}｜GitCanvas Blog`,
        description: post.description,
        url,
      })
      return
    }
  }

  if (route.name === 'not-found') {
    setPageMetadata({
      title: '页面未找到｜GitCanvas',
      description: '这个 GitCanvas 页面暂时不存在，你可以回到主页或查看中文 Git 学习笔记。',
      url,
    })
    return
  }

  setPageMetadata({
    title: 'GitCanvas｜中文 Git 可视化学习工具',
    description:
      'GitCanvas 是面向初学者的中文 Git 可视化学习工具。通过浏览器里的命令模拟器和分支图，理解工作区、暂存区、提交、分支、合并与 stash。',
    url: `${SITE_URL}/`,
  })
}

function setPageMetadata({
  title,
  description,
  url,
}: {
  title: string
  description: string
  url: string
}) {
  document.title = title
  setMeta('name', 'description', description)
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:url', url)
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (canonical) {
    canonical.href = url
  }
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  const element = document.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (element) {
    element.content = content
  }
}

export default App
