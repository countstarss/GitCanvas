import type { GitScene } from '../types'
import { pushLine } from '../helpers'
import {
  handleCherryPick,
  handleCommit,
  handleMerge,
  handleReset,
  handleRevert,
} from './commits'
import { handleBranch, handleCheckout, handleLog, handleSwitch, handleTag } from './refs'
import {
  handleAdd,
  handleClean,
  handleDiff,
  handleGitRm,
  handleInit,
  handleRestore,
  handleShow,
  handleStatus,
} from './worktree'
import { handleStash } from './stash'

export function handleGitCommand(scene: GitScene, args: string[]) {
  const [subcommand, ...rest] = args

  if (!subcommand) {
    pushLine(scene, 'error', 'Git needs a subcommand. Try `git status` or `help`.')
    return
  }

  switch (subcommand) {
    case 'init':
      handleInit(scene, rest)
      return
    case 'status':
      handleStatus(scene)
      return
    case 'add':
      handleAdd(scene, rest)
      return
    case 'restore':
      handleRestore(scene, rest)
      return
    case 'diff':
      handleDiff(scene, rest)
      return
    case 'show':
      handleShow(scene, rest)
      return
    case 'commit':
      handleCommit(scene, rest)
      return
    case 'branch':
      handleBranch(scene, rest)
      return
    case 'switch':
      handleSwitch(scene, rest)
      return
    case 'checkout':
      handleCheckout(scene, rest)
      return
    case 'merge':
      handleMerge(scene, rest)
      return
    case 'stash':
      handleStash(scene, rest)
      return
    case 'rm':
      handleGitRm(scene, rest)
      return
    case 'clean':
      handleClean(scene, rest)
      return
    case 'cherry-pick':
      handleCherryPick(scene, rest)
      return
    case 'revert':
      handleRevert(scene, rest)
      return
    case 'reset':
      handleReset(scene, rest)
      return
    case 'tag':
      handleTag(scene, rest)
      return
    case 'log':
      handleLog(scene)
      return
    default:
      pushLine(
        scene,
        'error',
        `Unsupported Git subcommand: ${subcommand}. This MVP focuses on visualizable learning flows.`,
      )
  }
}
