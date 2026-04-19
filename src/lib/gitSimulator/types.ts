export type TerminalLineKind = 'input' | 'output' | 'system' | 'error' | 'hint'

export interface TerminalLine {
  id: string
  kind: TerminalLineKind
  text: string
}

export type WorkingChangeStatus = 'untracked' | 'modified' | 'deleted'
export type StagedChangeStatus = 'added' | 'modified' | 'deleted'

export interface WorkingChange {
  path: string
  status: WorkingChangeStatus
}

export interface BranchRef {
  name: string
  target: string | null
  lane: number
}

export interface CommitNode {
  id: string
  shortId: string
  message: string
  parents: string[]
  lane: number
  branch: string
  index: number
  files: Record<string, number>
}

export interface StashEntry {
  id: string
  message: string
  branch: string | null
  baseCommitId: string | null
  staging: Record<string, StagedChangeStatus>
  workingTree: WorkingChange[]
}

export interface GitScene {
  initialized: boolean
  head: {
    mode: 'branch' | 'detached'
    value: string | null
  }
  currentBranch: string | null
  branches: Record<string, BranchRef>
  commits: CommitNode[]
  workingTree: WorkingChange[]
  staging: Record<string, StagedChangeStatus>
  tags: Record<string, string>
  stashes: StashEntry[]
  terminal: TerminalLine[]
  commandHistory: string[]
  nextCommitNumber: number
  nextLineNumber: number
  nextLane: number
  nextStashNumber: number
}

export interface CreateCommitOptions {
  message: string
  parents: string[]
  snapshot: Record<string, number>
  lane: number
  branch: string
}

export interface FileDiffEntry {
  path: string
  status: 'added' | 'modified' | 'deleted'
  beforeVersion: number | null
  afterVersion: number | null
}
