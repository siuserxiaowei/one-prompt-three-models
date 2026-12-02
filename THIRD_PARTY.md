# 第三方组件

| 组件 | 用在哪 | 方式 | 许可 |
|---|---|---|---|
| three.js 0.128 / 0.170 | 01 贺卡 Neon 版（0.128）、02 山城 Neon 版（0.170） | jsDelivr CDN 引用 | MIT |
| three.js | 02 山城 Astra 版 | 打包在 `index.html` 里，原版权声明（Copyright 2010-2023 three.js authors, MIT）保留在文件中 | MIT |
| Google Fonts | 01 贺卡 Opus 版（英文花体字） | 在线加载；加载不到会退回系统字体 | SIL OFL |
| Playwright | `harness/` 测试脚本 | npm 依赖 | Apache-2.0 |

贺卡里的音乐全部由代码实时合成，没有引用外部音频文件。
