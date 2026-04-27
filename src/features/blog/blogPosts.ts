export type MarkdownBlock =
  | {
      type: 'heading'
      level: 2 | 3
      text: string
    }
  | {
      type: 'paragraph'
      text: string
    }
  | {
      type: 'list'
      items: string[]
    }
  | {
      type: 'code'
      language: string
      code: string
    }

export interface BlogPost {
  slug: string
  title: string
  description: string
  publishedAt: string
  readMinutes: number
  tags: string[]
  heroCommand: string
  blocks: MarkdownBlock[]
}

interface BlogFrontmatter {
  title: string
  description: string
  publishedAt: string
  readMinutes: number
  tags: string[]
  heroCommand: string
}

const markdownModules = import.meta.glob<string>('../../content/blog/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

export const BLOG_POSTS: BlogPost[] = Object.entries(markdownModules)
  .map(([path, markdown]) => parseBlogPost(path, markdown))
  .filter((post): post is BlogPost => post !== null)
  .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))

export function findBlogPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug) ?? null
}

function parseBlogPost(path: string, markdown: string): BlogPost | null {
  const slug = getSlugFromPath(path)
  if (!slug) {
    return null
  }

  const parsed = splitFrontmatter(markdown)
  if (!parsed) {
    return null
  }

  const frontmatter = parseFrontmatter(parsed.frontmatter)
  if (!frontmatter) {
    return null
  }

  const blocks = parseMarkdownBlocks(parsed.body)
  if (!blocks.length) {
    return null
  }

  return {
    slug,
    ...frontmatter,
    blocks,
  }
}

function getSlugFromPath(path: string) {
  const fileName = path.split('/').pop()?.replace(/\.md$/, '') ?? ''
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fileName) ? fileName : null
}

function splitFrontmatter(markdown: string) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) {
    return null
  }

  return {
    frontmatter: match[1] ?? '',
    body: match[2]?.trim() ?? '',
  }
}

function parseFrontmatter(source: string): BlogFrontmatter | null {
  const data = new Map<string, string>()

  source.split('\n').forEach((line) => {
    const match = line.match(/^([A-Za-z][A-Za-z0-9]*):\s*(.*)$/)
    if (!match) {
      return
    }

    data.set(match[1] ?? '', stripQuotes(match[2] ?? ''))
  })

  const title = data.get('title')?.trim() ?? ''
  const description = data.get('description')?.trim() ?? ''
  const publishedAt = data.get('publishedAt')?.trim() ?? ''
  const readMinutes = Number.parseInt(data.get('readMinutes') ?? '', 10)
  const tags = parseTags(data.get('tags') ?? '')
  const heroCommand = data.get('heroCommand')?.trim() ?? ''

  if (
    !title ||
    !description ||
    !/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) ||
    !Number.isInteger(readMinutes) ||
    readMinutes <= 0 ||
    !tags.length ||
    !heroCommand
  ) {
    return null
  }

  return {
    title,
    description,
    publishedAt,
    readMinutes,
    tags,
    heroCommand,
  }
}

function stripQuotes(value: string) {
  return value.trim().replace(/^['"]|['"]$/g, '')
}

function parseTags(value: string) {
  return value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = []
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  let index = 0

  while (index < lines.length) {
    const line = lines[index] ?? ''

    if (!line.trim()) {
      index += 1
      continue
    }

    if (line.startsWith('```')) {
      const language = line.slice(3).trim()
      const codeLines: string[] = []
      index += 1

      while (index < lines.length && !(lines[index] ?? '').startsWith('```')) {
        codeLines.push(lines[index] ?? '')
        index += 1
      }

      if (index < lines.length) {
        index += 1
      }

      const code = codeLines.join('\n').trim()
      if (code) {
        blocks.push({ type: 'code', language, code })
      }
      continue
    }

    const headingMatch = line.match(/^(#{2,3})\s+(.+)$/)
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1]?.length === 3 ? 3 : 2,
        text: headingMatch[2]?.trim() ?? '',
      })
      index += 1
      continue
    }

    if (line.startsWith('- ')) {
      const items: string[] = []
      while (index < lines.length && (lines[index] ?? '').startsWith('- ')) {
        items.push((lines[index] ?? '').slice(2).trim())
        index += 1
      }

      if (items.length) {
        blocks.push({ type: 'list', items })
      }
      continue
    }

    const paragraphLines: string[] = []
    while (
      index < lines.length &&
      (lines[index] ?? '').trim() &&
      !(lines[index] ?? '').startsWith('```') &&
      !(lines[index] ?? '').match(/^(#{2,3})\s+/) &&
      !(lines[index] ?? '').startsWith('- ')
    ) {
      paragraphLines.push((lines[index] ?? '').trim())
      index += 1
    }

    const text = paragraphLines.join(' ')
    if (text) {
      blocks.push({ type: 'paragraph', text })
    }
  }

  return blocks.filter((block) => {
    if (block.type === 'heading' || block.type === 'paragraph') {
      return Boolean(block.text)
    }

    if (block.type === 'list') {
      return block.items.length > 0
    }

    return Boolean(block.code)
  })
}
