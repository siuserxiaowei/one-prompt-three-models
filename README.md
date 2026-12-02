# 一句提示词，三个模型：网页实测合集

同一句中文提示词，交给 **GPT-6.2 Astra**、**Claude Opus 5.5**、**Gemini 4 Neon**，在干净的空目录里各跑一次，不改代码、不挑结果。然后用同一套浏览器自动化动作逐项测，录屏剪成 B 站视频。

这个仓库放的是三期的**原始产物**（模型交出来的 `index.html`，一字未改）、**提示词**和**测试脚本**。每个页面双击就能在浏览器里打开。

**在线试玩**：<https://siuserxiaowei.github.io/one-prompt-three-models/>（每个页面的地址见下表）

| 期 | 题目 | 参赛模型 | 视频 |
|---|---|---|---|
| [01 · 3D 圣诞贺卡](01-xmas-card/) | 亲手拆火漆、开信封、翻页，烫金字跟着鼠标反光，拆开有音乐 | Astra / Opus / Neon | [BV12ckiziE7D](https://www.bilibili.com/video/BV12ckiziE7D) |
| [02 · 雨夜微缩山城](02-rain-city/) | three.js 盖一座虚构的临江山城，5 样必备元素 + 30 秒自动漫游 | Neon / Astra | [BV1r3kizfEhH](https://www.bilibili.com/video/BV1r3kizfEhH) |
| [03 · 能上手捏的面团](03-dough/) | 能捏扁、拉断、甩出去、揉回一团的物理网页 | Astra / Neon / Opus | [BV1JYkvzdEsz](https://www.bilibili.com/video/BV1JYkvzdEsz) |

![](01-xmas-card/cover.jpg)

## 在线试玩

| 期 | GPT-6.2 Astra | Claude Opus 5.5 | Gemini 4 Neon |
|---|---|---|---|
| 01 贺卡 | [打开](https://siuserxiaowei.github.io/one-prompt-three-models/01-xmas-card/astra/) | [打开](https://siuserxiaowei.github.io/one-prompt-three-models/01-xmas-card/opus/) | [打开](https://siuserxiaowei.github.io/one-prompt-three-models/01-xmas-card/neon/) |
| 02 山城 | [打开](https://siuserxiaowei.github.io/one-prompt-three-models/02-rain-city/astra/) | — | [打开](https://siuserxiaowei.github.io/one-prompt-three-models/02-rain-city/neon/) |
| 03 面团 | [打开](https://siuserxiaowei.github.io/one-prompt-three-models/03-dough/astra/) | [打开](https://siuserxiaowei.github.io/one-prompt-three-models/03-dough/opus/) | [打开](https://siuserxiaowei.github.io/one-prompt-three-models/03-dough/neon/) |

## 结果速览

| | GPT-6.2 Astra | Claude Opus 5.5 | Gemini 4 Neon |
|---|---|---|---|
| 01 贺卡（6 项检查） | 6/6 · 7 分 30 秒 · 28.6 KB | 6/6 · 22 分 08 秒 · 70.7 KB | 6/6 · 26 分 47 秒 · 137.1 KB |
| 02 山城（5 样元素） | 5/5 · 20 分 10 秒 · 721.7 KB · 漫游稳定 60 帧 | 未参赛 | 5/5（2 样雨夜里看不清）· 21 分 13 秒 · 133.3 KB · 平均 52.3 帧 |
| 03 面团（6 项检查） | 6/6 · 8 分 34 秒 · 26.6 KB | 5/6 + 1 △ · 29 分 32 秒 · 39.2 KB（重跑版） | 6/6 · 24 分 45 秒 · 91.0 KB |

用时包含模型自己开浏览器自查的时间。每期的检查项、怎么判、翻车点，写在各自目录的 README 里。

## 怎么跑的

- **同一句提示词**：每期目录里的 `PROMPT.txt`，三个模型拿到的完全一样。
- **各跑一次**：推理强度统一 high，在空目录里跑，交卷后不允许人工改代码。唯一的例外是 03 面团的 Opus：第一次跑到自查阶段撞上了账号额度上限，被中断；额度恢复后用同一句提示词重跑了一次。两版都放在仓库里，测评用的是重跑版。
- **同一套动作**：`harness/` 里的脚本用 Playwright 打开页面，按固定的鼠标或触屏动作操作，逐步截图、记录控制台报错、数帧率。

| 模型 | 工具 | 参数 |
|---|---|---|
| GPT-6.2 Astra | Codex CLI | `-m gpt-6.2-astra -c model_reasoning_effort=high` |
| Claude Opus 5.5 | Claude Code | `--model claude-opus-5-5 --effort high` |
| Gemini 4 Neon | Antigravity CLI（agy） | `--model gemini-4-neon-high` |

## 自己复现

```bash
cd harness && npm install          # 只装 playwright-core
npx playwright-core install chromium
cd ..
# 录一遍面团页：同一套动作，逐步截图 + log.json
node harness/03-dough/rec.mjs 03-dough/astra harness/03-dough/play_dough.mjs out/dough-astra 1280x720
# 不录屏单独测帧率
node harness/03-dough/fps_play.mjs 03-dough/astra/index.html harness/03-dough/play_dough.mjs
```

物理和随机效果每次跑都会有一点差别（比如面团甩出去时会不会再掉一小块），所以复现的计数和截图不一定和视频里一模一样。

想让模型重新做一遍：`harness/run_one.sh <astra|opus|neon> <空目录> <PROMPT.txt>`。

## 目录

```
01-xmas-card/   PROMPT.txt  astra/  opus/  neon/  README.md
02-rain-city/   PROMPT.txt  neon/  astra/  README.md
03-dough/       PROMPT.txt  astra/  neon/  opus/  opus-run1-interrupted/  README.md
harness/        各期的录屏、操作、帧率、手机触屏脚本 + run_one.sh
docs/img/       文章和 README 用的截图
```

模型运行日志（`run.log`）没有放进来，里面有本机路径和会话信息。

## 许可

- 仓库里的测试脚本和文档：MIT，见 [LICENSE](LICENSE)。
- 模型生成的页面同样按 MIT 提供。02 山城的 Astra 版把 three.js 打包进了文件，three.js 自身的 MIT 版权声明保留在文件里；其他用到 three.js 的页面走 jsDelivr CDN。详见 [THIRD_PARTY.md](THIRD_PARTY.md)。
- 贺卡里的音乐都是代码现合成的：《Jingle Bells》《平安夜》《We Wish You a Merry Christmas》是公有领域曲目，Astra 的旋律是它自己编的。

## 作者

siuser小伟 · B 站「小伟AI实验室」。视频里是完整的实测过程，来 B 站看：<https://space.bilibili.com/315989217>
