export const HELP_LINES = [
  'Core Git: git init, git status, git add <path|.>, git commit -m "msg"',
  'Refs: git branch [name], git switch <name>, git checkout <name|commit>, git tag <name>',
  'History: git log, git show [ref], git diff [--staged], git merge <branch>, git reset --hard <ref>',
  'Safety: git stash [push|list|apply|pop], git rm <path>, git clean -n|-fd, git cherry-pick <ref>, git revert <ref>',
  'Learning helpers: touch <file>, edit <file>, rm <file>, clear, help',
]

export const INITIAL_BANNER = [
  'GitCanvas // ASCII Lab',
  'Type `git init` to start, or click the demo macro to preload a branching story.',
  'This prototype simulates Git semantics in the browser so every meaningful command can be visualized.',
]
