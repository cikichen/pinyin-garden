'use strict';
/* V8: reusable licensed raster art, cropped plates and animated sprite costumes. */
const STORY_DIR='game-art/storybook/';
const STORY_SCENES=['garden','garden-path','celebration','hub','trail','forge','magic','train','bubble','pair','song','learn'];
const STORY_ALIAS={turtle:['objects','object-turtle'],garden:['props','map-flower-shop'],forge:['props','map-toy-shop'],cave:['props','prop-chest'],train:['objects','object-train'],bubble:['props','map-water-park'],castle:['props','map-town-hall'],pair:['props','map-nature-center'],song:['props','map-music-shop'],seed:['props','glitch-seed'],pot:['props','prop-seedpot'],can:['props','prop-wateringcan'],trophy:['props','glitch-trophy'],star:['objects','object-star'],gem:['objects','object-gem'],rainbow:['objects','object-rainbow'],flower0:['props','garden-daisy-bloom'],flower1:['props','garden-rose-bloom'],flower2:['props','garden-tulip-bloom'],flower3:['props','prop-sunflower'],flower4:['props','garden-rose-bloom'],flower5:['props','garden-tulip-bloom'],kenneyGem:['props','glitch-gem']};
const STORY_ICONS={'👩':'mom','👨':'dad','🐘':'elephant','🐷':'pig','🐖':'pig','🐸':'frog','🐶':'dog','🐕':'dog','🐴':'horse','🐱':'cat','🐈':'cat','🐇':'rabbit','🐰':'rabbit','🦆':'duck','🐟':'fish','🐠':'fish','🐔':'hen','🦁':'lion','🦅':'eagle','🦋':'butterfly','🐝':'bug','🐞':'bug','🐢':'turtle','🐍':'snake','🐧':'penguin','🐻':'bear','🦊':'fox','🐒':'monkey','🦉':'owl','🐳':'whale','🦓':'zebra','☂️':'umbrella','🧵':'yarn','📖':'book','👶':'baby','🐦':'bird','🚩':'flag','🗼':'tower','🪙':'coin','☁️':'cloud','🍚':'rice','💧':'water-drop','🚪':'door','🪁':'kite','🚗':'car','🚂':'train','🚙':'car','🚌':'bus','🏠':'house','🍎':'apple','🍉':'watermelon','🍇':'grapes','🍓':'strawberry','🍊':'orange','🍰':'cake','🥚':'egg','🥤':'cup','☕':'cup','🌷':'flower','🌸':'flower','🌺':'flower','🍃':'leaf','🌿':'leaf','🌙':'moon','☀':'sun','☀️':'sun','⭐':'star','🌟':'star','💎':'gem','🌈':'rainbow','🗝️':'key','🔑':'key','🍄':'mushroom','🎒':'bag','🎩':'hat','🤖':'robot'};
const STORY_SHELL={garden:'map-flower-shop',forge:'map-toy-shop',cave:'prop-chest',train:'object-train',bubble:'map-water-park',castle:'map-town-hall',pair:'map-nature-center',song:'map-music-shop'};
const basePreload=PinyinScene.prototype.preload,baseImage=PinyinScene.prototype.image,baseIcon=PinyinScene.prototype.icon,baseClear=PinyinScene.prototype.clear,baseStatus=PinyinScene.prototype.setStatus;
Object.assign(PinyinScene.prototype,{
 preload(){
  this.load.atlas('emoji','game-art/twemoji/emoji-atlas.png','game-art/twemoji/emoji-atlas.json');
  this.load.image('kenneySparkle','game-art/kenney/sparkle.png');this.load.svg('crown','game-art/crown.svg',{width:200,height:166});
  for(const k of ['objects','props','friends','mascot'])this.load.atlas('story-'+k,STORY_DIR+k+'.webp',STORY_DIR+k+'.json');
  const scenes={guide:['garden'],hub:['hub'],guidestep:['garden-path','celebration'],classroom:['learn'],learn:['learn'],quizselect:['learn','pair'],quiz:['pair','garden','celebration'],gardenselect:['garden'],garden:['garden','celebration'],forge:['forge','garden','celebration'],magicselect:['magic'],magic:['magic','garden','celebration'],train:['train','garden','celebration'],bubbleselect:['bubble'],bubble:['bubble','garden','celebration'],pair:['pair','garden','celebration'],album:['celebration'],treasures:['celebration'],progress:['celebration'],songselect:['song'],songplay:['song']};
  const need=new Set(scenes[this.mode]||['garden']);if(this.mode==='bubble')this.load.image('bubbleBall',STORY_DIR+'bubble-ball.webp');
  if(this.mode==='guidestep'){const u=GUIDE_UNITS()[this.options.replay?this.options.step:guidePos().step];need.add(['garden-path','forge','train','bubble','pair','magic'][u?.phase||0])}
  for(const k of need)this.load.image('scene-'+k,STORY_DIR+k+'.webp');
  const status=$('#engineStatus');const loading=this.add.text(350,335,'小兔正在准备冒险…',{fontFamily:'sans-serif',fontSize:'33px',fontStyle:'bold',color:'#42684e'}).setOrigin(.5);const meter=this.add.text(350,395,'0%',{fontFamily:'sans-serif',fontSize:'42px',fontStyle:'bold',color:'#689b65'}).setOrigin(.5);this.load.on('progress',v=>{if(status?.isConnected)status.textContent='正在加载游戏素材 '+Math.round(v*100)+'%';meter.setText(Math.round(v*100)+'%')});this.load.once('complete',()=>{loading.destroy();meter.destroy()})
 },
 storyImage(x,y,atlas,key,w,h=w){
  const texture='story-'+atlas;if(!this.textures.exists(texture)||!this.textures.get(texture).has(key))return null;
  const im=this.add.image(x,y,texture,key);const ratio=Math.min(w/im.width,h/im.height);return im.setScale(ratio);
 },
 image(x,y,key,w,h=w*.83){if(key==='turtle'&&this.textures.exists('story-mascot'))return this.storyMascot(x,y,w,h);const f=STORY_ALIAS[key];if(f){const im=this.storyImage(x,y,...f,w,h);if(im)return im}if(key==='worldmap'&&this.textures.exists('scene-hub'))return baseImage.call(this,x,y,'scene-hub',w,h);return baseImage.call(this,x,y,key,w,h)},
 icon(x,y,v,size=60){const key=STORY_ICONS[v];if(key){const art=this.storyImage(x,y,'objects','object-'+key,size*1.12,size*1.12);if(art)return art}return baseIcon.call(this,x,y,v,size)},
 scenePlate(id){const k='scene-'+id;if(this.textures.exists(k))return this.add.image(350,380,k).setDisplaySize(700,760).setDepth(-10);this.cameras.main.setBackgroundColor(0xd3eacc)},
 friend(x,y,name,n,size,depth=-2){
  if(!this.textures.exists('story-friends')||!this.textures.get('story-friends').has(name+'-0'))return null;
  const sp=this.add.sprite(x,y,'story-friends',name+'-0').setDepth(depth);sp.setScale(size/Math.max(sp.width,sp.height));
  if(!this.reduce){const key='friend-'+name;if(!this.anims.exists(key))this.anims.create({key,frames:Array.from({length:n},(_,i)=>({key:'story-friends',frame:name+'-'+i})),frameRate:name==='butterfly-1'?7:5,repeat:-1,yoyo:name!=='butterfly-1'});sp.play(key)}
  return sp
 },
 bg(kind='garden'){
  const mode=this.mode;
  let scene=kind;
  if(kind==='garden')scene=mode==='guide'?'garden':mode==='guidestep'?'garden-path':mode==='learn'||mode==='classroom'||mode==='quizselect'?'learn':'garden';
  if(kind==='forge'&&(mode==='songplay'||mode==='songselect'))scene='song';
  if(kind==='forge'&&(mode==='album'||mode==='treasures'||mode==='progress'))scene='celebration';
  this.scenePlate(scene);
  // A warm backing panel keeps learning content legible without obscuring the scene.
  const panel=this.add.graphics().setDepth(-5);
  panel.fillStyle(kind==='magic'||kind==='bubble'?0xe5f2ff:0xfff7de,.90);panel.fillRoundedRect(14,580,672,164,25);panel.lineStyle(3,kind==='magic'||kind==='bubble'?0x9bbdca:0xf4dfb6,.9);panel.strokeRoundedRect(14,580,672,164,25);
  if(kind==='pair'){panel.fillStyle(0xfff8e6,.65);panel.fillRoundedRect(24,139,652,426,30)}
  if(kind==='train'){panel.fillStyle(0xfff9e8,.44);panel.fillRoundedRect(15,360,670,204,22)}
  if(kind==='garden'||kind==='pair'||kind==='train'){
   const butterfly=this.friend(60,205,'butterfly-1',3,63,-3);if(butterfly&&!this.reduce)this.tweens.add({targets:butterfly,x:635,y:252,duration:15000,ease:'Sine.easeInOut',yoyo:true,repeat:-1});
   const r=this.friend(640,513,'fox',3,82,-3);if(r&&!this.reduce)this.tweens.add({targets:r,y:505,duration:1800,repeat:-1,yoyo:true,ease:'Sine.easeInOut'});
   if(kind==='garden'){this.storyImage(39,557,'props','map-flower-bed',79,61)?.setDepth(-2);this.storyImage(659,555,'props','map-flower-bed',79,61)?.setDepth(-2)}
  }
  if(kind==='bubble'){
   const f=this.friend(70,405,'fish',4,95,-3);if(f&&!this.reduce)this.tweens.add({targets:f,x:630,y:252,duration:11000,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
   for(let i=0;i<7;i++){const dot=this.add.circle(25+i*104,495-(i%3)*24,6+i%3*3,0xd7f1ff,.55).setDepth(-3);if(!this.reduce)this.tweens.add({targets:dot,y:150+(i%2)*35,alpha:0,duration:4300+i*420,repeat:-1,delay:i*240})}
  }
  if(kind==='magic'){for(let i=0;i<5;i++){const a=this.storyImage(39+(i%2)*620,205+i*70,'props','glitch-gem',29,31);a?.setDepth(-3);if(a&&!this.reduce)this.tweens.add({targets:a,alpha:.45,scaleX:a.scaleX*.88,scaleY:a.scaleY*.88,yoyo:true,repeat:-1,duration:2000+i*150})}}
  if(mode!=='guide'){const pet=this.image(62,539,'turtle',104,94).setDepth(-1);if(!this.reduce)this.tweens.add({targets:pet,y:531,angle:2,duration:1500,repeat:-1,yoyo:true,ease:'Sine.easeInOut'})}
 },
 clear(){baseClear.call(this);this.mascotSprites=[]},
 storyMascot(x,y,w,h){
  const pet=this.add.sprite(x,y,'story-mascot','mascot-ready');const scale=Math.min(w/384,h/384);pet.setScale(scale);
  pet.baseScale=scale;this.mascotSprites=(this.mascotSprites||[]).filter(p=>p.active);this.mascotSprites.push(pet);
  if(!this.reduce)this.tweens.add({targets:pet,scaleX:scale*1.025,scaleY:scale*.975,duration:1450,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  pet.setInteractive({useHandCursor:true}).on('pointerup',()=>{
   this.reactMascot('hop',pet);
   if(this.audioTarget||this.hearOverride)this.hear();
   else if(this.mode==='guide')baseStatus.call(this,'你好！点击绿色按钮，我们一起学拼音！');
   else if(this.mode==='hub')baseStatus.call(this,'选一座小屋，我带你去探索！');
   else baseStatus.call(this,'慢慢玩，我陪着你！')
  });
  return pet
 },
 reactMascot(pose='cheer',only=null){
  for(const pet of (only?[only]:this.mascotSprites||[])){
   if(!pet.active)continue;const token=(pet.mascotToken||0)+1;pet.mascotToken=token;const key='mascot-'+pose;pet.setFrame(key);
   if(!this.reduce){this.tweens.add({targets:pet,angle:pose==='land'?-7:7,duration:180,yoyo:true,ease:'Sine.easeInOut'});if(pose!=='land')this.tweens.add({targets:pet,scaleX:pet.baseScale*1.095,scaleY:pet.baseScale*1.095,duration:220,yoyo:true,ease:'Sine.easeInOut'})}
   this.time.delayedCall(this.reduce?250:440,()=>{if(!pet.active||pet.mascotToken!==token)return;pet.setFrame('mascot-land');this.time.delayedCall(this.reduce?100:180,()=>{if(pet.active&&pet.mascotToken===token){pet.setFrame('mascot-ready');pet.setAngle(0);pet.setScale(pet.baseScale)}})})
  }
 },
 setStatus(s){baseStatus.call(this,s);if(/成功|答对|种对|开花啦|抓到啦|连对啦|打开了|获得|领取奖励/.test(s))this.reactMascot('cheer');else if(/再试|没关系|还不是|不对|再找/.test(s))this.reactMascot('land')},
 burst(x,y){
  for(let j=0;j<10;j++){const a=j*2*Math.PI/10;const particle=this.storyImage(x,y,'objects','object-star',18+j%4*4,18+j%4*4)||this.add.star(x,y,5,4,12,0xffd06b);particle.setDepth(18);this.tweens.add({targets:particle,x:x+Math.cos(a)*(48+j*4),y:y+Math.sin(a)*(42+j*3),angle:(j%2?1:-1)*90,alpha:0,duration:this.reduce?20:540,ease:'Cubic.easeOut',onComplete:()=>particle.destroy()})}
 },
 heading(t,sub){
  const g=this.add.graphics().setDepth(0);
  g.fillStyle(0x304b3b,.22);g.fillRoundedRect(26,36,648,95,27);
  g.fillStyle(0xfffae7,.97);g.fillRoundedRect(26,30,648,95,27);
  g.lineStyle(3,0xf1dba4,1);g.strokeRoundedRect(26,30,648,95,27);
  this.text(350,60,t,39,'#254e40');if(sub)this.text(350,101,sub,23,'#4b6857',{wordWrap:{width:615}})
 },
 rect(x,y,w,h,fill=0xfff9e4,stroke=0xe0ca95,r=17){
  const shape=this.add.graphics();
  shape.fillStyle(0x213629,.19);shape.fillRoundedRect(x-w/2,y-h/2+7,w,h,r);
  shape.fillStyle(stroke,.78);shape.fillRoundedRect(x-w/2,y-h/2+4,w,h,r);
  shape.fillStyle(fill,1);shape.fillRoundedRect(x-w/2,y-h/2,w,h,r);
  shape.lineStyle(2,stroke,1);shape.strokeRoundedRect(x-w/2,y-h/2,w,h,r);
  shape.lineStyle(2,0xffffff,.28);shape.lineBetween(x-w/2+r,y-h/2+4,x+w/2-r,y-h/2+4);
  return shape
 },
 tile(label,x,y,w=125,h=84,color=0xfff6df,stroke=0xcfae76){
  const g=this.add.graphics();
  // A tactile wooden letter block: rounded corners, raised rim, lower edge, large dark glyph.
  g.fillStyle(0x5b3e22,.25);g.fillRoundedRect(-w/2,-h/2+6,w,h,18);
  g.fillStyle(stroke);g.fillRoundedRect(-w/2,-h/2+3,w,h,18);
  g.fillStyle(color);g.fillRoundedRect(-w/2,-h/2,w,h,18);
  g.lineStyle(3,stroke,1);g.strokeRoundedRect(-w/2,-h/2,w,h,18);
  g.lineStyle(3,0xffffff,.6);g.lineBetween(-w/2+18,-h/2+5,w/2-18,-h/2+5);
  const txt=this.letter(0,0,label,Math.min(48,Math.round(w*.83/Math.max(2,label.length*.72))),'#2f5649');const c=this.add.container(x,y,[g,txt]);c.setSize(w,h);c.setInteractive({useHandCursor:true});c.setDepth(5);c.arcadeLabel=label;c.arcadeText=txt;return c
 },
 hubBackground(kind='garden'){this.bg(kind)},
 hubMap(){
  this.clear();this.scenePlate('hub');
  // All destinations use individually sourced clay-model buildings, not emoji.
  const coords=[[115,198],[350,198],[585,198],[115,372],[350,372],[585,372],[193,552],[505,552]];
  const route=this.add.graphics().setDepth(-3);route.lineStyle(34,0x715229,.18);const draw=(points)=>{route.beginPath();route.moveTo(...points[0]);points.slice(1).forEach(p=>route.lineTo(...p));route.strokePath()};draw([[115,198],[350,198],[585,198],[585,372],[350,372],[115,372],[193,552],[350,500],[505,552],[585,372]]);
  route.lineStyle(25,0xe8c488,.96);draw([[115,198],[350,198],[585,198],[585,372],[350,372],[115,372],[193,552],[350,500],[505,552],[585,372]]);
  this.heading('拼音冒险岛','点一座建筑，出发去玩！');
  const positions=[['gardenselect','garden','字母花园','种花学字母',0],['forge','forge','造字魔法屋','拼音变汉字',1],['magicselect','cave','寻宝矿洞','两把拼音钥匙',2],['bubbleselect','bubble','泡泡湖','听音抓泡泡',3],['album','castle','奖励城堡',unlockedStickers().length+'/'+STICKERS.length+'贴纸',4],['train','train','词语火车','装货发车',5],['pair','pair','彩绳森林','拖绳连线',6],['songselect','song','儿歌剧场','跟唱拍手',7]];
  this.storyImage(70,488,'props','map-pond',95,67)?.setDepth(-2);this.storyImage(640,462,'props','map-tree',92,112)?.setDepth(-2);this.storyImage(350,260,'props','map-fountain',80,67)?.setDepth(-2)
  const butterfly=this.friend(60,147,'butterfly-1',3,57,-1);if(butterfly&&!this.reduce)this.tweens.add({targets:butterfly,x:640,y:156,duration:10500,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  for(const [mode,art,title,desc,j] of positions){
   const [x,y]=coords[j];this.add.ellipse(x,y+45,158,45,0x355f3b,.35);
   const icon=this.image(x,y-10,art,160,124);this.rect(x,y+59,194,64,0xfff8e4,0xe7c688,16);this.text(x,y+47,title,27,'#315849',{backgroundColor:'#fff8e4'});this.text(x,y+74,desc,19,'#5f7557');
   const z=this.add.zone(x,y+19,194,154).setInteractive({useHandCursor:true});z.on('pointerup',()=>{if(this.lock)return;this.lock=true;const pet=this.hubPet;this.tweens.add({targets:pet,x:x+(x>350?-55:55),y:y+15,duration:this.reduce?1:420,ease:'Sine.easeInOut',onComplete:()=>this.go(mode)})});
   if(!this.reduce)this.tweens.add({targets:icon,y:y-17,duration:1900+j*75,repeat:-1,yoyo:true,ease:'Sine.easeInOut',delay:j*70})
  }
  this.hubPet=this.image(350,500,'turtle',104,98).setDepth(12);
  this.btn(160,701,276,75,'继续学习',()=>this.go('guide'),0x4e9c69,'#fff',32);this.btn(540,701,276,75,'听音闯关',()=>this.go('quizselect'),0x6f8fc0,'#fff',32);
  this.setStatus('点建筑开始小游戏，跟着小兔一起冒险！');if($('#engineProgress'))$('#engineProgress').textContent='探索八座小岛';
 }
});
