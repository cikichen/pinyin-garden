# 游戏素材与许可 / Credits

- Kenney Match-3 starter kit visual assets, [KenneyNL/Starter-Kit-Match-3](https://github.com/KenneyNL/Starter-Kit-Match-3) at commit 4ddb3d2a50cbf247c79cafe9e7884d7d8f99c012. 2D sprites are CC0. See [original project README](https://github.com/KenneyNL/Starter-Kit-Match-3/blob/main/README.md); local project license: game-art/kenney/LICENSE.txt. Selected unchanged PNG graphics: gem, grass, cursor hands, sparkle and background.
- Twemoji graphics by Twitter, Inc. and other contributors, maintained by [jdecked/twemoji](https://github.com/jdecked/twemoji) at b6b55fef1e8636b540a6d016a4729ca8cdf2e60b. Graphics licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/). 122 selected SVGs rasterized/resized and packed into emoji-atlas.png (not a modification of underlying illustration); game-art/twemoji/LICENSE-GRAPHICS.txt. No Twitter/X affiliation or endorsement.
- Existing custom vector artwork and original existing local audio retained. No new external music used.
- Phaser 3.90.0 is MIT licensed; vendor/PHASER-LICENSE.txt.

## V8 童话游戏美术

- [QLOBE Kids](https://github.com/kaigani/qlobe-kids) 原创游戏美术，版本 60967634e6cc313c41a5aa8067bed9f0f616176c，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)（[原作者资产许可](https://github.com/kaigani/qlobe-kids/blob/main/LICENSE-ASSETS)）。包含原项目以图像生成工具制作和授权的黏土玩具风插画、场景、角色和道具，包括 Sound Hopscotch 的四幅小兔动作（ready/hop/land/cheer）。这里对素材做透明区域裁剪、缩放、中心构图裁剪、WebP 编码及贴图集打包。所有实际源文件路径见 game-art/storybook/SOURCES.json。无原项目或 OpenAI 对本网站的背书关系。
- Tiny Speck [Glitch Items 原仓库](https://github.com/tinyspeck/glitch-items) 的种子、琥珀、宝石奖杯和宝箱，原始美术为 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)，采用 [ThirdPartyNinjas 的公开 PNG 转换版](https://github.com/ThirdPartyNinjas/GlitchAssets) 478902aa91b0355c798991ed97dd8e7191308f48，裁剪、缩放并打包。
- Scratch Foundation 通用动物角色（蝴蝶、兔子、鱼、狐狸）的官方 [Sprite Library](https://github.com/scratchfoundation/scratch-gui/blob/develop/src/lib/libraries/sprites.json)，遵循 [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)；依据 [Scratch 官方许可说明](https://mitscratch.freshdesk.com/is/support/solutions/articles/4000156892-may-i-use-remix-scratch-support-materials-sprites-images-sounds-or-sample-projects-i-ve-found-on)，未使用商标角色、标志和第三方标识。将 SVG 渲染为图片并打包，派生的 friends.webp / friends.json 仍按 CC BY-SA 2.0 提供。
- 未引入外部音轨、声音录制、原项目代码、第三方字体或 UI 文案。现有拼音音频和儿歌未更改。

## V9 黏土玩具 UI

- QLOBE Kids 60967634e6cc313c41a5aa8067bed9f0f616176c（CC BY 4.0，参见上述许可证）：Plant Care Captain 的 action-button、instruction-plaque、choice-card；Bean Sprout Watch 的 prompt-banner；Playdough Letter Factory 的 letter-tile；shared/assets/ui/btn-{play,sound,home,back}.png；shared/characters/{maya,leo}/portrait.png。素材做裁剪、尺寸适配、按钮中心颜色变换和贴图集合并，使游戏 UI 可按压、浮动、拖拽。
- [ZCOOL KuaiLe](https://github.com/googlefonts/zcool-kuaile)，由项目作者按 [SIL OFL 1.1](https://github.com/googlefonts/zcool-kuaile/blob/main/OFL.txt) 发布；仅保留网页使用的字形并转换为 StoryRound.woff。完整许可见 fonts/StoryRound-OFL.txt。拼音教学字形仍使用原有字体。

## 拼音发音录音（独立教学音频，非原有汉字 TTS）

- 声母的呼读音、单韵母及可一一对应的韵母：2017 © 教育部，國語注音符號手冊-開放部件（台湾）。[原始开放部件与授权](https://language.moe.gov.tw/001/Upload/files/site_content/M0001/juyin/)；此素材依[创用 CC 姓名标示 4.0 国际版本](https://creativecommons.org/licenses/by/4.0/)授权公开。用于对应的普通话拼音教学音；不声称为声母裸辅音或大陆普通话考试级录音。y、w 采用 i、u 对应的呼读音。
- 声调、完整音节、无对应单注音符号的复/鼻韵母：Audio-CMN (CC BY-SA 4.0, 2015), Chen Wang, Hugo Pierre Lopez；[原始语音库](https://github.com/hugolpz/audio-cmn/tree/3b48e380c5eb5d23c1d3d815d52c182a812c81c8/64k/syllabs)；[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。ui、iu、un 等采用完整无声母拼写 wei、you、wen 等相同韵母音值。ong 从 hong 音节裁去声母部分得到。
- 处理：仅裁去多余静音、淡入淡出、音量归一化、MP3 编码。ong 另外切除开头辅音。所有源文件及调整见 PINYIN_AUDIO_SOURCES.json。改作 Audio-CMN 音频仍使用 CC BY-SA 4.0，其他代码、素材不因此改变授权。不表示原作者对项目背书。

## 游戏背景音乐
晨光花径（garden）、小兔探险（adventure）、星星收获（reward）：为本项目重新原创编曲与合成，未使用已有音乐、伴奏或第三方采样。生成脚本 tools/compose-bgm.py 随源码提供。
