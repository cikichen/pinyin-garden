'use strict';
// Phaser 3.90 Canvas-only bridge for native WeChat. No browser/webview/network needed.
const root=typeof GameGlobal!=='undefined'?GameGlobal:globalThis;
const globals=typeof globalThis==='object'?globalThis:root;
function expose(k,v){try{root[k]=v}catch{}try{globals[k]=v}catch{}}
const screen=wx.createCanvas(),renderer=wx.createCanvas();
renderer.width=700;renderer.height=760;
const noop=()=>{},events=new WeakMap();
function eventTarget(o){
 if(!o)return o;const table={};events.set(o,table);
 const add=(k,f)=>{if(typeof f==='function')(table[k]||(table[k]=new Set())).add(f)};
 const remove=(k,f)=>table[k]?.delete(f);
 const dispatch=e=>{for(const f of [...(table[e.type]||[])])f.call(o,e);return true};
 try{o.addEventListener=add;o.removeEventListener=remove;o.dispatchEvent=dispatch}catch{}
 return o
}
function element(tag){
 const e=eventTarget({tagName:tag.toUpperCase(),nodeName:tag.toUpperCase(),nodeType:1,style:{},children:[],classList:{add:noop,remove:noop,contains:()=>false},setAttribute:noop,removeAttribute:noop,getAttribute:()=>null,appendChild(c){this.children.push(c);try{c.parentNode=this}catch{}return c},removeChild(c){this.children=this.children.filter(x=>x!==c);return c},insertBefore(c){return this.appendChild(c)},getBoundingClientRect:()=>({left:0,top:0,x:0,y:0,right:700,bottom:760,width:700,height:760}),clientWidth:700,clientHeight:760,offsetWidth:700,offsetHeight:760,focus:noop,blur:noop,remove:noop,querySelector:()=>null,getElementsByTagName:()=>[]});return e
}
function canvasDOM(c){
 eventTarget(c);try{c.style=c.style||{};c.nodeName='CANVAS';c.tagName='CANVAS';c.nodeType=1;c.getBoundingClientRect=()=>({left:0,top:0,x:0,y:0,right:c.width,bottom:c.height,width:c.width,height:c.height});c.setAttribute=(k,v)=>{try{c[k]=v}catch{}};c.getAttribute=k=>c[k];c.removeAttribute=noop;c.focus=noop;c.blur=noop;
 Object.defineProperty(c,'clientWidth',{configurable:true,get:()=>c.width});Object.defineProperty(c,'clientHeight',{configurable:true,get:()=>c.height});}catch{}
 return c
}
canvasDOM(renderer);
function Image(){return wx.createImage()}
const doc=element('document'),body=element('body'),html=element('html');
doc.body=body;doc.documentElement=html;doc.head=element('head');doc.readyState='complete';doc.hidden=false;doc.visibilityState='visible';doc.compatMode='CSS1Compat';doc.defaultView=root;
doc.createElement=tag=>{tag=String(tag).toLowerCase();if(tag==='canvas')return canvasDOM(wx.createCanvas());if(tag==='img'||tag==='image')return new Image();return element(tag)};
doc.createElementNS=(_ns,tag)=>doc.createElement(tag);
doc.getElementById=()=>null;doc.querySelector=()=>null;doc.querySelectorAll=()=>[];doc.getElementsByTagName=tag=>tag==='head'?[doc.head]:tag==='body'?[body]:[];
doc.elementFromPoint=()=>renderer;doc.hasFocus=()=>true;doc.createTextNode=t=>({textContent:String(t),nodeType:3});doc.createEvent=()=>({initEvent:noop});
const win=element("window");win.window=win;win.self=win;win.document=doc;doc.defaultView=win;
const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync();
const n={userAgent:'Mozilla/5.0 (WeChat MiniGame) AppleWebKit/537.36 Chrome/120.0 Mobile',platform:'WeChat',maxTouchPoints:5,language:'zh-CN'};
const localStorage={getItem:k=>{const v=wx.getStorageSync(k);return v===''||v==null?null:v},setItem:(k,v)=>wx.setStorageSync(k,String(v)),removeItem:k=>wx.removeStorageSync(k)};
expose('window',win);expose('self',win);expose('document',doc);expose('navigator',n);expose('Image',Image);
expose('HTMLCanvasElement',renderer.constructor);expose('HTMLImageElement',wx.createImage().constructor);
expose('HTMLElement',Object);expose('HTMLVideoElement',function(){});expose('HTMLAudioElement',function(){});expose('Element',Object);
expose('location',{href:'',protocol:'https:',origin:'',search:''});expose('localStorage',localStorage);expose('screen',{width:700,height:760});
expose('innerWidth',700);expose('innerHeight',760);expose('devicePixelRatio',1);expose('scrollX',0);expose('scrollY',0);expose('pageXOffset',0);expose('pageYOffset',0);
expose('matchMedia',()=>({matches:false,addListener:noop,removeListener:noop,addEventListener:noop,removeEventListener:noop}));
expose('getComputedStyle',()=>({getPropertyValue:()=>'',display:'block',position:'static',marginLeft:'0px',marginTop:'0px',paddingLeft:'0px',paddingTop:'0px'}));
expose('ontouchstart',null);
if(typeof performance==='undefined')expose('performance',{now:()=>Date.now()});
if(typeof requestAnimationFrame!=='function')expose('requestAnimationFrame',fn=>setTimeout(()=>fn(Date.now()),16));
if(typeof cancelAnimationFrame!=='function')expose('cancelAnimationFrame',clearTimeout);
Object.assign(win,{document:doc,navigator:n,Image,HTMLCanvasElement:renderer.constructor,HTMLImageElement:wx.createImage().constructor,HTMLElement:Object,Element:Object,HTMLVideoElement:function(){},HTMLAudioElement:function(){},location:{href:'',protocol:'https:',origin:'',search:''},localStorage,innerWidth:700,innerHeight:760,devicePixelRatio:1,screen:{width:700,height:760},scrollX:0,scrollY:0,pageXOffset:0,pageYOffset:0,matchMedia:()=>({matches:false,addListener:noop,removeListener:noop}),getComputedStyle:()=>({getPropertyValue:()=>'',display:'block',position:'static'}),ontouchstart:null,requestAnimationFrame:typeof requestAnimationFrame==='function'?requestAnimationFrame:fn=>setTimeout(()=>fn(Date.now()),16),cancelAnimationFrame:typeof cancelAnimationFrame==='function'?cancelAnimationFrame:clearTimeout,performance:typeof performance!=='undefined'?performance:{now:()=>Date.now()}});
html.ontouchstart=null;
let coachImage=null;let box={x:0,y:0,w:1,h:1},hud={title:'拼音乐园',progress:'',status:'',stars:'0'},onHome=noop,onProgress=noop,back=noop,onHear=noop,onRestart=noop,onMusic=noop,onGesture=noop;
const sx=screen.getContext('2d');
// Pure responsive layout: keep the game large, reserve a real bottom safe area,
 // and place the coach and controls into the remaining space instead of a fixed strip.
