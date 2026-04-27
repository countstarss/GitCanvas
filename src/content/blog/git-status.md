---
title: "git status 入门：先看清楚再操作"
description: "Git 初学者最应该先熟悉 git status。它不会修改任何内容，却能告诉你当前分支、工作区、暂存区和下一步建议。"
publishedAt: "2026-04-27"
readMinutes: "4"
tags: "Git 入门, 工作区, git status"
heroCommand: "git status"
---

## 为什么先看 status

很多 Git 误操作都来自“不知道自己现在在哪里”。`git status` 是最安全的检查命令，它只读取状态，不会改文件，也不会移动提交。

当你不确定文件有没有被暂存、当前在哪个分支、是否还有未提交修改时，先运行 `git status`。它会把工作区和暂存区分开告诉你。

## 你需要读懂的三类提示

- `Untracked files` 表示 Git 还没有跟踪这些新文件。
- `Changes not staged for commit` 表示文件已经被修改，但还没放进暂存区。
- `Changes to be committed` 表示这些改动已经进入下一次提交清单。

初学阶段不用急着背所有输出，只要能判断“这个改动还在工作区，还是已经在暂存区”就已经抓住了关键。

```bash
git status
git add README.md
git restore --staged README.md
```

## 一个稳定的日常节奏

建议把 `git status` 当成每一步之间的确认动作：修改前看一次，`git add` 后看一次，`commit` 前再看一次。

这个习惯会让你知道下一次提交到底包含什么，也更容易发现误加的临时文件。

```bash
git status
git diff
git add <path>
git diff --staged
git commit -m "message"
```
