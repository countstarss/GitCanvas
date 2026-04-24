export type GitGuideLevel = '初级' | '中级' | '高级'

export interface GitGuideCommand {
  command: string
  explanation: string
}

export interface GitGuideSection {
  id: string
  level: GitGuideLevel
  title: string
  summary: string
  keywords: string[]
  concepts: string[]
  commands: GitGuideCommand[]
  tips: string[]
}

export const GUIDE_LEVELS: GitGuideLevel[] = ['初级', '中级', '高级']

export const GIT_GUIDE_SECTIONS: GitGuideSection[] = [
  {
    id: 'mental-model',
    level: '初级',
    title: 'Git 的四个区域：工作区、暂存区、本地仓库、远程仓库',
    summary:
      '先把 Git 想成一个分层的记录系统：你在工作区改文件，用 git add 把想提交的改动放进暂存区，用 git commit 写入本地仓库，再用 git push 同步到远程仓库。',
    keywords: ['工作区', '暂存区', '本地仓库', '远程仓库', 'git add', 'git commit', 'git push'],
    concepts: [
      '工作区：你正在编辑的真实文件，比如 README.md、src/App.tsx。',
      '暂存区：下一次提交的清单。只放进暂存区的改动才会进入 commit。',
      '本地仓库：你电脑里的提交历史，可以离线查看、切换、撤销。',
      '远程仓库：GitHub、GitLab 等服务器上的共享版本。',
    ],
    commands: [
      {
        command: 'git status',
        explanation: '查看当前仓库状态：哪些文件被修改、哪些已经暂存、当前在哪个分支。',
      },
      {
        command: 'git add README.md',
        explanation: '把 README.md 的当前改动加入暂存区，准备进入下一次提交。',
      },
      {
        command: 'git commit -m "说明这次修改"',
        explanation: '把暂存区里的改动保存成一个提交。提交信息要写清楚“为什么改”。',
      },
      {
        command: 'git push',
        explanation: '把本地提交推送到远程仓库，让团队或云端也拥有这段历史。',
      },
    ],
    tips: [
      '初学时最重要的节奏是：先 git status，看清楚；再 git add，选择要提交的内容；最后 git commit，留下记录。',
      '一个提交最好表达一个完整的小目的，比如“添加登录按钮”或“修复空状态文案”。',
    ],
  },
  {
    id: 'init-and-status',
    level: '初级',
    title: '初始化仓库与查看状态',
    summary:
      '新项目需要先初始化仓库，已有项目通常直接克隆。状态命令是 Git 里最常用的安全带，任何不确定的时候都可以先看状态。',
    keywords: ['初始化', '查看状态', 'git init', 'git status', 'git log'],
    concepts: [
      'git init 会在当前目录创建 .git 文件夹，Git 的历史和配置都保存在里面。',
      'git status 不会修改任何内容，适合在每一步操作前后确认结果。',
      'git log 用来查看提交历史；--oneline 会让历史更紧凑。',
    ],
    commands: [
      {
        command: 'git init',
        explanation: '把当前文件夹变成一个 Git 仓库。通常只需要在项目开始时执行一次。',
      },
      {
        command: 'git status',
        explanation: '查看当前分支、暂存区、工作区变化，以及 Git 给出的下一步建议。',
      },
      {
        command: 'git log --oneline',
        explanation: '用一行显示一个提交，方便快速浏览历史。',
      },
      {
        command: 'git log --oneline --graph --decorate --all',
        explanation: '用文字图显示分支、合并和标签，是理解历史结构的常用命令。',
      },
    ],
    tips: [
      '如果终端提示 “not a git repository”，说明当前目录不是 Git 仓库，先确认路径是否正确。',
      '不要手动删除 .git 文件夹，除非你明确想丢掉这个项目的全部 Git 历史。',
    ],
  },
  {
    id: 'stage-and-commit',
    level: '初级',
    title: '修改文件、暂存改动与提交',
    summary:
      '提交是 Git 的核心动作。你可以把它理解成给项目拍一张带说明的快照，之后可以回看、比较、回退或分享。',
    keywords: ['提交', '暂存', '修改文件', 'git add', 'git commit', 'git diff'],
    concepts: [
      'git diff 看工作区和暂存区之间的差异，帮助你确认还没加入暂存区的内容。',
      'git diff --staged 看暂存区和上一次提交之间的差异，帮助你确认下一次 commit 会包含什么。',
      'git add . 会暂存当前目录下所有变化，方便但要先确认没有误加文件。',
    ],
    commands: [
      {
        command: 'git diff',
        explanation: '查看尚未暂存的改动，适合在 git add 之前检查。',
      },
      {
        command: 'git add .',
        explanation: '暂存当前目录下所有新增、修改、删除的文件。',
      },
      {
        command: 'git diff --staged',
        explanation: '查看已经暂存、即将被提交的内容。',
      },
      {
        command: 'git commit -m "add git guide"',
        explanation: '提交暂存区内容，并写一条简短的提交说明。',
      },
      {
        command: 'git commit --amend',
        explanation: '修改最近一次提交，常用于补一个漏掉的文件或改提交信息。已推送到共享分支后要谨慎使用。',
      },
    ],
    tips: [
      '提交信息建议使用动词开头，例如 add、fix、update、remove。',
      '如果 git commit 后提示 “nothing to commit”，通常是因为还没有 git add，或没有实际改动。',
    ],
  },
  {
    id: 'branch-create-switch',
    level: '初级',
    title: '创建分支与切换分支',
    summary:
      '分支让你在不影响主线的情况下尝试新功能。创建分支后切过去，在分支上提交；确认没问题后再合并回主分支。',
    keywords: ['创建分支', '切换分支', '新建分支', 'git branch', 'git switch', 'feature branch'],
    concepts: [
      '分支本质上是指向某个提交的名字，比如 main、feature/login。',
      'HEAD 表示你当前所在的位置。通常 HEAD 会跟着当前分支移动。',
      '功能开发建议开新分支，避免直接在 main 上实验。',
    ],
    commands: [
      {
        command: 'git branch',
        explanation: '列出本地分支，带 * 的分支是当前分支。',
      },
      {
        command: 'git branch feature/login',
        explanation: '基于当前提交创建一个叫 feature/login 的新分支，但不会自动切过去。',
      },
      {
        command: 'git switch feature/login',
        explanation: '切换到已经存在的 feature/login 分支。',
      },
      {
        command: 'git switch -c feature/login',
        explanation: '创建并立即切换到 feature/login。初学者最常用这一条来创建分支。',
      },
      {
        command: 'git branch -d feature/login',
        explanation: '删除已经合并过的本地分支。没有合并时 Git 会阻止你删除。',
      },
    ],
    tips: [
      '常见命名：feature/xxx 表示新功能，fix/xxx 表示修复，chore/xxx 表示杂项维护。',
      '切换分支前先 git status，确保工作区没有未保存的冲突改动。',
    ],
  },
  {
    id: 'remote-basics',
    level: '初级',
    title: '克隆、拉取与推送远程仓库',
    summary:
      '远程仓库用于备份和协作。日常流程通常是 clone 获取项目，pull 同步别人的更新，push 上传自己的提交。',
    keywords: ['克隆', '拉取', '推送', '远程仓库', 'git clone', 'git pull', 'git push', 'origin'],
    concepts: [
      'origin 是默认远程仓库名，不是特殊服务器，只是一个常见别名。',
      'clone 会自动下载代码、历史和远程地址。',
      'pull 约等于 fetch + merge：先取远程变化，再合并到当前分支。',
    ],
    commands: [
      {
        command: 'git clone https://github.com/user/repo.git',
        explanation: '下载远程仓库到本地，并自动设置 origin。',
      },
      {
        command: 'git remote -v',
        explanation: '查看远程仓库地址，确认 push 和 fetch 的目标。',
      },
      {
        command: 'git pull',
        explanation: '把远程当前分支的最新提交拉下来并合并。',
      },
      {
        command: 'git push -u origin feature/login',
        explanation: '第一次推送新分支到 origin，并建立上游关系；之后可直接 git push。',
      },
      {
        command: 'git fetch --all',
        explanation: '只下载远程引用和提交，不自动合并，适合先观察远程变化。',
      },
    ],
    tips: [
      '多人协作前先 git pull 或 git fetch，减少推送时发生冲突的概率。',
      '如果 push 被拒绝，通常说明远程有你本地没有的提交，先拉取并处理冲突。',
    ],
  },
  {
    id: 'merge-conflicts',
    level: '中级',
    title: '合并分支与解决冲突',
    summary:
      '合并会把另一个分支的提交带到当前分支。当两边修改了同一段内容时，Git 无法自动判断，就会产生冲突，需要人工选择最终内容。',
    keywords: ['合并', '解决冲突', '冲突', 'git merge', 'merge conflict'],
    concepts: [
      '执行 git merge 前，先确认你站在“接收改动”的分支上。',
      '冲突文件里会出现 <<<<<<<、=======、>>>>>>> 标记，表示两边不同的版本。',
      '解决冲突后要 git add 冲突文件，再 commit 完成合并。',
    ],
    commands: [
      {
        command: 'git switch main',
        explanation: '切到主分支，准备把功能分支合并进来。',
      },
      {
        command: 'git merge feature/login',
        explanation: '把 feature/login 的提交合并到当前 main 分支。',
      },
      {
        command: 'git status',
        explanation: '冲突时查看哪些文件需要处理，Git 会列出 unmerged paths。',
      },
      {
        command: 'git add src/App.tsx',
        explanation: '解决冲突并保存文件后，把该文件标记为已解决。',
      },
      {
        command: 'git merge --abort',
        explanation: '放弃本次合并，回到合并前状态。适合发现合错分支或冲突太大时使用。',
      },
    ],
    tips: [
      '合并前先运行测试，合并后再运行一次，确认两边改动组合后仍然可用。',
      '冲突不是错误，只是 Git 需要你告诉它最终文件应该长什么样。',
    ],
  },
  {
    id: 'undo-restore',
    level: '中级',
    title: '撤销修改、恢复文件与反做提交',
    summary:
      '撤销操作要先判断改动处在哪个阶段：工作区、暂存区、已提交但未推送、还是已经推送给别人。阶段不同，安全做法不同。',
    keywords: ['撤销', '恢复文件', '反做提交', 'git restore', 'git reset', 'git revert'],
    concepts: [
      'restore 更适合撤销文件内容或取消暂存，语义清晰。',
      'reset 会移动分支指针，适合整理本地未共享历史。',
      'revert 会创建一个新的反向提交，适合撤销已经推送的公共提交。',
    ],
    commands: [
      {
        command: 'git restore README.md',
        explanation: '丢弃 README.md 在工作区的未暂存修改，恢复到最近一次提交或暂存版本。',
      },
      {
        command: 'git restore --staged README.md',
        explanation: '把 README.md 从暂存区拿出来，但保留工作区内容。',
      },
      {
        command: 'git reset --soft HEAD~1',
        explanation: '撤销最近一次提交，但保留改动在暂存区，适合重写提交信息或补文件。',
      },
      {
        command: 'git reset --mixed HEAD~1',
        explanation: '撤销最近一次提交，保留改动在工作区但取消暂存。--mixed 是 reset 默认模式。',
      },
      {
        command: 'git revert <commit>',
        explanation: '新增一个提交来抵消指定提交的改动，适合公共分支。',
      },
    ],
    tips: [
      '看到 --hard 一定慢一点，因为它会丢弃工作区改动。',
      '已经 push 到共享分支的提交，优先用 git revert，不要随便 reset 后强推。',
    ],
  },
  {
    id: 'stash',
    level: '中级',
    title: '临时保存工作：stash',
    summary:
      'stash 像一个临时抽屉：当你改到一半，需要切分支或拉代码，但暂时不想提交，就可以先把改动收起来。',
    keywords: ['临时保存', 'stash', 'git stash', 'git stash pop', 'git stash apply'],
    concepts: [
      'stash 默认保存已跟踪文件的修改和暂存状态。',
      'pop 会应用最近的 stash 并从列表删除；apply 只应用但保留记录。',
      'stash 不是长期备份，重要工作最好尽快变成 commit。',
    ],
    commands: [
      {
        command: 'git stash',
        explanation: '保存当前未提交改动，并把工作区恢复干净。',
      },
      {
        command: 'git stash push -m "login form half done"',
        explanation: '带说明地保存一次 stash，之后更容易识别。',
      },
      {
        command: 'git stash list',
        explanation: '查看所有临时保存的 stash。',
      },
      {
        command: 'git stash pop',
        explanation: '应用最近一次 stash，并把它从 stash 列表中移除。',
      },
      {
        command: 'git stash apply stash@{1}',
        explanation: '应用指定 stash，但不删除它。',
      },
    ],
    tips: [
      '切分支前如果 Git 提示本地修改会被覆盖，可以先 stash，再切分支。',
      '如果 stash pop 出现冲突，解决方式和 merge 冲突类似：编辑文件、git add、继续工作。',
    ],
  },
  {
    id: 'tags-release',
    level: '中级',
    title: '标签与发布点',
    summary:
      '标签用于给某个提交起一个稳定名字，常见于版本发布，例如 v1.0.0。分支会移动，标签通常不移动。',
    keywords: ['标签', '发布', '版本', 'git tag', 'release'],
    concepts: [
      '轻量标签只是一个名字；附注标签包含作者、日期和说明，更适合正式发布。',
      '标签默认不会随 git push 一起推送，需要单独 push。',
      '发布版本时，标签应该指向已经测试通过的提交。',
    ],
    commands: [
      {
        command: 'git tag',
        explanation: '列出本地所有标签。',
      },
      {
        command: 'git tag v1.0.0',
        explanation: '给当前提交创建一个轻量标签。',
      },
      {
        command: 'git tag -a v1.0.0 -m "first stable release"',
        explanation: '创建附注标签，推荐用于正式发布。',
      },
      {
        command: 'git push origin v1.0.0',
        explanation: '把指定标签推送到远程仓库。',
      },
      {
        command: 'git tag -d v1.0.0',
        explanation: '删除本地标签。远程标签还需要 git push origin :refs/tags/v1.0.0 删除。',
      },
    ],
    tips: [
      '版本号常用语义化版本：MAJOR.MINOR.PATCH，例如 v2.3.1。',
      '不要随意移动已经发布的标签，别人可能已经基于它部署或排查问题。',
    ],
  },
  {
    id: 'inspect-history',
    level: '中级',
    title: '查看历史、比较差异与定位改动来源',
    summary:
      '会看历史，才会真正会用 Git。log、show、diff、blame 能帮助你回答：谁改了、改了什么、为什么改、两个版本差在哪里。',
    keywords: ['查看历史', '比较差异', '定位问题', 'git log', 'git show', 'git diff', 'git blame'],
    concepts: [
      'commit hash 是提交的唯一编号，命令里通常写前 7 到 12 位就够了。',
      'ref 可以是分支名、标签名、HEAD、HEAD~1，也可以是 commit hash。',
      'diff 的方向很重要：git diff A B 表示从 A 到 B 的变化。',
    ],
    commands: [
      {
        command: 'git show <commit>',
        explanation: '查看某个提交的说明、作者、时间和具体改动。',
      },
      {
        command: 'git diff main..feature/login',
        explanation: '比较 main 和 feature/login 之间的差异。',
      },
      {
        command: 'git log -- README.md',
        explanation: '只查看 README.md 相关的提交历史。',
      },
      {
        command: 'git blame README.md',
        explanation: '查看文件每一行最后由哪个提交修改，适合追溯上下文。',
      },
      {
        command: 'git log -S "createBranch"',
        explanation: '搜索历史里引入或删除某段文本的提交。',
      },
    ],
    tips: [
      'blame 不是甩锅工具，它更像地图：带你找到当时改动的背景。',
      '排查 bug 时，先找到可疑提交，再用 git show 看当时的真实改动。',
    ],
  },
  {
    id: 'rebase',
    level: '高级',
    title: 'Rebase：整理提交历史',
    summary:
      'rebase 会把当前分支的提交搬到另一个基底上，让历史更像一条直线。它适合整理个人分支，不适合随意改写多人共享分支。',
    keywords: ['rebase', '变基', '整理提交', '线性历史', 'git rebase'],
    concepts: [
      'merge 保留分叉和合并记录；rebase 改写提交，让它们像从新基底上重新提交过。',
      'rebase 过程中如果冲突，需要解决冲突、git add，然后 git rebase --continue。',
      'rebase 后提交 hash 会变化，因为提交历史被重写了。',
    ],
    commands: [
      {
        command: 'git fetch origin',
        explanation: '先获取远程最新状态，避免基于过期历史整理。',
      },
      {
        command: 'git switch feature/login',
        explanation: '切到要整理的个人功能分支。',
      },
      {
        command: 'git rebase origin/main',
        explanation: '把当前分支的提交移动到 origin/main 最新提交之后。',
      },
      {
        command: 'git rebase --continue',
        explanation: '解决冲突并 git add 后，继续 rebase 流程。',
      },
      {
        command: 'git rebase --abort',
        explanation: '放弃本次 rebase，回到开始前状态。',
      },
    ],
    tips: [
      '只 rebase 自己还没被别人依赖的分支。',
      'rebase 后如果需要更新远程个人分支，用 git push --force-with-lease，比 --force 更安全。',
    ],
  },
  {
    id: 'interactive-rebase',
    level: '高级',
    title: '交互式 Rebase：合并、改写、重排提交',
    summary:
      '交互式 rebase 用于把零散的本地提交整理成清晰历史。常见动作包括 pick、reword、squash、fixup、drop。',
    keywords: ['交互式 rebase', 'squash', 'fixup', '改提交信息', 'git rebase -i'],
    concepts: [
      'pick 保留提交；reword 修改提交信息；squash 把提交合到前一个提交并编辑信息。',
      'fixup 和 squash 类似，但通常丢弃被合并提交的提交信息。',
      'drop 会删除提交，使用前要确认该提交的改动不再需要。',
    ],
    commands: [
      {
        command: 'git rebase -i HEAD~3',
        explanation: '交互式整理最近 3 个提交。',
      },
      {
        command: 'git commit --fixup <commit>',
        explanation: '创建一个专门用于修补指定提交的 fixup 提交。',
      },
      {
        command: 'git rebase -i --autosquash main',
        explanation: '自动把 fixup/squash 提交排到对应提交旁边，方便整理历史。',
      },
      {
        command: 'git rebase --edit-todo',
        explanation: 'rebase 过程中重新编辑待办列表。',
      },
    ],
    tips: [
      '开 PR 前整理自己的提交，可以让 reviewer 更容易理解你的改动。',
      '不要为了“漂亮历史”牺牲可追踪性；重要决策应保留清楚的提交说明。',
    ],
  },
  {
    id: 'cherry-pick',
    level: '高级',
    title: 'Cherry-pick：挑选某个提交应用到当前分支',
    summary:
      'cherry-pick 适合把一个分支上的单个提交复制到另一个分支，比如把紧急修复从 main 带到 release 分支。',
    keywords: ['cherry-pick', '挑选提交', '热修复', 'git cherry-pick'],
    concepts: [
      'cherry-pick 会创建一个新提交，新提交内容相同但 hash 不同。',
      '如果一个提交依赖前面的提交，单独 cherry-pick 可能会冲突或缺上下文。',
      '连续挑多个提交时，要按原始顺序挑选。',
    ],
    commands: [
      {
        command: 'git cherry-pick <commit>',
        explanation: '把指定提交的改动应用到当前分支，并自动创建提交。',
      },
      {
        command: 'git cherry-pick -n <commit>',
        explanation: '只应用改动但不自动提交，适合还要调整或合并多个提交时使用。',
      },
      {
        command: 'git cherry-pick <oldest>^..<newest>',
        explanation: '按范围挑选一串连续提交，包含 oldest 到 newest。',
      },
      {
        command: 'git cherry-pick --abort',
        explanation: '冲突或选错时放弃本次 cherry-pick。',
      },
    ],
    tips: [
      'cherry-pick 前先 git log --oneline 找准提交，避免挑错。',
      '如果同一个改动未来还会通过 merge 带回来，要注意可能出现重复改动或冲突。',
    ],
  },
  {
    id: 'reflog-reset-hard',
    level: '高级',
    title: 'Reset 模式与 Reflog 救援',
    summary:
      'reset 可以移动分支指针，reflog 会记录 HEAD 曾经去过哪里。理解它们可以帮助你整理本地历史，也能在误操作后找回提交。',
    keywords: ['reset', 'reflog', 'hard reset', '找回提交', '误删恢复'],
    concepts: [
      '--soft 只移动分支指针，保留暂存区和工作区。',
      '--mixed 移动分支指针并重置暂存区，保留工作区。',
      '--hard 移动分支指针、重置暂存区、重置工作区，未保存改动会丢失。',
      'reflog 是本地记录，不会自动同步到远程。',
    ],
    commands: [
      {
        command: 'git reset --soft HEAD~1',
        explanation: '撤销最近一次提交，但让改动仍然保持暂存。',
      },
      {
        command: 'git reset --mixed HEAD~1',
        explanation: '撤销最近一次提交，并取消暂存，文件内容还在工作区。',
      },
      {
        command: 'git reset --hard HEAD~1',
        explanation: '彻底回到上一个提交，丢弃最近提交和工作区改动。执行前务必确认。',
      },
      {
        command: 'git reflog',
        explanation: '查看 HEAD 移动历史，用来找回刚才丢掉或看不见的提交。',
      },
      {
        command: 'git branch rescue <commit>',
        explanation: '给 reflog 里找到的提交创建救援分支，避免再次丢失。',
      },
    ],
    tips: [
      '误 reset 后先别继续乱操作，立刻 git reflog 找回之前的 HEAD。',
      '公共分支上优先用 revert；reset 更适合本地分支整理。',
    ],
  },
  {
    id: 'bisect',
    level: '高级',
    title: 'Bisect：二分定位引入问题的提交',
    summary:
      '当你只知道“以前是好的，现在坏了”，bisect 可以用二分搜索帮你找到第一个坏提交，尤其适合历史较长的项目。',
    keywords: ['bisect', '二分查找', '定位 bug', 'git bisect'],
    concepts: [
      '你需要告诉 Git 一个坏提交和一个好提交，Git 会不断切换到中间提交让你测试。',
      '每次测试后标记 good 或 bad，直到 Git 找到第一个坏提交。',
      '结束后一定 git bisect reset 回到开始前的分支。',
    ],
    commands: [
      {
        command: 'git bisect start',
        explanation: '开始二分定位。',
      },
      {
        command: 'git bisect bad',
        explanation: '标记当前提交是坏的。通常在最新版本上执行。',
      },
      {
        command: 'git bisect good v1.2.0',
        explanation: '标记某个已知好版本作为边界。',
      },
      {
        command: 'git bisect run npm test',
        explanation: '用自动测试判断 good/bad，测试命令退出码 0 表示 good，非 0 表示 bad。',
      },
      {
        command: 'git bisect reset',
        explanation: '结束 bisect，回到开始前的位置。',
      },
    ],
    tips: [
      '如果测试需要手动操作，每轮测试完执行 git bisect good 或 git bisect bad。',
      '找到坏提交后用 git show 查看具体改动，再决定 revert、修复或继续调查。',
    ],
  },
  {
    id: 'team-workflow',
    level: '高级',
    title: '团队工作流：从功能分支到 Pull Request',
    summary:
      '成熟的 Git 工作流关注可读历史、清晰评审、可回滚发布。核心是：小分支、小提交、频繁同步、自动测试、明确合并策略。',
    keywords: ['团队协作', 'Pull Request', 'PR', '工作流', 'feature branch', 'code review'],
    concepts: [
      'main 保持可发布；功能在独立分支开发；通过 PR 评审和 CI 后合并。',
      '小提交让 review 更轻松，小 PR 让风险更可控。',
      '合并策略常见三种：merge commit、squash merge、rebase merge。团队应统一约定。',
    ],
    commands: [
      {
        command: 'git switch -c feature/git-guide',
        explanation: '从当前主线创建一个功能分支。',
      },
      {
        command: 'git fetch origin && git rebase origin/main',
        explanation: '在个人分支上同步主线最新变化，减少最终合并冲突。',
      },
      {
        command: 'git push -u origin feature/git-guide',
        explanation: '推送功能分支到远程，之后可以打开 Pull Request。',
      },
      {
        command: 'git branch --merged',
        explanation: '查看已经合并到当前分支的本地分支，适合清理旧分支前确认。',
      },
      {
        command: 'git push origin --delete feature/git-guide',
        explanation: 'PR 合并后删除远程功能分支。',
      },
    ],
    tips: [
      'PR 描述建议包含：做了什么、为什么做、如何验证、有没有风险。',
      '团队约定比个人偏好重要。先统一流程，再追求历史是否“最漂亮”。',
    ],
  },
]

export function searchGitGuide(query: string) {
  const terms = normalizeSearchQuery(query)

  if (!terms.length) {
    return GIT_GUIDE_SECTIONS
  }

  return GIT_GUIDE_SECTIONS.filter((section) => {
    const haystack = buildSearchText(section)
    return terms.every((term) => haystack.includes(term))
  })
}

function normalizeSearchQuery(query: string) {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
}

function buildSearchText(section: GitGuideSection) {
  return [
    section.level,
    section.title,
    section.summary,
    ...section.keywords,
    ...section.concepts,
    ...section.commands.flatMap((command) => [command.command, command.explanation]),
    ...section.tips,
  ]
    .join(' ')
    .toLowerCase()
}
