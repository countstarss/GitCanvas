import type { MouseEvent, ReactNode } from 'react'
import { BLOG_POSTS, type BlogPost, type MarkdownBlock } from './blogPosts'

interface BlogLinkProps {
  href: string
  children: ReactNode
  className?: string
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void
}

interface BlogIndexProps {
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void
}

interface BlogPostPageProps extends BlogIndexProps {
  post: BlogPost
}

interface BlogNotFoundProps extends BlogIndexProps {
  slug?: string
}

function BlogLink({ href, children, className, onNavigate }: BlogLinkProps) {
  return (
    <a className={className} href={href} onClick={(event) => onNavigate(event, href)}>
      {children}
    </a>
  )
}

function BlogFrame({ children, onNavigate }: BlogIndexProps & { children: ReactNode }) {
  return (
    <div className="blog-shell">
      <header className="blog-topbar">
        <BlogLink className="blog-brand" href="/" onNavigate={onNavigate}>
          GitCanvas
        </BlogLink>
        <nav aria-label="Blog navigation" className="blog-nav">
          <BlogLink href="/" onNavigate={onNavigate}>
            Home
          </BlogLink>
          <BlogLink href="/blog" onNavigate={onNavigate}>
            Blog
          </BlogLink>
        </nav>
      </header>
      {children}
    </div>
  )
}

export function BlogIndex({ onNavigate }: BlogIndexProps) {
  return (
    <BlogFrame onNavigate={onNavigate}>
      <main className="blog-layout">
        <section className="blog-hero" aria-labelledby="blog-title">
          <p className="eyebrow">GitCanvas Blog</p>
          <h1 id="blog-title">中文 Git 学习笔记</h1>
          <p>
            这里整理 GitCanvas 的核心学习路径：先看懂状态，再学会暂存和提交，最后用分支安全地练习协作流程。
          </p>
        </section>

        <section aria-label="Blog posts" className="blog-list">
          {BLOG_POSTS.map((post) => (
            <article className="blog-card" key={post.slug}>
              <div className="blog-card-meta">
                <span>{post.publishedAt}</span>
                <span>{post.readMinutes} min read</span>
              </div>
              <h2>
                <BlogLink href={`/blog/${post.slug}`} onNavigate={onNavigate}>
                  {post.title}
                </BlogLink>
              </h2>
              <p>{post.description}</p>
              <div className="blog-tags" aria-label="Tags">
                {post.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </section>
      </main>
    </BlogFrame>
  )
}

export function BlogPostPage({ post, onNavigate }: BlogPostPageProps) {
  return (
    <BlogFrame onNavigate={onNavigate}>
      <main className="blog-layout blog-layout--article">
        <article className="blog-article">
          <BlogLink className="blog-back-link" href="/blog" onNavigate={onNavigate}>
            Back to Blog
          </BlogLink>

          <header className="blog-article-head">
            <p className="eyebrow">GitCanvas Guide</p>
            <h1>{post.title}</h1>
            <p>{post.description}</p>
            <div className="blog-card-meta">
              <span>{post.publishedAt}</span>
              <span>{post.readMinutes} min read</span>
            </div>
          </header>

          <pre className="blog-command" aria-label="Primary command">
            <code>{post.heroCommand}</code>
          </pre>

          <div className="blog-article-body">
            {post.blocks.map((block, index) => (
              <MarkdownBlockView block={block} key={`${block.type}-${index}`} />
            ))}
          </div>
        </article>
      </main>
    </BlogFrame>
  )
}

function MarkdownBlockView({ block }: { block: MarkdownBlock }) {
  if (block.type === 'heading') {
    const Heading = block.level === 3 ? 'h3' : 'h2'
    return <Heading>{block.text}</Heading>
  }

  if (block.type === 'list') {
    return (
      <ul>
        {block.items.map((item) => (
          <li key={item}>
            <InlineMarkdownText text={item} />
          </li>
        ))}
      </ul>
    )
  }

  if (block.type === 'code') {
    return (
      <pre className="blog-command">
        <code>{block.code}</code>
      </pre>
    )
  }

  return (
    <p>
      <InlineMarkdownText text={block.text} />
    </p>
  )
}

function InlineMarkdownText({ text }: { text: string }) {
  return text
    .split(/(`[^`]+`)/g)
    .filter(Boolean)
    .map((part, index) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return <code key={`${part}-${index}`}>{part.slice(1, -1)}</code>
      }

      return <span key={`${part}-${index}`}>{part}</span>
    })
}

export function BlogNotFound({ slug, onNavigate }: BlogNotFoundProps) {
  return (
    <BlogFrame onNavigate={onNavigate}>
      <main className="blog-layout">
        <section className="blog-hero">
          <p className="eyebrow">404</p>
          <h1>没有找到这篇文章</h1>
          <p>{slug ? `路径 /blog/${slug} 暂时没有对应文章。` : '这个 Blog 路径暂时没有内容。'}</p>
          <div className="blog-cta-row">
            <BlogLink className="blog-cta" href="/blog" onNavigate={onNavigate}>
              查看 Blog 列表
            </BlogLink>
            <BlogLink className="blog-cta blog-cta--secondary" href="/" onNavigate={onNavigate}>
              回到主页
            </BlogLink>
          </div>
        </section>
      </main>
    </BlogFrame>
  )
}
