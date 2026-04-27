# GitCanvas：用可视化方式学会 Git

GitCanvas 是一个运行在浏览器里的 Git 学习工具。你可以在右侧终端输入 Git 命令，在左侧画布里看到分支、提交、暂存区和工作区如何变化。

它适合刚开始学习 Git 的同学：不用担心把真实项目弄坏，可以先在模拟环境里反复练习，理解以后再把同样的流程用到自己的代码仓库中。

## 先理解 Git 在做什么

Git 可以理解成一个“项目历史记录器”。它不会自动保存所有内容，而是让你自己决定哪些改动值得记录成一次提交。

日常最重要的是这四个区域：

| 区域 | 含义 | 常用命令 |
| --- | --- | --- |
| 工作区 | 你正在编辑的真实文件 | `touch`、`edit`、`rm` |
| 暂存区 | 下一次提交要包含的改动清单 | `git add`、`git restore --staged` |
| 本地仓库 | 你电脑里的提交历史 | `git commit`、`git log`、`git branch` |
| 远程仓库 | GitHub、GitLab 等服务器上的共享仓库 | `git clone`、`git pull`、`git push` |

初学时先记住这个节奏：

```bash
git status
git add <文件名>
git commit -m "说明这次修改"
```

`git status` 是安全感来源。任何时候不确定下一步该做什么，先运行它。

## 在 GitCanvas 里开始练习

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

然后打开终端提示的本地地址。进入页面后，你可以：

- 点击 `Demo` 自动演示一次从初始化、提交、创建分支到合并的完整流程。
- 点击 `Guide` 查看内置中文 Git 指南。
- 在右侧终端输入命令，观察左侧分支图和提交历史的变化。
- 点击 `Reset` 重置模拟仓库，重新练习。

> GitCanvas 是学习用模拟器，不会修改你电脑上的真实 Git 仓库。

## 第一次提交：从零创建历史

在 GitCanvas 终端里依次输入：

```bash
git init
touch README.md
git status
git add README.md
git commit -m "bootstrap project"
git log
```

这组命令做了几件事：

1. `git init` 创建一个新的 Git 仓库。
2. `touch README.md` 创建一个文件，让工作区出现改动。
3. `git status` 查看哪些文件还没有提交。
4. `git add README.md` 把文件放进暂存区。
5. `git commit -m "bootstrap project"` 把暂存区内容保存为一次提交。
6. `git log` 查看提交历史。

这就是 Git 最核心的闭环：修改文件、检查状态、暂存改动、提交历史。

## 日常开发最常用流程

真实项目里，一次小改动通常这样完成：

```bash
git status
git diff
git add src/App.tsx
git diff --staged
git commit -m "fix login button state"
```

建议养成两个习惯：

- 提交前用 `git diff` 或 `git diff --staged` 看看自己到底改了什么。
- 一个提交只做一件清楚的事，比如“新增登录表单”或“修复按钮禁用状态”。

如果想一次暂存当前目录下所有变化，可以用：

```bash
git add .
```

但初学时更推荐先按文件暂存，这样不容易把临时文件或调试代码一起提交。

## 分支：放心尝试新功能

分支可以理解成一条独立的开发路线。你可以在新分支上做实验，不影响主分支。

常用流程：

```bash
git switch -c feature/guide
edit README.md
git add README.md
git commit -m "add beginner guide"
git switch main
git merge feature/guide
```

含义是：

1. 创建并切换到 `feature/guide` 分支。
2. 在这个分支上修改文件并提交。
3. 回到 `main`。
4. 把功能分支合并回主分支。

分支命名可以简单一点：

- `feature/xxx`：新功能。
- `fix/xxx`：修复问题。
- `docs/xxx`：文档更新。
- `chore/xxx`：构建、依赖、配置等维护工作。

## 远程协作：把本地历史同步出去

GitCanvas 当前主要模拟本地 Git 操作。真实项目中，如果你要和 GitHub 或团队协作，还会用到远程命令：

```bash
git clone https://github.com/user/repo.git
git pull
git push
```

它们分别表示：

- `git clone`：把远程仓库下载到本地。
- `git pull`：拉取别人已经推送的最新提交。
- `git push`：把你的本地提交推送到远程仓库。

多人协作时，一个稳妥流程是：

```bash
git pull
git switch -c feature/my-work
# 修改文件
git add .
git commit -m "add my work"
git push -u origin feature/my-work
```

第一次推送新分支时使用 `-u origin 分支名`，之后在同一个分支上通常直接 `git push` 就可以。

## 常见问题怎么处理

### 我不知道当前仓库发生了什么

先运行：

```bash
git status
```

它会告诉你当前分支、哪些文件已暂存、哪些文件还没暂存，以及下一步建议。

### 我把文件加到暂存区了，但还不想提交

取消暂存：

```bash
git restore --staged <文件名>
```

这不会删除文件内容，只是把它从“下一次提交清单”里拿出来。

### 我改错了文件，想放弃工作区修改

恢复到上一次提交的状态：

```bash
git restore <文件名>
```

注意：这个操作会丢掉该文件当前尚未提交的修改。执行前最好先 `git diff` 看一眼。

### 我想临时保存手头改动，先切去做别的事

可以使用：

```bash
git stash
git switch main
git stash pop
```

`git stash` 会把当前未提交的改动临时收起来，`git stash pop` 会再拿回来。

### 合并时出现冲突怎么办

冲突不是 Git 坏了，而是两边修改了同一段内容，Git 不知道该保留哪一版。

处理顺序：

```bash
git status
# 打开冲突文件，手动整理成最终想要的内容
git add <冲突文件>
git commit
```

如果发现合错了分支，可以在合并未完成时放弃本次合并：

```bash
git merge --abort
```

## GitCanvas 支持的练习命令

GitCanvas 支持一组适合教学的命令：

```bash
help
clear
touch <path>
edit <path>
rm <path>
git init
git status
git add <path>
git restore [--staged] <path>
git diff [--staged]
git show <ref>
git commit -m "message"
git branch [name]
git switch <name>
git checkout <ref>
git merge <branch>
git stash
git stash pop
git rm <path>
git clean -n
git clean -fd
git cherry-pick <ref>
git revert <ref>
git reset <ref>
git tag <name>
git log
```

如果你只想先掌握最核心的命令，从这几条开始就够了：

```bash
git init
touch README.md
git status
git add .
git commit -m "checkpoint"
git log
git switch -c feature/demo
edit README.md
git add .
git commit -m "update demo"
git switch main
git merge feature/demo
```

## 给初学者的学习路线

1. 先练会 `git status`、`git add`、`git commit`。
2. 再理解工作区、暂存区、本地仓库的区别。
3. 接着学习 `git branch`、`git switch`、`git merge`。
4. 最后再学习远程协作里的 `clone`、`pull`、`push`。
5. 遇到问题不要急着复制命令，先判断改动处在哪个区域。

Git 的难点通常不是命令本身，而是看懂“现在我的改动在哪里”。GitCanvas 的目标就是把这个过程画出来，让你一边输入命令，一边看到 Git 的内部状态如何变化。

## 项目开发命令

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

- `npm run dev`：启动本地开发服务器。
- `npm run build`：进行 TypeScript 构建和 Vite 打包。
- `npm run lint`：运行 ESLint 检查。
- `npm run preview`：预览打包后的应用。
