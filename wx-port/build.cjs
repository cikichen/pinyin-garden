'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||path.join(root,'dist-wechat'));
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
function write(p,data){if(fs.existsSync(p)&&Buffer.compare(fs.readFileSync(p),Buffer.from(data))===0)return;fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,data)}
function copy(a,b){if(fs.statSync(a).isDirectory()){fs.mkdirSync(b,{recursive:true});for(const f of fs.readdirSync(a))copy(path.join(a,f),path.join(b,f))}else write(b,fs.readFileSync(a))}
function take(s,from,to){const a=s.indexOf(from),b=s.indexOf(to,a);if(a<0||b<0)throw Error('Could not find shared-source boundaries '+from);return s.substring(a,b)}
const qa=process.argv.includes('--qa');
const conf=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):{appid:'touristappid',compileType:'game',projectname:'拼音乐园统一版',libVersion:'3.18.2',setting:{es6:true,minified:true,enhance:true,urlCheck:true}};
conf.compileType='game';conf.libVersion=conf.libVersion==='game'?'3.18.2':conf.libVersion;conf.projectname='pinyin-garden-unified';conf.packOptions={ignore:[{type:'file',value:'README.md'}],include:[]};
fs.mkdirSync(out,{recursive:true});
for(const f of ['env.js','layout.js','game.js','native-record.js'])copy(path.join(__dirname,f),path.join(out,f));
for(const f of ['bloom-motion.js','offline-pronunciation.js','voice-reference.js'])copy(path.join(root,f),path.join(out,f));
const binding="var __env=require('./env'),window=__env.win,document=__env.doc,navigator=__env.navigator,Image=__env.Image,HTMLCanvasElement=window.HTMLCanvasElement,HTMLImageElement=window.HTMLImageElement,HTMLElement=window.HTMLElement,HTMLVideoElement=window.HTMLVideoElement,HTMLAudioElement=window.HTMLAudioElement,Audio=window.Audio,Element=window.Element,location=window.location,screen=window.screen,localStorage=window.localStorage,requestAnimationFrame=window.requestAnimationFrame,cancelAnimationFrame=window.cancelAnimationFrame,performance=window.performance,matchMedia=window.matchMedia,getComputedStyle=window.getComputedStyle,XMLHttpRequest=__env.LocalXHR;\n";
write(path.join(out,'phaser.min.js'),binding+read('vendor/phaser.min.js'));
const app=read('app.js'),arcade=read('arcade.js'),rewards=read('rewards.js'),follow=read('follow-record.js');
const stateInit=take(app,'const toneGroup=','let playing=null');
const stats=take(app,'function seen(g,i)','function render(').split('\n').filter(l=>!l.startsWith('function mark')&&!l.startsWith('const progress=')).join('\n');
let scene=take(arcade,'class PinyinScene','// Mode selection').replace("super('pinyin')","super('pinyin-'+epoch)");
const constants=take(arcade,'const A_COL=','function closePhaser');
const shared=[read('data.js'),read('scene-music.js'),read('pinyin-audio.js'),read('adventure-data.js'),read('songs.js'),rewards.slice(0,rewards.indexOf('function rewardMoment()')),stateInit,stats,constants,scene,read('hub.js'),read('guided.js'),read('storybook.js').replace(' preload(){',' preload(){env.patchSceneLoader(this.load);'),read('toy-ui.js').replace('spec.fontFamily;probe.font=font','env.fontFamily(spec.fontFamily);probe.font=font').replace(/const font=n=>n\+'px StoryRound[^;]+;/,"const font=n=>n+'px '+env.fontFamily('StoryRound, sans-serif');"),read('character-motion.js'),follow.slice(follow.indexOf('const followClear='))].join('\n');
const platform=fs.readFileSync(path.join(__dirname,'platform.js'),'utf8');
const migrate=`if(!localStorage.getItem(KEY)){const v=wx.getStorageSync('pinyin-garden-wx-v1');if(v&&v.version===1){state.seen=v.seen||{};state.stars=v.stars||0;state.followRead=v.followRead||{};state.guide=v.guide||{step:0,item:0};state.reward.garden=v.reward?.flowers||{};state.songsDone=v.songs||{};for(const k of Object.keys(v.reward?.trophies||{}))state.reward.levels['guide:'+k]=3;state.gameWins=Object.keys(v.reward?.trophies||{}).length+Object.keys(v.reward?.games||{}).length;for(const k of ['forge','magic','train'])if(v.reward?.games?.[k])state.badges[k]=true;save()}}env.hud.stars=String(state.stars);`;
const start=`const QA_MODE=${qa};function save(){if(!QA_MODE)localStorage.setItem(KEY,JSON.stringify(state));env.hud.stars=String(state.stars)}\n${migrate}\nmodule.exports={start(){if(QA_MODE){state={seen:{},followRead:{},stars:0,quizWins:0,gameWins:0,songsDone:{},badges:{},treasures:{},reward:initRewards(null),guide:{step:0,item:0}}}SceneMusic=createSceneMusic({storage:localStorage,makeAudio:src=>new AudioNative(src),busy:()=>!!playing||!!songAudio&&!songAudio.paused,onChange:v=>{env.hud.musicEnabled=v}});SceneMusic.start();launchPhaser('guide');if(QA_MODE)runQA()}};`;
const qaRunner=qa?read('wx-port/qa-runner.js'):'';
write(path.join(out,'shared-game.js'),platform+'\nconst ARCADE_W=700,ARCADE_H=760;\n'+shared+'\n'+start+'\n'+qaRunner);
write(path.join(out,'project.config.json'),JSON.stringify(conf,null,2));
write(path.join(out,'game.json'),JSON.stringify({deviceOrientation:'portrait',subpackages:[{name:'art',root:'art/'},{name:'extra',root:'extra/'},{name:'sound',root:'sound/'},{name:'pinyin',root:'pinyin/'},{name:'music',root:'music/'}]},null,2));
copy(path.join(root,'game-art/storybook'),path.join(out,'art/storybook'));
for(const f of ['twemoji','kenney'])copy(path.join(root,'game-art',f),path.join(out,'extra/game-art',f));
fs.mkdirSync(path.join(out,'extra/game-art'),{recursive:true});
for(const f of ['crown.svg'])copy(path.join(root,'game-art',f),path.join(out,'extra/game-art',f));
// Raster fallback for legacy SVG load in shared preload. Only crown is requested.
copy(path.join(__dirname,'crown.png'),path.join(out,'extra/game-art/crown.png'));
for(const f of ['audio','songs']){if(f==='audio'){for(const a of fs.readdirSync(path.join(root,f)))if(a.endsWith('.mp3'))copy(path.join(root,f,a),path.join(out,'sound',f,a))}else copy(path.join(root,f),path.join(out,'sound',f))}
for(const [key,buffer] of Object.entries(require('../tools/read-pinyin-bank.cjs')))write(path.join(out,'pinyin/audio',key+'.mp3'),buffer);
copy(path.join(root,'bgm'),path.join(out,'music/bgm'));
for(const f of ['art','extra','sound','pinyin','music'])write(path.join(out,f,'game.js'),"'use strict';\n");
copy(path.join(__dirname,'fonts'),path.join(out,'extra/fonts'));copy(path.join(root,'fonts/StoryRound-OFL.txt'),path.join(out,'licenses/StoryRound-OFL.txt'));copy(path.join(root,'fonts/Andika-LICENSE.txt'),path.join(out,'licenses/Andika-LICENSE.txt'));
copy(path.join(root,'ASSET_LICENSES.md'),path.join(out,'licenses/ASSET_LICENSES.md'));
copy(path.join(root,'vendor/PHASER-LICENSE.txt'),path.join(out,'licenses/PHASER-LICENSE.txt'));
const source=crypto.createHash('sha256').update(shared).digest('hex');write(path.join(out,'README.md'),'# 拼音乐园：统一 Phaser 3.90 小游戏\n生成自现有网页版游戏场景代码，原生微信 Canvas 渲染，不是 WebView。\n源代码指纹：'+source+'\n导入根目录、使用自己的小游戏 AppID，基础库 3.18.2。旧小游戏存档在第一次运行时迁移，网页存档不受影响。\n'+(qa?'此包是测试版，不会保存进度。':'正式工程不包含自动操作测试代码。真机录音授权、体验版发布需另行确认。')+'\n');
console.log('Built',out,'shared scene hash',source);
