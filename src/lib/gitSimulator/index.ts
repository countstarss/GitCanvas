import { HELP_LINES, INITIAL_BANNER } from './constants'
import { handleGitCommand } from './commands'
import { handleWorkspaceMutation } from './commands/worktree'
import { pushLine, tokenize } from './helpers'
import { type GitScene } from './types'

export * from './types'
export { getHeadCommitId, getHeadLabel, getHeadSnapshot } from './selectors'

export function createInitialScene(): GitScene {
  const scene: GitScene = {
    initialized: false,
    head: {
      mode: 'branch',
      value: null,
    },
    currentBranch: null,
    branches: {},
    commits: [],
    workingTree: [],
    staging: {},
    tags: {},
    stashes: [],
    terminal: [],
    commandHistory: [],
    nextCommitNumber: 1,
    nextLineNumber: 1,
    nextLane: 0,
    nextStashNumber: 1,
  }

  INITIAL_BANNER.forEach((line, index) => {
    pushLine(scene, index === 0 ? 'system' : 'hint', line)
  })

  return scene
}

export function executeBatch(scene: GitScene, commands: string[]) {
  return commands.reduce((draft, command) => executeCommand(draft, command), scene)
}

export function executeCommand(scene: GitScene, rawInput: string): GitScene {
  const trimmed = rawInput.trim()

  if (!trimmed) {
    return scene
  }

  const next = structuredClone(scene) as GitScene
  pushLine(next, 'input', `$ ${trimmed}`)
  next.commandHistory.push(trimmed)

  const tokens = tokenize(trimmed)
  const [command, ...args] = tokens

  if (!command) {
    return next
  }

  switch (command) {
    case 'help':
      HELP_LINES.forEach((line) => pushLine(next, 'hint', line))
      return next
    case 'clear':
      next.terminal = []
      INITIAL_BANNER.forEach((line, index) => {
        pushLine(next, index === 0 ? 'system' : 'hint', line)
      })
      pushLine(next, 'system', 'Terminal cleared. Repository state preserved.')
      return next
    case 'touch':
    case 'edit':
      handleWorkspaceMutation(next, args, 'edit')
      return next
    case 'rm':
      handleWorkspaceMutation(next, args, 'delete')
      return next
    case 'git':
      handleGitCommand(next, args)
      return next
    default:
      pushLine(
        next,
        'error',
        `Unknown command: ${command}. Try \`help\` for the supported GitCanvas vocabulary.`,
      )
      return next
  }
}
