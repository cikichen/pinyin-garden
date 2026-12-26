'use strict';
// Reads shared browser scene code; only host methods are defined here.
const env=require('./env');
const document=env.doc,window=env.win,localStorage=env.localStorage,matchMedia=window.matchMedia;
const AudioNative=class {
 constructor(src=''){this.a=wx.createInnerAudioContext();this._src='';this._paused=true;this._ended=false;this.listeners={};this.a.onCanplay(()=>this.emit('loadedmetadata'));this.a.onPlay(()=>{this._paused=false;this._ended=false;this.emit('playing')});this.a.onPause(()=>this._paused=true);this.a.onEnded(()=>{this._paused=true;this._ended=true;this.onended?.();this.emit('ended')});this.a.onError(e=>{this._paused=true;this.onerror?.(e);this.emit('error',e)});if(src)this.src=src}
 emit(k,v){for(const x of this.listeners[k]||[]){x.fn(v);if(x.once)this.listeners[k]=this.listeners[k].filter(y=>y!==x)}}
 addEventListener(k,fn,opt){(this.listeners[k]||(this.listeners[k]=[])).push({fn,once:!!opt?.once})}
 set src(v){this._src=v;this.a.src=env.asset(v);this._ended=false}get src(){return this._src}
 get currentTime(){return this.a.currentTime||0}set currentTime(v){this.a.seek(Math.max(0,v))}
 get duration(){return this.a.duration||0}
 set loop(v){this.a.loop=!!v}get loop(){return this.a.loop}
 set volume(v){this.a.volume=v}get volume(){return this.a.volume}
 get paused(){return this._paused}get ended(){return this._ended}
 play(){this._paused=false;this._ended=false;try{this.a.play();return Promise.resolve()}catch(e){this._paused=true;return Promise.reject(e)}}
 pause(){this._paused=true;try{this.a.pause()}catch{}}
 load(){}destroy(){try{this.a.destroy()}catch{}}
 canPlayType(){return 'probably'}
};
const Audio=AudioNative;env.expose('Audio',AudioNative);window.Audio=AudioNative;
const Phaser=require('./phaser.min.js');env.patchLoader(Phaser);
const BloomMotion=require('./bloom-motion');
const {createFollowRecorder}=require('./native-record');
const $=selector=>{
 const k={'#engineStatus':'status','#engineProgress':'progress','#gameStarCount':'stars','#starCount':'stars'}[selector];
 return k?{get textContent(){return env.hud[k]},set textContent(v){env.hud[k]=String(v)},isConnected:true}:null;
};
const app=null;
let playing=null,tts=null,songAudio=null,phaserGame=null,phaserEpoch=0,activeSceneKey=null,activeMode='guide',activeOpts={};
function stopAudio(){if(playing){playing.pause();playing.destroy();playing=null}}
function closePlayground(){stopAudio();if(songAudio){songAudio.pause();songAudio.destroy();songAudio=null}}
function toast(s){env.hud.status=s}
function playFile(name,onDone=()=>{}){stopAudio();SceneMusic?.beforeVoice();const a=new AudioNative('audio/'+name+'.mp3');playing=a;a.onended=()=>{if(playing===a)playing=null;a.destroy();onDone()};a.onerror=()=>{if(playing===a)playing=null;a.destroy();toast('请再点一下声音按钮')};a.play().catch(()=>toast('声音暂时不可用'));return a}
function speak(ch,button=null,onPlayed=()=>{}){const a=playFile(Array.from(ch).map(c=>c.codePointAt(0).toString(16)).join('-'));onPlayed();return a}
function advSpeak(s){playFile(Array.from(s).map(c=>c.codePointAt(0).toString(16)).join('-'))}
function awardFun(n=1){state.stars+=n;save()}
function remember(text,py,icon){const key=text+'|'+py;if(!state.treasures[key]){state.treasures[key]={text,py,icon};awardFun();return true}return false}
function badge(id){if(!state.badges[id]){state.badges[id]=true;save()}}
function shuffled(arr){let a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function rewardMoment(){const recent=unlockedStickers().filter(s=>!state.reward.announced.includes(s[0]));if(!recent.length)return;state.reward.announced.push(...recent.map(s=>s[0]));save();const notice='新贴纸：'+recent[0][2];env.hud.notice=notice;setTimeout(()=>{if(env.hud.notice===notice)env.hud.notice=''},2400)}
const recorder=createFollowRecorder();let recorderScene=null;
const FollowRecorder={active:s=>recorderScene===s&&recorder.active(),stop:()=>recorder.stop(),cancel:s=>{if(!s||s===recorderScene){recorder.cancel();recorderScene=null;SceneMusic?.setRecording(false)}},run(s,ch,update,done){recorderScene=s;SceneMusic?.setRecording(true);recorder.run(ch,update,r=>{if(recorderScene===s){recorderScene=null;SceneMusic?.setRecording(false);done(r)}})}};
function render(kind='home',g=null,i=0){const map={home:'guide',adventure:'hub',learn:'learn',chooser:'quizselect',progress:'progress',songs:'songselect',song:'songplay',bubble:'bubbleselect',pair:'pair',forge:'forge',magic:'magicselect',train:'train',treasure:'treasures',rewards:'album',garden:'gardenselect'};launchPhaser(map[kind]||'hub',kind==='learn'?{g,i}:kind==='song'?{song:g}:{})}
function launchPhaser(mode,opts={}){
 closePlayground();FollowRecorder.cancel();SceneMusic?.setScene(mode);activeMode=mode;activeOpts=opts;env.hud.title=ARCADE_TITLES[mode]||'拼音乐园';env.hud.backLabel=mode==='hub'||mode==='guidestep'?'‹ 学习':'‹ 地图';env.hud.progress='准备出发';env.hud.status='正在准备游戏…';
 let epoch=++phaserEpoch,scene=new PinyinScene(mode,opts,epoch),key=scene.sys.settings.key;
 if(!phaserGame){
  phaserGame=new Phaser.Game({type:Phaser.CANVAS,canvas:env.renderer,width:700,height:760,scale:{mode:Phaser.Scale.NONE,width:700,height:760},transparent:false,backgroundColor:'#dbeed5',banner:false,fps:{target:30,limit:30},render:{antialias:true},audio:{noAudio:true},loader:{imageLoadType:'HTMLImageElement'},input:{keyboard:false,mouse:false,touch:{target:env.renderer},activePointers:2},physics:{default:'arcade',arcade:{gravity:{x:0,y:0},debug:false}},scene});
  phaserGame.events.on('postrender',()=>env.draw());env.setInput(()=>{const scale=phaserGame.scale;scale.canvasBounds.setTo(0,0,700,760);scale.displayScale.set(1,1);scale.transformX=x=>x;scale.transformY=y=>y;return phaserGame.input});
 }else{
  const prev=activeSceneKey;if(prev){phaserGame.scene.stop(prev);phaserGame.scene.remove(prev)}
  phaserGame.scene.add(key,scene,true);
 }
 activeSceneKey=key;
}
function activeScene(){return phaserGame?.scene.getScene(activeSceneKey)}
env.setActions({gesture:()=>SceneMusic?.unlock(),music:()=>SceneMusic?.toggle(),back:()=>launchPhaser(activeMode==='guide'?'hub':activeMode==='hub'||activeMode==='guidestep'?'guide':'hub'),progress:()=>launchPhaser('progress'),hear:()=>activeScene()?.hear(),restart:()=>launchPhaser(activeMode,activeOpts)});
wx.onHide?.(()=>{SceneMusic?.setVisible(false);FollowRecorder.cancel();closePlayground();phaserGame?.loop.sleep()});
wx.onShow?.(()=>{SceneMusic?.setVisible(true);phaserGame?.loop.wake()});
