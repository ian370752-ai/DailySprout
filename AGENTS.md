# 今天也浇水了 · DailySprout 开发与发布手册

适用于整个仓库，供维护者和编码助手使用。[README](README.md) 面向用户，本文讲怎样改、怎样验证、怎样交付。本文首次核对基线为 [v1.6.9](https://github.com/ian370752-ai/DailySprout/releases/tag/v1.6.9)（versionCode 15）。后续以当前分支、清单和已发布版本为准，勿复制历史版本号直接发布。

**每次修改项目都要同步更新本手册。** 交付前对照差异，更新受影响的章节，并刷新下方的验证记录。保留仍然有效的规则，避免堆积流水账。将手册与本次变更一起提交到 GitHub，回读核对目标分支上的文件。若同步受阻，说明本地进度和远端差异。仅更新手册无需发布 APK。

> v1.6.11（versionCode 17）更新习惯奖励、结束日期、超额计时和花园导航。验证覆盖 Edge 手机宽度交互、JVM 排期、图鉴与备份测试、正式签名。未连接 Android 真机，通知送达和覆盖安装仍待真机验证。

## 1. 接手任务的前五分钟

1. 在仓库根目录运行 `git status -sb`、`git log -3 --oneline`、`git remote -v`。保留已有改动，只暂存本次任务涉及的文件。远端仓库为 `ian370752-ai/DailySprout`，默认分支为 `main`。
2. 写下一条能复现的用户操作、预期结果和不能变化的行为。回溯指定功能时，先用 `git diff <旧提交> HEAD -- <路径>` 定位差异，只恢复指定行为，保留后续功能和更高版本号。
3. 按下表定位入口，用 `rg` 找出调用方、持久化、导入导出、原生实现和测试。先复现再加一个能发现问题的断言。小改动优先复用已有函数和平台能力，避免整文件格式化、引入框架或为未来需求搭通用层。
4. 先跑最便宜的相关测试，再扩大验证。只改文档时核对命令、路径、链接与 `git diff --check` 即可，无需改版本或发 APK。
5. 交付说明写清改动、实测结果、未测项及风险。长任务记录已验证项、待办和阻塞。涉及发布时先确认任务范围包含公开发布。

## 2. 入口速查

这是离线优先的 Android 应用。原生 Java 承担系统能力，WebView 加载本地 HTML、CSS 和普通 JavaScript。没有 Gradle 工程或前端打包步骤。运行时不需要 Node。界面使用简体中文。

| 要改的功能 | 先看哪里 | 一起检查 |
| --- | --- | --- |
| 首页、昨天和明天、折叠、打卡、今日暂停 | [app.js](assets/app.js) 的 `dayPanel`、`row`、`restToday`、`toggle` | `agenda`、日历、金币、提醒和小组件 |
| 习惯清单、九个模板、编辑、生效日、归档和删除 | `presets`、`collection`、`habitCard`、`editor`、`changeStart`、`removeHabit` | [extras.js](assets/extras.js) 的暂停、目标和生效日，旧计划回显 |
| 日历、补打、连续记录、漏打和完成率 | `calendar`、`info`、`performanceOf`、`report` | 每日达标与时段计数分开，周/月累计按周期结算 |
| 花园、商店、伙伴、金币和成长 | [game.js](assets/game.js) 的 `wallet`、`checkGarden`、`plantCounts`、`buy` | 撤销、旧版价格、备份、通知打卡 |
| 植物图鉴、分类、详情、四阶段原画 | [plants.js](assets/plants.js)、[atlas.js](assets/atlas.js)、[meadow.js](assets/meadow.js) | `mountAtlas` 使用 Shadow DOM，图鉴内部样式在组件内检查 |
| 伙伴姿势、眨眼、摇尾和浇水 | [companion.js](assets/companion.js) 的 `mountCompanion`、`celebrate` | 草地定位、前景遮挡、重复打卡和减少动态效果 |
| 布局、字体和弹窗 | [index.html](assets/index.html)、[style.css](assets/style.css)、`popup`、`outside`、`back` | 小屏、长名字、键盘、返回键、遮罩点击、无障碍名称 |
| 本机存储、文件、权限、更新 | [Main.java](src/Main.java) 的 `Bridge`，`preferences`、`restore`、`updateResult` | `window.Android` 接口和 [test.cjs](test.cjs) 中的模拟对象 |
| 定时提醒、稍后提醒、通知完成 | [Reminder.java](src/Reminder.java) 的 `schedule`、`respond`、`due` | `syncDevice`、`upcoming`、通知渠道、重启与跨日 |
| 桌面组件、快捷入口、图标 | [SproutWidget.java](src/SproutWidget.java)、[res](res)、[AndroidManifest.xml](AndroidManifest.xml) | `res/layout/widget.xml`、`res/xml`、`locationKey`、冷启动和前台跳转 |
| 编译、签名、版本 | [build.ps1](build.ps1)、清单、设置页、README | Java 源文件列表、包名、证书指纹、版本标签和附件名 |

## 3. 让开发迭代更快

- **只改界面**。直接用 Edge 打开 `assets/index.html`，刷新即可查看本地脚本和图片。浏览器使用独立的 `localStorage`，用虚构习惯验证。浏览器预览无法证明安卓通知、文件选择和安装有效。
- **只改排期**。先写表格样例，例如 1 月 2 日推迟到 3 日、2 月没有 31 日、早晚两次只完成一次。分别验证前端和 JVM。同一个日期要在首页、日历、提醒、组件中得出一致结果。
- **只改花园**。先运行 `node atlas-test.cjs`，再看首页实景和图鉴详情。无需为每张插图单独构建 APK。
- **修改原生桥接**。查 `@JavascriptInterface`、前端 `host` 调用、模拟对象和回调。改 Java 源文件名或新增文件时同步 `build.ps1` 的 `javac` 列表。
- **保持局部改动**。沿用 `button`、`setting`、`confirmBox` 和 `data-a` 事件分派。新逻辑用清晰变量名和短函数，注释说明容易误删的约束。避免在每一行习惯里重复扫描所有记录，优先沿用已有汇总结果。避免无关依赖、重复状态和永久动画循环。

常用定位命令，以下示例均在仓库根目录用 PowerShell 7 运行。

```powershell
rg -n 'due\(|deferred|resumeDate|breaks|plans' assets src test.cjs NativeTest.java
rg -n 'persist\(|revision|validate\(|checkGarden|restore\(' assets src
rg -n 'updateResult|releases/latest|DailySprout-v|versionCode|versionName' src assets/app.js AndroidManifest.xml build.ps1 README.md
```

脚本按 `companion → plants → atlas → meadow → game → extras → app` 顺序共享全局作用域。调整加载顺序前检查初始化依赖。`atlas-test.cjs` 会读取部分脚本并按 `let broken` 切分，移动该声明时同步测试。样式使用内置站酷快乐体，保留 [OFL 许可](assets/OFL.txt)。沿用暖色插画和轻量贴纸布局，标题与正文有层次，清单每个习惯一行，编辑直达，低频操作折叠。底栏顺序为首页、我的花园、习惯清单、日历、设置，内部 tab 值不要按视觉位置猜测。

## 4. 必须保持的业务语义

### 计划与打卡

- 日期使用本地 `YYYY-MM-DD` 和 24 小时 `HH:mm`。复用 `iso`、`date`、`add`、`normalizeTime`，避免 UTC 转换引起日期偏移。每周从周一开始。开始日包含在计划内，`stop` 当日起停止。
- `kind` 的 0 至 4 依次为每天、每周指定日、每月、隔日、每周或每月累计。固定月日超过月长时取月末。倒数日、第几个或最后一个星期几按实际日历计算。隔一天即每两天一次，注意 `anchor`。
- 用 `at(h,s)` 和 `times(h,s)` 读取指定日期的规则与时段，保留 `plans` 历史。推迟生效时检查 `skipFrom` 到 `from` 之间的空档。保存后重新打开编辑器，确认日期回显和实际排期一致。不得用今天的规则重算过去的安排。
- 从第一个时间开始，键盘输入，点加号增加时段。`water[日期]` 单次为植物编号，多次为按时段排列的数组。`null` 代表未完成，**植物编号 0 有效**。所有时段完成才进入 `log`，累计目标当天只计一次，达到目标后当期停止提醒。区分当日完成、累计打卡次数、连续达标和漏打时段。
- 今日暂停使用闭区间 `[今天,今天]`。不奖励、不计漏打、不中断连续记录，保留已完成时段和金币，取消剩余提醒，当天可恢复，之后按原计划执行。检查 `checkGarden` 对部分完成后暂停的导入校验。保留清单里的区间暂停。归档和删除都要保留历史，删除仅隐藏清单项目，不能清空打卡、回收金币或复用其 ID。

### 花园和反馈

- 花园用 `gardenPage` 切换五个栏目。仅草木图鉴挂载 Shadow DOM，其余用 `filterGarden`。金币入口显示规则。装饰预览和主场景共用 `ornament`，亲密度达 3、7、30 点可使用对应装饰。
- 伙伴保留编号 3–6，新增 44–52，不能与植物编号冲突。新伙伴检查 `petIDs`、名称和定价、三张 `pet<ID>[-lift|-pour].webp`、`actors` 的眼睛及壶嘴坐标。橘子猫原价 180，新购用 `newCatPrice` 区分 300 金币，保留更早的 `legacy` 折扣。

- 习惯的 `until` 为含当天的可选结束日，空值永不结束。与归档字段 `stop` 分开。检查 `expired`、原生 `Reminder.due`、统计和提醒扫描，结束日不能截掉已有记录。
- `amounts` 按日期与时段保存实际值。分钟可超过目标，达到或超过目标算完成一次。详情按当时计划单位分别累计，包含未达标的部分。通知快捷完成按目标值记录。
- `reward` 为单时段整数奖励（0–9999），默认 5。仅非默认值存入 `rewards[日期/时间]`，原生通知和页面打卡都要写。修改不追溯历史，撤销删除对应快照。每满 5 次再加 10。`wallet` 从记录、已购物品和旧版价格推算余额。撤销回退奖励，余额可能暂时为负。不要额外存一份独立余额。每盆单独成长，漏打时暂时低头。
- 图鉴基线为 40 种植物、每种 4 张阶段图，三列布局，点图看说明和学名。原画阶段与游戏成长阈值分开维护。新增植物时同步稳定编号、`PLANTS`、`plantIDs`、价格、`bounds` 和 `assets/plant_<id>_s0.jpg` 至 `s3.jpg`，检查大小写、图像解码、旧备份和测试数量。不要重排旧编号。
- 主动打卡始终展示浇水，水滴音效和轻振动分别控制。检查首页展开、折叠和滚动后打卡。种子出芽要固定土面根部，不能漂移。减少动态效果时尽量减少待机动画。不得把用户私人截图、真实记录或无授权素材放入公开仓库。

## 5. 数据、通知与安全

1. 安卓端用 `SharedPreferences("garden")` 的 `json` 保存整份业务数据。前端 `read → validate → checkGarden`，写入经 `save → Bridge.persist`。当前新数据为 `DailySprout/3`，兼容 `/1`、`/2`。新增字段给旧数据合理默认值，保留旧样例，验证旧版导入、新版导出再导入和非法输入拒绝。
2. 通知操作也能写入数据。保留 `Reminder.class` 同步、`revision` 冲突检测、`commit()` 结果检查和失败提示。出现旧页面覆盖风险时重新加载，禁止强制写回。保存成功后重排提醒。不得在保存失败时展示成功、奖励或丢弃旧数据。
3. JSON 上限为 UTF-8 编码 16 MiB。导入会替换业务数据，先校验和确认，清理过期提醒。`before` 保存导入前副本，`daily` 在日期变化后首次符合条件的写入时保存旧数据，`damaged` 用于保留损坏原文。这些都在本机，卸载前另行导出。JSON 未加密，不可提交到仓库或附在公开问题里。
4. 保留 WebView 本地资源限制和 CSP。用户输入进入 HTML 前使用 `safe` 或 `textContent`，原生回调字符串使用 `JSONObject.quote`。禁止让远程网页访问 `Android` 桥。不要上传打卡数据、诊断原文、凭据或密钥。
5. 提醒排查顺序为应用开关、日期和时段、是否已完成或暂停、下次提醒、系统通知和渠道、准时提醒权限、厂商自启动及后台耗电限制。单独测试「稍后提醒」和「完成」是否重复发奖或重复通知。检查重启、覆盖安装、时钟及时区改变后重排。系统权限需在目标机重新确认，厂商跳转失败时保留脱敏指引。

## 6. 本地验证与构建

### 快速测试

需要 Node.js、可被 Node 解析的 `playwright` 和本机 Microsoft Edge。仓库没有 npm 安装步骤，优先使用已有开发环境。若缺包，将测试依赖安装在仓库外的工具目录，令 `NODE_PATH` 指向其 `node_modules`。

```powershell
node --version
node -p "require.resolve('playwright')"
node atlas-test.cjs
node test.cjs
git diff --check
```

逐条检查退出码，失败先处理再继续。`test.cjs` 用无界面 Edge 测手机宽度、排期、打卡、备份、花园、弹窗及模拟原生桥。需要截图时将 `SHOTS` 指向已存在的仓库外目录，跑完后清除该环境变量。使用虚构数据。视觉修改至少看 320 和 390 像素宽，确认按钮能点、无横向溢出和底栏遮挡。

### WorkBuddy 和 Codex 接手构建

新会话可能没有继承上次构建进程的环境变量。遇到 `Missing SPROUT_PASS / SPROUT_KEY` 或找不到 Java、Android SDK 时，先检查本机已有工具与授权范围，避免重复安装或生成新密钥。下面的 PowerShell 命令只显示配置状态和本机说明文件路径。

```powershell
foreach ($name in 'JAVA_HOME','ANDROID_HOME','SPROUT_KEY','SPROUT_PASS') {
    [pscustomobject]@{Name=$name; Configured=[bool][Environment]::GetEnvironmentVariable($name)}
}
if (Test-Path -LiteralPath '../DailySprout.local.md') { (Resolve-Path '../DailySprout.local.md').Path }
Get-ChildItem -Path "$HOME/Documents/Codex/*/*/work/DailySprout.local.md" -File -ErrorAction Continue |
    Select-Object -ExpandProperty FullName -Unique
```

- 在维护者的 Windows 电脑上，按上面的路径定位仓库外的 `DailySprout.local.md`。仅使用本人确认可信的本机说明。WorkBuddy 的源码目录和原构建目录可以不同，**从当前待发布提交运行构建**，不要拿旧目录里的 APK 代替。
- 找不到说明时，区分目录不存在、当前工具无读取权限和在另一台机器运行。仅在已获授权的本机目录检查已有工具，WorkBuddy 的历史任务目录可能含 `.toolchain`。分别核对 `bin/javac.exe`、`platforms/android-34/android.jar` 和 `build-tools/34.0.0/apksigner.bat`。
- 正式发布只在授权的构建会话中临时配置四个变量。不要打印密码、转发私钥、永久保存密码环境变量或提交本机说明。缺少正式签名时可继续测试和整理发布说明，待原签名验证通过后再公开 Release。第 8 节列出了验签和发布步骤。

### APK 构建

环境为 Windows、PowerShell 7、JDK 17、Android SDK Platform 34、Build Tools 34.0.0，真机调试另需 Platform Tools。设置 `JAVA_HOME`、`ANDROID_HOME`。`SPROUT_KEY` 指向签名文件绝对路径，`SPROUT_PASS` 从安全凭据来源注入当前进程。正式签名只由持有人在受控环境使用。不要在命令行明文填写密码或将密钥放入仓库。开发者可用自己的测试密钥在隔离设备上验证。

```powershell
$tools = Join-Path $env:ANDROID_HOME 'build-tools/34.0.0'
$android = Join-Path $env:ANDROID_HOME 'platforms/android-34/android.jar'
$env:Path = "$env:JAVA_HOME/bin;$tools;$env:ANDROID_HOME/platform-tools;$env:Path"
java -version
Get-Command javac,jar,aapt2,d8,zipalign,apksigner,aapt
if (!(Test-Path -LiteralPath $android)) { throw '缺少 Android 34 平台' }
if (!$env:SPROUT_KEY -or !$env:SPROUT_PASS) { throw '未配置本地签名' }
if (!(Test-Path -LiteralPath $env:SPROUT_KEY -PathType Leaf)) { throw '找不到签名文件' }
./build.ps1
```

脚本依次编译资源、打包 assets、编译 Java 8 兼容字节码、生成 DEX、对齐、签名并验证。输出在 `build/`。脚本会复用 `build/classes`，删改 Java 类后建议在干净工作副本中发布，防止残留旧类。新增 Java 文件后检查显式编译列表。不要把测试依赖或密钥打进 APK。签名完成后清除当前进程密码变量。

### 原生规则测试

先构建生成 `build/classes`。让 `JSON_JAR` 指向开发机上的 `org.json:json:20231013` JAR。保留以下类路径顺序，真实 JSON 库需排在 Android 桩之前。`-ea` 用来启用断言，漏掉会产生假通过。

```powershell
if (!$env:JSON_JAR -or !(Test-Path -LiteralPath $env:JSON_JAR)) { throw '缺少 JSON_JAR' }
$cp = "build/tests;build/classes;$env:JSON_JAR;$android"
javac -encoding UTF-8 -cp $cp -d build/tests NativeTest.java
if ($LASTEXITCODE) { throw '原生测试编译失败' }
java -ea -cp $cp io.github.ian370752.dailysprout.NativeTest
if ($LASTEXITCODE) { throw '原生测试失败' }
```

### 真机验收

- 用测试设备验证旧版导出、覆盖安装、新版启动、历史计划和余额一致、导入备份、权限返回。再做一次隔离环境全新安装。切勿为测试卸载用户正在使用的应用。
- 建立早晚两次习惯，完成一次后暂停、重启、恢复、完成第二次，再撤销。检查首页、日历、连续记录、金币、桌面组件与通知一致。测试跨日、月底、未来生效、补打、重复点按和无网络。
- 测试锁屏或后台提醒、稍后提醒、通知完成、系统重启、文件选择、系统浏览器下载及安装。没有设备时明确写明未做的真机检查，JVM 与浏览器模拟不能替代这部分验证。

## 7. 安装、更新与故障定位

正式包名固定为 `io.github.ian370752.dailysprout`。最低 Android 8.0（API 26），当前目标 API 34。升级前建议在设置中导出全部数据并确认文件可读。仅使用可信发布页 APK，按系统提示允许本次安装来源。保留旧版直接覆盖，避免清除应用数据。

| 现象 | 检查和处理 |
| --- | --- |
| 提示签名冲突或 `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | 核对包名和签名证书。自签包不能直接覆盖正式包。优先找回原签名或正确安装包。换签迁移需另行设计、备份并确认，不要默认卸载。 |
| 提示版本降级 | 比较设备与 APK 的 `versionCode`。回退单项功能仍需新版本号。不要强制降级。 |
| 检查失败 | 检查目标网络能否访问 GitHub API、HTTP 状态、限流、超时及 `tag_name` 格式。手动检查的通用提示无法单独证明具体原因。 |
| 找到新版却无法下载 | 核对 Release 已公开、附件已上传、标签和文件名大小写完全一致，再验证公开直链、浏览器、存储空间和安装来源权限。 |
| 没有应用内下载进度或安装键 | v1.6.9 按要求沿用 v1.6.6 流程。用户确认后由 `ACTION_VIEW` 交给系统浏览器等处理程序下载，在下载列表打开 APK 安装。不要擅自改回 DownloadManager 或增加安装权限。 |
| 部分设备图片破损或幼苗悬空 | 检查文件名、APK 中的资源、`retryPlant`、阶段与 `bounds`，同时看首页、花园和详情。 |
| 修改后旧时间仍在提醒 | 比对 `plans`、`skipFrom`、`times`、历史日期和稍后提醒键。核实保存成功后重排，并在目标设备确认旧通知消失。 |

更新源为 [GitHub 最新正式发布 API](https://api.github.com/repos/ian370752-ai/DailySprout/releases/latest)。`Main.Bridge.check` 连接和读取超时各 8 秒，响应读取上限 512 KiB。按三段整数比较 `versionName`，每段限 1 至 5 位。自动检查可关闭，手动检查可重试。返回标签必须匹配 `v主.次.修订`，下载路径由仓库地址和标签拼出。**更新检查比较 versionName，安卓覆盖安装还看 versionCode 与签名。**

## 8. 正式发布清单

### 发布前

- [ ] 查看 [历史发布](https://github.com/ian370752-ai/DailySprout/releases)、远端标签、主分支和待发布提交。选未占用的新版本，`versionCode` 高于已分发版本。确认版本范围和公开发布授权。
- [ ] 同步 `AndroidManifest.xml` 中两个版本字段、`assets/app.js` 的设置页、`build.ps1` 的输出与校验文件名、README 下载链接和变更记录。检查 `test.cjs` 模拟的新版本是否仍适合场景。核对本手册已随每次变更同步，发布前复查版本、命令和验证记录。
- [ ] 跑相关自动测试和真机检查，记录未覆盖项。仅暂存目标文件，检查 `git diff --cached --stat`、`git diff --cached --check` 及实际差异。构建产物、密码、签名文件、访问令牌、真实备份和私人截图一律不得提交。`.gitignore` 不能代替审查。
- [ ] 在干净的待发布提交上构建。用下列只读命令检查产物，核对包名、版本、签名验证结果与正式证书 SHA-256。证书指纹用于判断签名身份，文件哈希用于判断下载内容是否一致，两者不能混用。

```powershell
[xml]$manifest = Get-Content -Raw AndroidManifest.xml
$ns = 'http://schemas.android.com/apk/res/android'
$version = $manifest.manifest.GetAttribute('versionName', $ns)
$tag = "v$version"
$apk = Get-Item -LiteralPath "build/DailySprout-$tag.apk"
aapt dump badging $apk.FullName | Select-Object -First 1
apksigner verify --verbose --print-certs $apk.FullName
if ($LASTEXITCODE) { throw '签名验证失败' }
$sha = (Get-FileHash -Algorithm SHA256 $apk.FullName).Hash.ToLowerInvariant()
$sha
git rev-parse HEAD
git ls-remote origin refs/heads/main "refs/tags/$tag"
```

v1.6.9 正式签名证书 SHA-256 为 `c6c9a5804f30502a83f38bef82436e8fa47ad9581a5c2649b28e2883a317dadc`。出现差异先停止发布，核对可信历史包和签名来源。仅有指纹无法恢复私钥，密钥及恢复凭据必须在仓库外安全保管。

### 发布与回读

1. 推送已核对的提交，确认远端提交一致。通过 GitHub Releases 新建草稿，目标为该提交。使用形如 `v1.6.9` 的标签，填写改动、升级建议、已知限制和文件 SHA-256。不要覆盖旧版或移动已发布标签。
2. 将签名 APK 作为 Release 附件上传，名称严格为 `DailySprout-<标签>.apk`，例如 `DailySprout-v1.6.9.apk`。先确认上传完成、大小和摘要，再公开为最新正式版。防止客户端先看到版本却拿不到附件。
3. 网络超时或返回结果不明时，先检查远端分支、标签、同名草稿及附件状态，只补遗漏步骤。禁止盲目重复创建或强推。身份验证使用本机凭据管理器或安全登录，勿把凭据写进 URL、文档、日志或脚本。
4. 保留上一步的 PowerShell 变量，匿名核验最新版本和实际下载。以下命令会下载一份 APK 到系统临时目录。若仅检查历史版本，不要把它与 latest 强行比较。

```powershell
$repo = 'ian370752-ai/DailySprout'
$release = Invoke-RestMethod "https://api.github.com/repos/$repo/releases/latest" -ErrorAction Stop
if ($release.tag_name -cne $tag) { throw '最新正式版本不一致' }
$url = "https://github.com/$repo/releases/download/$tag/$($apk.Name)"
$asset = @($release.assets | Where-Object { $_.browser_download_url -ceq $url })
if ($asset.Count -ne 1 -or $asset[0].size -ne $apk.Length) { throw '附件路径或大小不一致' }
$sample = Join-Path ([IO.Path]::GetTempPath()) "$([guid]::NewGuid()).apk"
Invoke-WebRequest -Uri $url -OutFile $sample -ErrorAction Stop
if ((Get-FileHash -Algorithm SHA256 $sample).Hash -ne $sha) { throw '下载文件不一致' }
```

5. 最后从旧版手动检查更新，验证提示、取消、确认下载和覆盖后数据。发布说明提供版本页、APK 直链、验证结果与遗留风险。仅上传草稿、仅推送源码或只在本地构建，均不能宣称已公开发布。
