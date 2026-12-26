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

## 拼音发音录音（统一大陆普通话母语音色）

- 全部拼音点读、声调及例字音节统一选择 Audio-CMN 的 Chen Wang 王琛录音（原始 SWAC 音频标签注明 cmn、CN、Jiangsu、2013），[原始语音库](https://github.com/hugolpz/audio-cmn/tree/3b48e380c5eb5d23c1d3d815d52c182a812c81c8/64k/syllabs)。Audio-CMN (CC BY-SA 4.0, 2015), Chen Wang, Hugo Pierre Lopez；原始文件标签 Copyright© 2013 Wang Chen, Lopez Hugo, Vion Nicolas / CC BY-SA 3.0。转换后的本项目音频按 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 提供。
- 以固定拼音资源键而非汉字字面选择读音。声母采用课堂呼读音，如 b(o)、p(o)、d(e)、zh(i)，原音保留，缩短时不改变音高；这些不是纯辅音本音。韵母采用独立无声母音节的实际音值（例如 e1，不是 é/鹅；ui/iu/un 对应 wei/you/wen）。ong 从 hong 裁去声母部分得到。y/w 为拼写字母，采用 yi/wu 的呼读。
- 处理包括裁去多余静音、淡入淡出、音量归一化、声母缩时及 MP3 编码；源文件及调整见 PINYIN_AUDIO_SOURCES.json。录音标签只能确认说话人来自中国江苏、母语普通话，不代表普通话水平测试认证或教研审音。保留版权与许可，不表示原作者对项目背书。

## 游戏背景音乐
晨光花径（garden）、小兔探险（adventure）、星星收获（reward）：为本项目重新原创编曲与合成，未使用已有音乐、伴奏或第三方采样。生成脚本 tools/compose-bgm.py 随源码提供。

## 官方标准普通话试听参考（尚未集成原录音）
[社科院汉语普通话单音节语音语料库 SCSC](https://multi.ucass.edu.cn/resources/detail/3)及[官方试听页](https://multi.ucass.edu.cn/resources/data/3/msw)，负责人李爱军，中国社会科学院语言研究所语音研究室；平台标示数据资源采用 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.zh-hans)。本项目仅提供官网链接，暂无该语料库原始文件；不是该机构的官方项目或合作产品。当前音频来源仍见上文与 PINYIN_AUDIO_SOURCES.json。取得原音和对应标注后，仅在非商业公益范围原样使用并注明具体来源。
