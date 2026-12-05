# driver/ — SnowLuma vendor（驱动层，闭源）

> 分层规则 R1：本目录是闭源分发产物，**任何业务代码不得 import 本目录内部模块**。
> 唯一访问方式 = OneBot 11（HTTP 127.0.0.1:3000 / WS 3001，per-account accessToken）。

## 当前版本记录（权威）

| 项 | 值 |
|---|---|
| 包名 | `@snowluma/runtime` |
| 版本 | `1.14.20` |
| 来源 | 迁移自 `C:/SnowLuma`（git@github.com:helloCaijiaqi/snowluma-local.git，2026-11-23 monorepo 整合 M3 人工移动落位）。**M7 原仓退役（2026-11-23）**：快照校验通过（72 条目全关键资产）→ 本地仓删除被环境 Safe-Delete 护栏拦截 → **待用户手动删除 `C:\SnowLuma`** → **远程仓 `snowluma-local` 需用户在 GitHub 上手动删除**（Settings → Danger Zone → Delete this repository） |
| 适配 QQ 客户端 | NTQQ 9.9.33.52230-aff854e8（Windows x64，DLL hook 注入 QQ.exe）。**QQ 自动更新已锁定（2026-11-23）**——见下方「NTQQ 版本锁定」节 |
| runtime 快照（唯一版本留存） | `C:\Backups\SnowLuma-full-20261123-013916.zip`（72 条目，4.6MB，**2026-11-23 tar 校验通过**：index.mjs/EULA/PRIVACY/onebot config/data/native 全在）——**请另存异盘/网盘**。注意：快照里 config/data 在包根（旧布局），落位后已在 runtime/ 内 |
| NTQQ 安装包归档 | `driver/vendor-packages/QQ_9.9.33_260813_x64_01.zip`（Git LFS，300MB）= NTQQ 9.9.33-52230 官方 x64 安装器。**来源**：官方 CDN 直链已 404 下架，改自 GitHub 镜像 Rodert/qq-versions（release qq-packages-20260813-1d08f1d4）下载，SHA256 `B25C0D3CE9DF764074A9118D0DED927E1B2D7EBF60E306112E8DF18A040EC492` 与 microsoft/winget-pkgs 官方清单 InstallerSha256 完全一致（官方原包证明）。**重装/回滚**：解压后直接运行 exe 安装，装完确认 versions/config.json curVersion 仍为 9.9.33-52230（2026-12-05 归档） |

## 目录结构

> 2026-11-23 实测修正：SnowLuma 按「bundle 同级」定位运行态——config/data/logs 必须在
> runtime/ 内（与 index.mjs 同级），否则启动时自动重建空配置（WebUI 凭据重置 + 新 token）。

```
driver/
├── runtime/              # SnowLuma 本体（index.mjs + native/ + client/ WebUI + bundle js）——不可修改
│   ├── config/           # onebot_<QQ号>.json（HTTP/WS accessToken 成对）+ consent/runtime/ui/webui
│   ├── data/             # <uin>/ SQLite 活库 + sys-face-catalog.json
│   └── logs/             # 按天滚动日志
├── EULA.md · PRIVACY.md  # 许可与隐私条款（runtime/ 内留副本供 Consent 检查）
├── start-driver.bat       # 驱动层守护器（node 探测 + check-node-version 门禁 + 3000 端口单实例预检 + 5s 崩溃自愈循环；--check-node 审计钩子）
├── check-node-version.cjs  # node 版本门禁（^22.13.0 || >=23.4.0，start-driver.bat 内部执行）
└── README.md             # 本文件
```

## 校验与升级

```cmd
npm run setup-driver        # 校验 runtime 完整性 + 核对版本记录
node driver/check-node-version.cjs   # node 版本门禁
```

## NTQQ 版本锁定（2026-11-23，用户决策）

> 动机：NTQQ 强制自动更新而 SnowLuma 适配版未跟进期间，驱动会停摆。
> 锁定当前已验证版本 9.9.33.52230，升级流程变为**手动、有序、先确认适配**。

**已做的三层封锁**（`C:\Program Files\Tencent\QQNT\versions\`）：

| 层 | 操作 | 效果 |
|---|---|---|
| 已下载新版本 | `9.9.37-54395` → `_blocked-9.9.37-54395`；差量 `9.9.33-52230-9.9.37-54395`（目录+.zip）同样 `_blocked-` 前缀 | bootstrap 按 `config.json curVersion=9.9.33-52230` 选版本，`_blocked` 命名不会被识别——重启不再切新版 |
| ACL 写锁 | `icacls versions /deny "*S-1-5-32-545:(OI)(CI)(DC,AD)"`（Users 组禁删除/禁新建子目录，读与既有文件写入保留） | 升级包 zip 虽可能落盘，但**解压建新版本目录被拒**——版本切换不可能发生 |
| 版本记录 | 本表「适配 QQ 客户端」行 | 升级前先核对 SnowLuma 适配版本 |

**实测教训**：曾尝试更全面锁 `(WD,AD,DC,W)`——**QQ bootstrap 启动时要写 `versions/config.json`，全面锁导致 QQ 起不来**；放宽为 `(DC,AD)` 后正常。若 QQ 启动异常，先 `icacls /remove:d` 解锁排查。

**解锁升级流程（回滚开关）**：

```cmd
icacls "C:\Program Files\Tencent\QQNT\versions" /remove:d "*S-1-5-32-545"
```

1. 确认 SnowLuma 官方已发适配新版 QQ 的 runtime（从 Licensor 渠道确认）
2. 解锁（上述命令）→ 删除 `_blocked-*` 目录（或让官方升级流程覆盖）→ 放行 QQ 升级
3. 确认 QQ 新版本登录正常 → 按「升级流程」替换 runtime → probe 心跳 + 测试群收发回归
4. 重新锁定：`icacls "...\versions" /deny "*S-1-5-32-545:(OI)(CI)(DC,AD)"`

- **升级流程**：从 Licensor 获取新发行包 → 停 driver（stop-all.cmd）→ 备份本目录 → 人工替换 `runtime/` 内容 → 更新本 README 版本表 → 在测试群做一轮收发回归。
- **EULA §5.4 约束**：不得自动化部署/复制分发；vendor 不入库不重新分发；自动化部署需 Licensor 书面确认。
- **回滚**：解压快照 zip 恢复 runtime/（data/ 是活库，恢复时用 data 备份而非快照里的旧数据）。
