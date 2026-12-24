# 同源微信小游戏
网页及小游戏使用同一个 Phaser 3.90.0 引擎和同一份课程、关卡、动画、奖励、图片及声音。小游戏只适配原生 Canvas、微信触摸事件、音频分包、录音和本地存档。
在仓库根目录执行：
  node wx-port/build.cjs /path/to/output /path/to/your/project.config.json
若不提供配置文件，生成使用占位 AppID 的工程。分享项目时无需 AppSecret。正式源码不包含 QA 自动点击测试；可在独立测试工程用 --qa 生成不写入存档的测试版本。
导入 output 根目录选择小游戏。原生引擎采用离屏 Canvas 映射，使用网页版 700×760 游戏坐标；根据设备安全区动态分配游戏区域与提示按钮。细长屏幕纵向最多扩展 20%，宽屏自动改为侧栏，并同步换算触摸坐标。
旧版原生小游戏本地进度（已学内容、星星、花园、关卡、奖杯等）首次打开统一版时迁移；网页版存档不会变化。
字体来自原网页授权的 StoryRound 和 Andika，转换并合并为本地 TTF；许可证在 fonts 与 vendor 中。crown.png 为现有 game-art/crown.svg 的等比栅格化版本。
