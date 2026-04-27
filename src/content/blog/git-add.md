---
title: "git add 和暂存区：下一次提交的清单"
description: "暂存区不是多余步骤，而是 Git 让你整理提交内容的地方。理解 git add，提交历史会清楚很多。"
publishedAt: "2026-04-27"
readMinutes: "5"
tags: "Git 入门, 暂存区, git add"
heroCommand: "git add ."
---

## 暂存区到底是什么

暂存区可以理解成“下一次提交的清单”。你在工作区可以改很多文件，但只有被 `git add` 放进暂存区的改动，才会进入下一次 `commit`。

这也是 Git 和普通保存文件最大的区别：保存文件只是改变工作区，提交历史需要你明确选择。

## 按文件 add 和 git add . 的区别

`git add README.md` 只暂存一个文件，适合初学者确认每一步。`git add .` 会暂存当前目录下所有变化，速度快，但也更容易把调试文件一起放进去。

如果你还不熟悉项目结构，推荐先用 `git status` 看清楚，再按文件 add。等你确认没有误加内容时，再使用 `git add .`。

```bash
git add README.md
git add src/App.tsx
git add .
```

## 提交前再检查一次

`git diff` 查看尚未暂存的改动，`git diff --staged` 查看已经暂存、即将提交的改动。

这两个命令能帮你把一次提交整理成一个清楚的小目的，比如“修复按钮文案”或“新增 Git 指南入口”。

```bash
git diff
git diff --staged
git commit -m "add beginner guide"
```