const calculateLayout=require('./layout');
function size(){
 const i=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync(),menu=wx.getMenuButtonBoundingClientRect?.();
 box=calculateLayout(i,menu);
 screen.width=Math.round(box.w0*box.d);screen.height=Math.round(box.h0*box.d);
}
function rounded(x,y,w,h,color,r=12){
 sx.fillStyle=color;sx.beginPath();sx.moveTo(x+r,y);sx.lineTo(x+w-r,y);sx.quadraticCurveTo(x+w,y,x+w,y+r);sx.lineTo(x+w,y+h-r);sx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sx.lineTo(x+r,y+h);sx.quadraticCurveTo(x,y+h,x,y+h-r);sx.lineTo(x,y+r);sx.quadraticCurveTo(x,y,x+r,y);sx.fill();
}
function text(s,x,y,n,color='#365841',max=999){sx.fillStyle=color;sx.font='bold '+n+'px sans-serif';sx.textAlign='center';sx.textBaseline='middle';sx.fillText(String(s),x,y,max)}
function wrap(s,x,y,max,n,color='#365841',maxLines=3){
 let line='',lines=[];sx.font='bold '+n+'px sans-serif';for(const c of String(s)){if(line&&sx.measureText(line+c).width>max){lines.push(line);line=c}else line+=c}lines.push(line);
 if(lines.length===2&&lines[1].length<6){const chars=Array.from(lines.join('')),mid=Math.ceil(chars.length/2);lines=[chars.slice(0,mid).join(''),chars.slice(mid).join('')]}
 const shown=lines.slice(0,maxLines);if(lines.length>maxLines)shown[shown.length-1]=shown[shown.length-1].slice(0,-1)+'…';
 shown.forEach((v,i)=>text(v,x,y+(i-(shown.length-1)/2)*(n+5),n,color,max))
}
function button(r,label,base,shadow,fg){rounded(r.x,r.y+3,r.w,r.h-3,shadow,12);rounded(r.x,r.y,r.w,r.h-5,base,12);text(label,r.x+r.w/2,r.y+(r.h-5)/2,Math.min(16,Math.max(12,r.w/10)),fg,r.w-12)}
function draw(){
 const b=box;if(!b.w0)return;const {w0:w,h0:h,d,x,y,w:ww,h:hh,top,header,footer,hear,restart,bubble,coach}=b;
 sx.setTransform(d,0,0,d,0,0);
 const bg=sx.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#f5edca');bg.addColorStop(.7,'#e9efcf');bg.addColorStop(1,'#cfe1b3');sx.fillStyle=bg;sx.fillRect(0,0,w,h);
 rounded(x-2,y-2,ww+4,hh+4,'#c6a96f',12);sx.drawImage(renderer,x,y,ww,hh);
 button(header.back,hud.backLabel||'‹ 地图','#d9edbd','#a3c287','#436a3e');
 text(hud.title,header.cx,top+header.h*.30,15,'#284c35',header.labelW);text(hud.progress,header.cx,top+header.h*.73,12,'#658053',header.labelW);
 button(header.music,hud.musicEnabled===false?'静音':'♫ 音乐',hud.musicEnabled===false?'#f0e8df':'#d9edbd',hud.musicEnabled===false?'#cbb9a9':'#a3c287','#436a3e');
 button(header.stars,'⭐ '+hud.stars,'#ffefb8','#d9b66d','#7d5423');
 rounded(footer.x,footer.y,footer.w,footer.h,'#cfb47b',15);rounded(footer.x+2,footer.y+2,footer.w-4,footer.h-4,'#fff7dc',14);
 const avatar=coach.avatar;
 if(coachImage)try{{const k=Math.min(avatar.w/(coachImage.width||avatar.w),avatar.h/(coachImage.height||avatar.h)),iw=(coachImage.width||avatar.w)*k,ih=(coachImage.height||avatar.h)*k;sx.drawImage(coachImage,avatar.x+(avatar.w-iw)/2,avatar.y+(avatar.h-ih)/2,iw,ih)}}catch{}
 text('小兔伙伴',coach.titleX,coach.titleY,15,'#365841',coach.titleW);
 if(hud.notice)text(hud.notice,footer.x+footer.w*.76,coach.titleY,12,'#8c632f',footer.w*.42);
 rounded(bubble.x,bubble.y,bubble.w,bubble.h,'#fffdf2',12);
 wrap(hud.status,bubble.x+bubble.w/2,bubble.y+bubble.h/2,bubble.w-18,bubble.font,'#365841',Math.max(1,Math.floor((bubble.h-6)/(bubble.font+5))));
 button(hear,'🔊 再听一遍','#d5ebac','#a4c66e','#365841');
 button(restart,'↻ 重新开始','#e8dcf5','#b39bcf','#694b8a');
}
function loading(message){size();const b=box;sx.setTransform(b.d,0,0,b.d,0,0);sx.fillStyle='#f4edce';sx.fillRect(0,0,b.w0,b.h0);text(message,b.w0/2,b.h0/2,18)}
let active=null,headerAction=null,last=null,getInput=null;
function touchPoint(e){const t=e?.changedTouches?.[0]||e?.touches?.[0]||e;const x=t?.clientX??t?.x??t?.pageX,y=t?.clientY??t?.y??t?.pageY;return Number.isFinite(x)&&Number.isFinite(y)?{x,y,id:t.identifier??0}:null}
function dispatch(type,t){const b=box,p={identifier:t.id,target:renderer,clientX:(t.x-b.x)*700/b.w,clientY:(t.y-b.y)*760/b.h,pageX:(t.x-b.x)*700/b.w,pageY:(t.y-b.y)*760/b.h,screenX:t.x,screenY:t.y};const e={type,target:renderer,currentTarget:renderer,changedTouches:[p],touches:type==='touchend'||type==='touchcancel'?[]:[p],preventDefault:noop,stopPropagation:noop,timeStamp:Date.now()};const input=getInput?.();if(input){
 const name={touchstart:'onTouchStart',touchmove:'onTouchMove',touchend:'onTouchEnd',touchcancel:'onTouchCancel'}[type];
 if(type==='touchstart')input.isOver=true;input[name]?.(e);
 }else renderer.dispatchEvent(e)}
