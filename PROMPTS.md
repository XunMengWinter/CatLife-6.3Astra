# Prompt 历史

本页保留公开的用户需求和制作四季远景时使用的英文提示词。原始参考照片保留在本地。

## 2026-12-13 · 网页创作

> 制作一个 3D 可互动网页《小布丁的一生》。参考「小布丁」文件夹中的照片，原创设计一只蓝眼睛、白色长毛、深色耳朵和蓬松尾巴的布偶猫。
>
> 一镜到底，横向跟拍。小布丁追逐金色蝴蝶，穿越春日花海、夏日森林、秋日麦田、冬日雪地，从幼猫自然成长到老年。
>
> 角色具有灵动的表情、自然的四足奔跑、跳跃、眨眼和尾巴摆动。场景具有丰富细节、多层视差、动态光影和梦幻粒子。

### 实现说明

照片中幼猫的背毛偏奶白，成年后眼侧和背部的灰褐色更明显。角色用 Three.js 参数化建模，胸口、脸颊、尾巴分别梳理毛束。镜头在约 100 秒内走完四季，最后让蝴蝶停在小布丁鼻尖前。这些具体表现和时长是制作时的设计选择。

## 四季远景

图像生成工具只负责远景。每张图都使用同一段构图要求，然后接上对应季节的段落。最终画面中的猫、蝴蝶、花草、麦穗和粒子由网页实时绘制。

### 共用构图

> Create a production-quality ultra-wide 2.4:1 panoramic background matte painting for a beautiful whimsical 3D animated short. No text, humans, animals, butterflies, paths, roads, buildings, borders or UI. A side view over a vast landscape looking STRAIGHT across at low eye level. All detail of interest must be in the upper 65 percent because lower portion will be covered by 3D grass. Art direction of the most beautiful big-budget Japanese anime landscape blended with richly textured detailed soft 3D animated film style, lush, luminous, magic hour, radiant sunbeams, volumetric lighting, airy atmospheric perspective, layered hillside silhouettes, soft gradients, sublime colors. Not outlines. Cinematic.

### 春日花海 · [spring.jpg](public/spring.jpg)

> SPRING, bright and pastel turquoise azure sky, dreamy billowy ivory cumulus clouds streaking across the mountains. Strong asymmetrical composition with stunning billowing pink sakura cherry blossom tree canopy arcing in from the upper RIGHT corner and gracefully cascading towards center, its gnarled trunk at extreme right edge. A small wisp of pink sakura overhead in extreme top left. Leave left upper quadrant mostly clear blue sky. Bright warm white sunlight streaming from upper center-right through pink blossoms, glowing tips. Soft sea blue mountains in far distance, blue green shadowed forest shapes with woodland and clusters of pink blooming cherry trees on undulating distant fresh green meadow hills, tiny flowers. Horizon about 54% from top. Lower 38% plain sunlit meadow lush spring grassy greens gradually defocus towards bottom, with patches of tiny wildflowers. No large foreground flowers. A paradise.

### 夏日森林 · [summer.jpg](public/summer.jpg)

> SUMMER FOREST. We are IN a magnificent ancient deep, lush emerald and turquoise forest clearing. Tall trees with twisting trunks and bright jade leafy canopy arc over us on both sides, framing mystical layers of aqua light and blue-greens in distance, mossy rocks, delicate ferns. Glorious warm radial sunlight breaking through upper right canopy, shafts of light in blue mist and hovering dancing golden light motes. Painterly beautiful rich detail, contrast, depth. The ground, rolling mossy green grass with scattered tiny white flowers, starts halfway down image and fills lower half. No big objects at bottom.

### 秋日麦田 · [autumn.jpg](public/autumn.jpg)

> AUTUMN. A vast field of golden wheat stretching away towards distant layers of rust red and deep orange poplar trees on hills with a few tiny rustic country farmhouses and a single beautiful old white European windmill on a hill about one fourth into frame from left, with lavender blue distant mountains behind it. Glowing amber sunset sky with billowing peach and pink clouds and low warm sun upper right, rich orange maple branches hanging inwards at very top right. Wheat covers lower 45%, smaller in distance. The most beautiful warm soft golden fall colors.

### 冬日雪地 · [winter.jpg](public/winter.jpg)

> WINTER. A tranquil pale blue untouched field of snow glistening at blue hour. Snow laden fir trees on both sides amidst layers of mist, tiny warmly lit cottage on a hill to the right with yellow glowing windows. Far away layered snowy alpine mountain range bathed in the last pink peach alpenglow. Deep periwinkle blue sky overhead with glittering stars and soft pink feathery clouds fading to a glowing apricot horizon, slender crescent moon in the upper left third of the sky. Soft blue and lavender pillowy snow covers lower 45%. Stunning, peaceful, magical.

## 2026-12-14 · 开源整理

> 帮我添加 AGENTS.md, Prompt 历史，git, gitignore, README 然后开源提交到：
> [https://github.com/XunMengWinter/MiniCity-6.3Astra](https://github.com/XunMengWinter/CatLife-6.3Astra)

原链接显示文字与跳转地址不同。本项目按跳转地址使用 [XunMengWinter/CatLife-6.3Astra](https://github.com/XunMengWinter/CatLife-6.3Astra)，沿用仓库已有的 Apache-2.0 许可证。

## 2026-12-14 · 上线部署

> 我想把这个网站上线到 aicoding101.app，类似这个链接：
> https://howls-castle.aicoding101.app/
>
> 给我一个合适的链接。

> 线上链接有没有添加到 README？没有的话请帮我更新并提交到 GitHub

### 实现说明

新增 [cloudflare.config.ts](cloudflare.config.ts) 并通过 Cloudflare Workers 静态资源托管部署 `dist/`，绑定自定义域名 [https://pudding-life.aicoding101.app/](https://pudding-life.aicoding101.app/)（与包名 `pudding-life` 一致），同时在 [.gitignore](.gitignore) 中忽略 `.cloudflare/` 临时构建输出，并在 [README.md](README.md) 中补充在线观看入口。
