# 小布丁的一生 · The Life of Pudding

一只蓝眼睛的布偶猫，追着一只金色蝴蝶跑过四季。

这是一个约 100 秒的 3D 互动长镜头。春天，小布丁还是一团奶白色的小毛球。进入森林时，它的耳朵和眼周逐渐变深。穿过麦田，背上的灰褐色已经连成一片。到了雪地里，它慢下来，蝴蝶也终于停在鼻尖前。

**在线观看**：[https://pudding-life.aicoding101.app/](https://pudding-life.aicoding101.app/)

![幼年的小布丁在樱花和花海间追逐金色蝴蝶](screenshots/spring.jpg)

| 夏日森林 | 秋日麦田 | 冬日雪地 |
| --- | --- | --- |
| ![林间的光束和萤火](screenshots/summer.jpg) | ![晚霞下的风车和麦穗](screenshots/autumn.jpg) | ![雪中的老年小布丁](screenshots/winter.jpg) |

## 在本地观看

准备 Node.js 22.12 或更新版本、npm 和支持 WebGL 2 的浏览器。建议开启硬件加速，横屏观看。

```sh
git clone https://github.com/XunMengWinter/CatLife-6.3Astra.git
cd CatLife-6.3Astra
npm ci
npm run dev
```

打开终端打印的本地地址。网页加载后自动播放，无需账号、后端或 API 密钥。

| 操作 | 效果 |
| --- | --- |
| 点击或轻触画面，或按空格 | 让小布丁起跳。落地后可再次跳跃 |
| 把鼠标移到画面中央的小布丁附近 | 它会转头看你 |
| 点击春、夏、秋、冬图标 | 平滑过渡到对应季节 |
| 拖动图标之间的进度条，或按 ← / → | 调整故事进度 |
| 左下角播放键或 P 键 | 暂停、继续，片尾可重播 |
| 左下角回转箭头 | 回到春天重新出发 |
| 右上角音符和全屏按钮 | 切换音乐与全屏。音乐默认关闭，全屏取决于浏览器支持 |

键盘快捷键在焦点位于画面时生效。音乐可以单独开关。

## 构建与离线分享

```sh
npm run build
npm run preview
```

构建命令先运行 TypeScript 类型检查，再输出两种版本。

- **静态站点**位于 `dist/`。使用预览命令查看，或将整个目录发布到静态服务器。
- **单文件版**位于 `output/小布丁的一生.html`。用浏览器直接打开即可断网观看，动画与交互都保留。字体、远景、代码和许可文本已内嵌。

## 镜头里的细节

小布丁的造型参考了它从 3 个月到 18 个月的七张生活照。白色倒 V 脸纹、蓝眼睛、粉鼻子、深色耳朵和蓬松的尾巴一直保留，老年造型是对它未来模样的想象。运行时只使用仓库内的公开资源，原始照片未随项目发布。

| 代码 | 负责的画面 |
| --- | --- |
| [main.ts](src/main.ts) | 让季节、年龄和跟拍镜头共用一条时间线，处理输入 |
| [cat.ts](src/cat.ts) · [coat.ts](src/coat.ts) | 用参数化曲面和渐细毛束生成猫，按步幅解算四肢姿态，控制眨眼、转头、尾巴和毛色 |
| [land.ts](src/land.ts) | 批量生成花朵、草叶和麦穗，以着色器表现风、斑驳光影和接触阴影 |
| [camera.ts](src/camera.ts) | 混合四张横幅远景，配合近景视差与基于深度的景深 |
| [magic.ts](src/magic.ts) | 让金色蝴蝶振翅，绘制光迹、花瓣、落叶和雪花 |
| [music.ts](src/music.ts) | 用 Web Audio 实时合成八音盒旋律 |
| [offline.mjs](scripts/offline.mjs) | 将同一份网页打包为独立 HTML |

[查看 Prompt 历史](PROMPTS.md) · [阅读协作指南](AGENTS.md)

## 许可与素材

项目沿用仓库的 [Apache License 2.0](LICENSE)。四季远景由 OpenAI 图像生成工具根据[场景提示词](PROMPTS.md#四季远景)生成。README 内的画面来自浏览器实际运行截图。

- [Three.js](https://threejs.org/) 使用 [MIT 许可](public/THREE-LICENSE.txt)。
- 标题字体为 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) 的六字子集，随附 [SIL Open Font License 1.1](public/OFL.txt)。