function inside(t,r){return t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h}
wx.onTouchStart(e=>{last=touchPoint(e);if(!last)return;onGesture();const t=last,b=box;headerAction=null;active=false;
 if(inside(t,b.header.back))headerAction=back;else if(inside(t,b.header.stars))headerAction=onProgress;else if(inside(t,b.header.music))headerAction=onMusic;
 else if(inside(t,b.hear))headerAction=onHear;else if(inside(t,b.restart))headerAction=onRestart;
 else if(inside(t,b.coach.avatar))headerAction=onHear;
 else{active=inside(t,b);if(active)dispatch('touchstart',t)}});
wx.onTouchMove(e=>{const t=touchPoint(e);if(!t)return;last=t;if(active)dispatch('touchmove',t)});
wx.onTouchEnd(e=>{const t=touchPoint(e)||last;last=null;if(headerAction){const fn=headerAction;headerAction=null;fn();return}if(active&&t)dispatch('touchend',t);active=null});
wx.onTouchCancel?.(()=>{if(active&&last)dispatch('touchcancel',last);last=null;active=null;headerAction=null});
wx.onWindowResize?.(()=>{size();draw()});size();
function asset(path){path=String(path).replace(/^\.\//,'');if(path.startsWith('game-art/storybook/'))return 'art/'+path.slice(9);if(path.startsWith('game-art/')||path.startsWith('fonts/'))return 'extra/'+path;if(path.startsWith('bgm/'))return 'music/'+path;if(path.startsWith('audio/pinyin/'))return 'pinyin/audio/'+path.slice('audio/pinyin/'.length);if(path.startsWith('audio/')||path.startsWith('songs/'))return 'sound/'+path;return path}
let storyFont='',pinyinFont='';
function loadFonts(){coachImage=wx.createImage();coachImage.src='art/storybook/mascot-ready.webp';if(typeof wx.loadFont!=='function')return;try{storyFont=wx.loadFont('extra/fonts/StoryRound.ttf')||'';pinyinFont=wx.loadFont('extra/fonts/Pinyin.ttf')||''}catch(e){console.warn('[Pinyin] local font fallback',e.message)}}
function fontFamily(f){if(f.includes('StoryRound')&&storyFont)return storyFont;if(f.includes('Pinyin')&&pinyinFont)return pinyinFont;return f}
function tapVirtual(x,y){const t={x:box.x+x*box.w/700,y:box.y+y*box.h/760,id:0};dispatch('touchstart',t);setTimeout(()=>dispatch('touchend',t),90)}
function patchSceneLoader(p){
 if(p.__nativePatched)return;p.__nativePatched=true;p.imageLoadType='HTMLImageElement';
 const image=p.image,atlas=p.atlas;
 p.image=function(key,url,...rest){if(typeof key==='string'&&this.textureManager.exists(key))return this;if(typeof url==='string')url=asset(url);return image.call(this,key,url,...rest)};
 p.atlas=function(key,textureURL,atlasURL,...rest){if(typeof key==='string'&&this.textureManager.exists(key))return this;const json=typeof atlasURL==='string'?JSON.parse(wx.getFileSystemManager().readFileSync(asset(atlasURL),'utf8')):atlasURL;return atlas.call(this,key,asset(textureURL),json,...rest)};
 p.svg=function(key,url){return this.image(key,url.replace(/\.svg$/,'.png'))};
}
class LocalXHR{
 constructor(){this.readyState=0;this.status=0;this.responseType='';this.response=null;this.responseText=''}
 open(_method,url){this.url=url;this.readyState=1}
 setRequestHeader(){}getResponseHeader(){return null}getAllResponseHeaders(){return ''}overrideMimeType(){}
 send(){setTimeout(()=>{try{const p=asset(this.url);if(!/^(art|extra|sound)\//.test(p))throw Error('Local package path required: '+p);const binary=this.responseType==='arraybuffer'||this.responseType==='blob';const data=wx.getFileSystemManager().readFileSync(p,binary?undefined:'utf8');this.response=data;this.responseText=binary?'':data;this.status=200;this.readyState=4;this.onreadystatechange?.();this.onload?.({target:this})}catch(e){this.status=404;this.readyState=4;this.onerror?.(e)}},0)}
 abort(){this.onabort?.()}
}
win.XMLHttpRequest=LocalXHR;
function patchLoader(Phaser){} // instance methods are patched before each scene's preload
module.exports={screen,renderer,loading,draw,asset,patchLoader,patchSceneLoader,LocalXHR,loadFonts,fontFamily,tapVirtual,hud,setInput(fn){getInput=fn},setActions(a){back=a.back;onProgress=a.progress;onHear=a.hear;onRestart=a.restart;onMusic=a.music||noop;onGesture=a.gesture||noop},expose,doc,win,navigator:n,Image,localStorage};
