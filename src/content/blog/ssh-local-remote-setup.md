---
title: "配置和连接本机-远程 SSH：从密钥到登录"
description: "从本机生成 SSH 密钥、把公钥放到远程服务器、编写 ~/.ssh/config，到排查 Permission denied，带你完成一次可复用的 SSH 连接配置。"
publishedAt: "2026-04-27"
readMinutes: "8"
tags: "SSH, 远程服务器, 开发环境"
heroCommand: "ssh dev-server"
---

## SSH 连接解决什么问题

SSH 可以让你的本机安全地连接到远程服务器。你可以用它登录云服务器、拉取 Git 仓库、执行部署命令，或者把本机开发环境和远程 Linux 主机连起来。

初学时可以把 SSH 理解成两件事：本机拿着私钥证明“我是我”，远程服务器保存对应的公钥来判断“允许这个人进来”。

## 准备信息

连接前先确认三样信息：远程服务器地址、登录用户名、SSH 端口。大多数服务器默认端口是 `22`，但公司或云主机也可能改成其他端口。

- 远程地址：例如 `203.0.113.10` 或 `server.example.com`
- 用户名：例如 `root`、`ubuntu`、`deployer`
- 端口：默认通常是 `22`

如果你还不能确认用户名，可以先看云厂商控制台、服务器创建页面，或者问提供服务器的人。

## 在本机生成 SSH 密钥

在本机终端执行：

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
```

一路回车会生成默认路径：

```bash
~/.ssh/id_ed25519
~/.ssh/id_ed25519.pub
```

`id_ed25519` 是私钥，只能留在本机，不要发给别人，也不要提交到 Git 仓库。`id_ed25519.pub` 是公钥，可以放到远程服务器。

如果你的系统或服务器太旧，不支持 Ed25519，可以改用 RSA：

```bash
ssh-keygen -t rsa -b 4096 -C "your-email@example.com"
```

## 把公钥放到远程服务器

如果远程服务器支持密码登录，可以用 `ssh-copy-id` 自动安装公钥：

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@server.example.com
```

如果 SSH 端口不是 `22`，加上 `-p`：

```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub -p 2222 user@server.example.com
```

如果没有 `ssh-copy-id`，可以手动把公钥内容追加到远程服务器的 `~/.ssh/authorized_keys`：

```bash
cat ~/.ssh/id_ed25519.pub
```

复制输出内容后，登录远程服务器，执行：

```bash
mkdir -p ~/.ssh
chmod 700 ~/.ssh
nano ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

把刚才复制的公钥粘贴进去，一行一个公钥，保存退出。

## 第一次连接远程服务器

公钥放好后，在本机执行：

```bash
ssh user@server.example.com
```

如果端口不是默认的 `22`：

```bash
ssh -p 2222 user@server.example.com
```

第一次连接时，SSH 会询问是否信任远程主机指纹。确认地址无误后输入 `yes`，它会把远程主机记录到本机的 `~/.ssh/known_hosts`。

## 用 ~/.ssh/config 简化连接

每次都输入用户名、地址、端口和密钥路径很麻烦。可以在本机创建或编辑：

```bash
nano ~/.ssh/config
```

写入：

```sshconfig
Host dev-server
  HostName server.example.com
  User user
  Port 22
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
```

之后就可以直接连接：

```bash
ssh dev-server
```

如果你有多台服务器，可以继续追加多个 `Host`：

```sshconfig
Host prod-server
  HostName 203.0.113.10
  User deployer
  Port 2222
  IdentityFile ~/.ssh/id_ed25519
  IdentitiesOnly yes
```

## 常见报错排查

### Permission denied (publickey)

这个错误通常表示远程服务器没有接受你的密钥。先检查本机是否用了正确的私钥：

```bash
ssh -v dev-server
```

重点看输出里有没有 `Offering public key`，以及使用的是不是你配置的 `IdentityFile`。

再检查远程服务器：

- 公钥是否在远程用户的 `~/.ssh/authorized_keys`
- `~/.ssh` 权限是否是 `700`
- `authorized_keys` 权限是否是 `600`
- 你连接的用户名是否和放公钥的用户一致

### Connection timed out

这个错误通常表示网络或端口不通。检查服务器公网 IP、DNS、云防火墙、安全组、本机网络，以及 SSH 端口是否写对。

```bash
ssh -p 2222 user@server.example.com
```

### Host key verification failed

这个错误表示本机记录的远程主机指纹和当前服务器不一致。可能是服务器重装了，也可能是地址指向了另一台机器。

确认服务器确实是你要连接的机器后，可以删除旧记录：

```bash
ssh-keygen -R server.example.com
```

然后重新连接并确认新的指纹。

## 一个推荐的最终流程

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
ssh-copy-id -i ~/.ssh/id_ed25519.pub user@server.example.com
nano ~/.ssh/config
ssh dev-server
```

记住两条底线：私钥只留在本机，远程服务器只保存公钥。把连接信息写进 `~/.ssh/config` 后，你的远程登录、Git 拉取和部署命令都会清爽很多。
