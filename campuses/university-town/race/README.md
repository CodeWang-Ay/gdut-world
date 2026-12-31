# 广工竞速俱乐部

在开场选择「广工竞速俱乐部」，或按 **K → 趣味彩蛋 → 选赛道**，也可点载具栏的方格旗。选赛道、填昵称，倒计时结束后按黄色箭头依次通过检查点。每条赛道独立排名。

- 汽车可跑经典外环、东西区拉力赛、南亭夜奔、高架八字环和工学馆蛇形赛，每场限时 30 分钟。经典外环仍从南门发车，保留原来 86 个检查点和历史成绩。
- 东西区拉力赛（`campus`）有 100 个检查点。原 `tech` 选赛道链接转到新赛道，旧成绩、星级和幽灵单独保留。原赛道的好友赛已下线，需要重新创建。更新网页时请同步更新赛事服务。
- 「生死早八」只骑单车，从东八出发，可选 90、60 或 45 秒倒计时。宿舍区的两条支路任选，汇合后继续跟随箭头到教六。各档共用最快用时榜，服务器接受的最长用时为 90 秒。
- 「地标自由赛」从南门内侧发车，依次经过图书馆西门、体育馆西南路口、一饭和东八东侧通道。只需按顺序经过四站，途中可以改道。

途中打开设置仍会计时，下车、换车、传送或取消导航会退赛。完赛时可下载以冲线画面为背景的 PNG 海报，或用系统分享菜单发送成绩。浏览器不支持系统分享时可复制成绩文字。

## 不买服务器，和舍友一起玩

在同一个可信局域网内，选一台电脑作为临时主机。安装 Node.js 22.13+ 或 24+，进入 `campuses/university-town/` 目录。首次安装运行 npm ci。仓库内已提供构建结果，源码改动后先运行 npm run build。

```sh
npm run race:lan
```

1. 主机和朋友都用终端显示的同一个 Network 地址打开游戏。localhost 和 127.0.0.1 只指向当前设备。
2. 先选赛道，再打开「好友挑战赛」，填写比赛名称和时限，创建后复制邀请链接。好友用手机或电脑打开链接就能进入指定赛道。同一网络需要允许设备互访。
3. 各自完赛，点「刷新」查看排名。每个浏览器访客取最快成绩。好友赛与全校榜独立，持有邀请链接即可参加和查看。截止后仍可查看榜单。要更换赛道，请新建比赛。
4. 主机在比赛期间保持运行。按 Ctrl+C 停止预览服务。下次在同一目录启动时会继续使用 `.race.sqlite`。已有本机数据库会在启动时自动升级，早期的成绩和好友邀请都归入经典外环。局域网预览仅供小范围试玩。

直接打开本地 HTML 可进行本机挑战和分享。通过 HTTP 打开时，竞速面板会检测同源的 /api/race/board。无服务时仍可本机计时。联网发车后断网仍保留个人最佳，可在恢复后尽快重试提交。离线成绩不会补传。npm run dev 和 npm run preview 也提供同样的本地接口。

## 公网版

使用同一个 Cloudflare Worker 托管 dist 静态文件和赛事 API，绑定一个 D1 数据库。需有 Cloudflare 账号和可用的 Workers、D1 权限。以下命令在 `campuses/university-town/` 目录执行，最后一步会公开发布 dist 内容和赛事接口。发布前检查素材授权、服务额度和访问范围。

**已有旧版外环数据库**请保留原有绑定，先完成构建，在发布新版 Worker 前仅执行一次下方升级命令，再跳到打包检查和发布。该脚本为两个表添加赛道字段，保留原有成绩、邀请链接和截止时间。新数据库或已升级的数据库请跳过此步骤。

```sh
npx wrangler@4 d1 execute gdut-race --config wrangler.jsonc --remote --file race/upgrade-tracks.sql
```

**首次部署**请创建并初始化数据库。

```sh
npm run build
npx wrangler@4 login
npx wrangler@4 d1 create gdut-race
cp wrangler.example.jsonc wrangler.jsonc
```

把 wrangler.jsonc 中全零的 database_id 改为创建命令返回的数据库 ID。若账号下的 Worker 名称已被其他项目使用，先在配置中更名。然后初始化表。

```sh
npx wrangler@4 d1 execute gdut-race --config wrangler.jsonc --remote --file race/schema.sql
```

**打包检查和发布**

```sh
npx wrangler@4 deploy --config wrangler.jsonc --dry-run
npx wrangler@4 deploy --config wrangler.jsonc
```

使用发布地址的 /#ring-race 进入。Cloudflare 与本地预览的数据库相互独立。本地验证 Worker 时可用示例配置和模拟数据库，无需远程数据库。

```sh
npx wrangler@4 d1 execute gdut-race --local --config wrangler.example.jsonc --file race/schema.sql
npx wrangler@4 dev --local --config wrangler.example.jsonc
```

## 排名规则与边界

- 全校榜覆盖连接同一服务的访客，不核验校友身份。周榜按北京时间周一零点重置，车型可与周榜组合筛选。昵称允许重名。更换浏览器或清除站点数据会产生新身份。
- 访客随机标识保存在本机，服务端保存其摘要、参赛昵称、赛道、载具、比赛编号、开始和结束时间以及成绩。检查点采样仅用于提交校验，幽灵车轨迹留在本机。好友赛保存名称、赛道和截止时间。不要用真实学号或联系方式作为昵称。
- 每次联网发车取得一次性凭证。提交时校验访客、赛道、时限、检查点顺序、位移、载具速度和服务器经过时间。这是休闲赛的基本校验，无法杜绝伪造客户端数据。公开大规模活动前建议增加限流、内容管理和账户验证。
- 使用 `node --test tests/race*.test.js` 检查多赛道排名、旧库升级、邀请、截止时间和异常提交。测试仅使用内存数据库及临时文件。
