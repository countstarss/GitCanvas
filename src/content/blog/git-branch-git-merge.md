---
title: "git branch 与 git merge：用分支安全练习"
description: "分支让你在不影响主线的情况下尝试新功能。理解 branch、switch 和 merge，协作开发会轻松很多。"
publishedAt: "2026-04-27"
readMinutes: "6"
tags: "Git 分支, git branch, git merge"
heroCommand: "git switch -c feature/demo"
---

## 分支是一条可移动的开发路线

分支本质上是指向某个提交的名字。创建分支后，你可以在这条路线继续提交，而主分支保持不变。

这让你可以安全地做实验：如果功能分支效果不好，可以先不合并；如果效果很好，再把它合并回 `main`。

## 创建、切换、提交

最常用的写法是 `git switch -c feature/demo`，它会创建新分支并立即切过去。之后你的提交都会落在这个分支上。

切换分支前建议先 `git status`，确保工作区没有未保存的冲突改动。

```bash
git switch -c feature/demo
edit README.md
git add README.md
git commit -m "update demo"
```

## 合并前先站对位置

执行 `git merge` 时，要先切到“接收改动”的分支。比如要把 `feature/demo` 合并回 `main`，就先 `git switch main`，再 `git merge feature/demo`。

如果两边修改了同一段内容，Git 可能产生冲突。冲突不是错误，只是 Git 需要你手动决定最终内容。

```bash
git switch main
git merge feature/demo
git status
```
