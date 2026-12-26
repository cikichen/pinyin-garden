'use strict';
/* Phaser 3.90: the individual activities now run as real Canvas/WebGL game scenes. */
const ARCADE_W=700, ARCADE_H=760;
let phaserGame=null,phaserEpoch=0,arcadeObserver=null;
const A_COL={ink:0x36594c,paper:0xfff8e5,gold:0xecc777,green:0x5da777,blue:0x77c1d1,plum:0xae90d0,orange:0xe7a177,rock:0x6c8f9b};
const ARCADE_TITLES={garden:'花园种植',forge:'魔法炼字',magic:'宝石矿洞',train:'火车货运',bubble:'泡泡潜水',pair:'彩绳森林'};
function closePhaser(){phaserEpoch++;arcadeObserver?.disconnect();arcadeObserver=null;document.body.classList.remove('arcadeActive');if(document.fullscreenElement?.classList.contains('phaserWrap'))document.exitFullscreen?.().catch(()=>{});if(phaserGame){const g=phaserGame;phaserGame=null;g.destroy(true)}}
function launchPhaser(mode,opts={}){
 stopAudio();closePlayground();SceneMusic?.setScene(mode);document.body.classList.add('arcadeActive');window.scrollTo({top:0,behavior:'instant'});const epoch=phaserEpoch,title=ARCADE_TITLES[mode],sceneArt={garden:'garden',forge:'forge',magic:'cave',train:'train',bubble:'bubble',pair:'pair',hub:'castle',classroom:'garden',learn:'garden',quizselect:'trophy',quiz:'gem',album:'castle',progress:'castle',treasures:'cave',gardenselect:'garden',magicselect:'cave',bubbleselect:'bubble',songselect:'song',songplay:'song'}[mode]||'castle',help={garden:'认识拼音，再把种子放进花盆。',forge:'先找声母、韵母，再搅拌。',magic:'将声母、韵母钥匙插进锁孔。',train:'把拼音货物拖进对应车厢。',bubble:'听音后捕捉正确的移动泡泡。',pair:'把拼音和正确的图片用彩绳连起来。',hub:'点地图中的建筑，开始新的冒险。',guide:'每天完成一小关，跟着小兔学拼音。',guidestep:'先听和模仿，再找拼音；点按即可。',learn:'点声音按钮，跟着小兔读一读。',album:'收集贴纸，布置你的收藏册。',songplay:'跟随歌词和拍子唱一唱。'}[mode]||'选择一个任务，跟小兔玩起来！';
 app.innerHTML=`<section class="phaserWrap"><div class="phaserBar"><button id="arcadeMapBack" class="gameBack" aria-label="返回冒险地图">‹ <span>${mode==='guide'?'地图':mode==='hub'||mode==='guidestep'?'学习':'地图'}</span></button><div class="phaserGameTitle"><b>${title}</b><strong id="engineProgress">准备出发</strong></div><div class="phaserStar" aria-label="学习星星">⭐ <b id="gameStarCount">${state.stars}</b></div><button class="musicToggle" id="musicToggle" aria-pressed="true" aria-label="关闭背景音乐"><span class="musicNote" aria-hidden="true">♫</span><small>音乐</small></button><button class="phaserFull" id="arcadeFull" aria-label="全屏游戏">⛶</button></div><div id="phaserArcade" role="application" aria-label="${title} 互动游戏"></div><div class="phaserFoot"><div class="coachHeader"><button class="coachMascot" id="coachPet" aria-label="和小兔互动"><img src="game-art/storybook/mascot-ready.webp" alt=""></button><div><b>小兔伙伴</b><small>${help}</small></div></div><p id="engineStatus" aria-live="polite">正在准备游戏场景…</p><div class="arcadeActions"><button class="arcadeAction hearAction" id="arcadeHelp"><span>🔊</span><b>再听一遍</b></button><button class="arcadeAction resetAction" id="arcadeRestart"><span>↻</span><b>重新开始</b></button></div><div class="arcadeWorldBadge"><img src="game-art/storybook/${STORY_SHELL[sceneArt]||STORY_SHELL.castle}.webp" alt=""><span>慢慢玩，不用着急</span></div></div></section>`;
 refreshMusicButton();$('#musicToggle').onclick=()=>SceneMusic.toggle();$('#arcadeMapBack').onclick=()=>mode==='guide'?render('adventure'):mode==='hub'||mode==='guidestep'?render('home'):render('adventure');$('#arcadeRestart').onclick=()=>launchPhaser(mode,opts);$('#coachPet').onclick=()=>{const scene=phaserGame?.scene?.getScene('pinyin');scene?.reactMascot('hop');scene?.hear();$('#coachPet')?.classList.add('actionPulse');setTimeout(()=>$('#coachPet')?.classList.remove('actionPulse'),360)};$('#arcadeHelp').onclick=()=>{const scene=phaserGame?.scene?.getScene('pinyin');scene?.hear();$('#arcadeHelp').classList.add('actionPulse');setTimeout(()=>$('#arcadeHelp')?.classList.remove('actionPulse'),360)};$('#arcadeFull').onclick=()=>{const el=$('.phaserWrap');if(document.fullscreenElement){document.exitFullscreen?.();return}if(el.requestFullscreen)el.requestFullscreen().catch(()=>toast('当前浏览器不支持全屏'));else{el.classList.toggle('focusMode');setTimeout(()=>phaserGame?.scale?.refresh(),50)}};
 if(typeof Phaser==='undefined'){ $('#engineStatus').textContent='游戏引擎加载失败，请刷新页面。';return }
 const boot=()=>{if(epoch!==phaserEpoch||!$('#phaserArcade'))return;phaserGame=new Phaser.Game({type:Phaser.CANVAS,fps:{target:30,limit:30},width:ARCADE_W,height:ARCADE_H,parent:'phaserArcade',transparent:false,backgroundColor:'#dbeed5',banner:false,render:{antialias:true,roundPixels:false},input:{activePointers:2},physics:{default:'arcade',arcade:{gravity:{x:0,y:0},debug:false}},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:new PinyinScene(mode,opts,epoch)});if(typeof ResizeObserver!=='undefined'){arcadeObserver=new ResizeObserver(entries=>{if(phaserGame?.canvas?.style&&phaserGame.scale?.canvas?.style&&epoch===phaserEpoch){const r=entries[0]?.contentRect;if(r?.width>0&&r?.height>0)phaserGame.scale?.setParentSize(Math.round(r.width),Math.round(r.height));else phaserGame.scale?.refresh()}});arcadeObserver.observe($('#phaserArcade'))}};
 if(document.fonts?.load){Promise.race([Promise.all([document.fonts.load('bold 36px Pinyin'),document.fonts.load('36px StoryRound')]),new Promise(r=>setTimeout(r,800))]).then(boot,boot)}else boot()
}
class PinyinScene extends Phaser.Scene{
 constructor(mode,opts,epoch){super('pinyin');this.mode=mode;this.options=opts;this.epoch=epoch;this.round=0;this.first=0;this.miss=false;this.lock=false;this.bubbles=[];this.dragging=null;this.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches}
 preload(){this.load.atlas('emoji','game-art/twemoji/emoji-atlas.png','game-art/twemoji/emoji-atlas.json');this.load.image('kenneySparkle','game-art/kenney/sparkle.png');this.load.image('kenneyGrass','game-art/kenney/tile-grass.png');this.load.image('kenneyGem','game-art/kenney/tile-gem.png');this.load.image('kenneyBackground','game-art/kenney/background.png');this.load.svg('worldmap','game-art/worldmap.svg',{width:960,height:690});for(const id of ['turtle','garden','forge','cave','train','bubble','castle','pair','song','seed','pot','can','trophy','star','gem','crown','rainbow',...Array.from({length:6},(_,i)=>'flower'+i)])this.load.svg(id,'game-art/'+id+'.svg',{width:200,height:166})}
 create(){
  this.input.dragDistanceThreshold=7;this.input.on('dragstart',(p,o)=>{if(!o.arcadeDrag||o.arcadeDisabled)return;o.arcadeMoved=true;this.dragging=o;o.arcadeStart={x:o.x,y:o.y};o.setDepth(14);if(o.type==='Container'&&!this.reduce){o.setScale(1.07);this.tweens.add({targets:o,angle:-3,duration:120})}o.arcadeOnStart?.(p,o)});
  this.input.on('drag',(p,o,x,y)=>{if(!o.arcadeDrag||o.arcadeDisabled)return;if(o.arcadeOnMove)o.arcadeOnMove(p,o,x,y);else{o.x=x;o.y=y}});
  this.input.on('dragend',(p,o)=>{if(!o.arcadeDrag||o.arcadeDisabled)return;this.dragging=null;o.setDepth(5);if(o.type==='Container'){o.setScale(1);o.setAngle(0)}const handled=o.arcadeDrop?.(p,o);if(!handled&&o.active){o.setPosition(o.arcadeStart.x,o.arcadeStart.y)}this.time.delayedCall(70,()=>{if(o.active)o.arcadeMoved=false})});
  this.input.on('pointerup',p=>{if(this.mode==='pair'&&this.pairSelected!=null&&this.pairRight){const t=this.pairRight.find(x=>this.inRect(p.x,p.y,x.x,x.y,180,80));if(t)this.pairConnect(t.index)}});
  this.input.on('pointermove',p=>{if(this.mode==='pair'&&this.pairSelected!=null&&p.isDown)this.drawRopes({x:p.x,y:p.y})});
  this.makeBubbleTexture();
  if(this.mode==='garden'){this.g=this.options.g;this.items=this.g.items.map((_,i)=>i).slice(this.options.pack*6,this.options.pack*6+6);this.gardenLearn()}
  if(this.mode==='forge'){this.forgeMode='free';this.forgeInitial=null;this.forgeFinal=null;this.forgeCount=0;this.initialPage=0;this.finalPage=0;this.forgePick()}
  if(this.mode==='magic'){this.magicMode=this.options.mode||'listen';this.items=shuffled(FORGE.filter(x=>x[1].length<=3&&x[0].length<=2&&x[3]!=='皮'&&x[3]!=='太')).slice(0,5);this.magicGate()}
  if(this.mode==='train'){this.items=shuffled(WORDS).slice(0,5);this.trainLoad()}
  if(this.mode==='bubble'){this.g=this.options.g||groups[0];this.items=shuffled(this.g.items.map((_,i)=>i)).slice(0,6);this.bubbleDive()}
  if(this.mode==='pair'){this.pairSetup()}if(HUB_MODES.includes(this.mode))this.hubStart()
 }
 clear(){
  if(this.bubbleCollider){this.bubbleCollider.destroy();this.bubbleCollider=null}if(this.bgroup){this.bgroup.clear(true,true);this.bgroup.destroy();this.bgroup=null}this.bubbles=[];this.dragging=null;this.pairSelected=null;this.pairRight=null;this.tweens.killAll();this.time.removeAllEvents();this.children.removeAll(true);this.lock=false;this.statusText=null;this.hearOverride=null;this.pinyinTarget=null;this.audioTarget=null;
 }
 setStatus(s){if($('#engineStatus'))$('#engineStatus').textContent=s;if($('#gameStarCount'))$('#gameStarCount').textContent=state.stars;if(this.statusText?.active)this.statusText.setText(s);const f=$('.phaserFoot');if(f&&/成功|开花啦|抓到啦|连对啦|打开了|发现/.test(s)){f.classList.remove('goodFeedback');void f.offsetWidth;f.classList.add('goodFeedback')}}
 progress(n,total){if($('#engineProgress'))$('#engineProgress').textContent= n+' / '+total+' 关';for(let k=0;k<total;k++){const x=ARCADE_W/2+(k-(total-1)/2)*40;this.add.circle(x,13,9,k<n?0xffd05a:k===n?0xfff3ce:0xe5e9dc,1).setStrokeStyle(2,k<n?0xb98a40:0x9db99b);if(k<n)this.text(x,13,'★',13,'#9a642e')}}
 text(x,y,s,size=26,color='#38584b',style={}){return this.add.text(x,y,String(s),{fontFamily:'"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',fontSize:size+'px',fontStyle:'bold',color,align:'center',...style}).setOrigin(.5)}
 letter(x,y,s,size=39,color='#375a50'){return this.text(x,y,s,size,color,{fontFamily:'Pinyin,Arial,sans-serif'})}
 image(x,y,key,w,h=w*.83){return this.add.image(x,y,key).setDisplaySize(w,h)}
 rect(x,y,w,h,fill=0xfff9e4,stroke=0xe0ca95,r=17){
  const shape=this.add.graphics();shape.fillStyle(0x496650,.14);shape.fillRoundedRect(x-w/2,y-h/2+5,w,h,r);shape.fillStyle(fill,1);shape.fillRoundedRect(x-w/2,y-h/2,w,h,r);shape.lineStyle(3,stroke,1);shape.strokeRoundedRect(x-w/2,y-h/2,w,h,r);return shape
 }
 btn(x,y,w,h,label,cb,fill=0x5aa477,fg='#fff',size=25){
  const box=this.rect(x,y,w,h,fill,fill===0x5aa477?0x407d57:0x7296a0,16);const txt=this.text(x,y,label,size,fg);
  const zone=this.add.zone(x,y,w,h).setInteractive({useHandCursor:true});zone.on('pointerdown',()=>{box.y=2;txt.y=y+2});zone.on('pointerup',()=>{box.y=0;txt.y=y;if(zone.active)cb()});zone.on('pointerout',()=>{box.y=0;txt.y=y});return {box,txt,zone}
 }
 bg(kind='garden'){
  const colors={garden:[0xbfe7ee,0xc9e4a8,0x88c28b,0xeacb93],forge:[0xf1e3f6,0xc5b1de,0x9987c5,0xd7b6e0],magic:[0xcbdfe2,0x8ca7ac,0x6c8999,0xc6b69a],train:[0xc8eaf1,0xc7dfa5,0x9bc08b,0xe9c79b],bubble:[0xb4e5f2,0x92d3e4,0x6db6d2,0xe4d9aa],pair:[0xd9eee5,0xb3d8aa,0x91bf88,0xe7cca4]};
  const [sky,hill,hill2,ground]=colors[kind];this.cameras.main.setBackgroundColor(sky);const g=this.add.graphics();g.fillStyle(hill);for(let i=0;i<5;i++)g.fillEllipse(i*185,548+Math.sin(i*2)*15,325,225);g.fillStyle(hill2);for(let i=0;i<5;i++)g.fillEllipse(i*185+90,638+Math.cos(i*2)*10,340,190);g.fillStyle(ground);g.fillRoundedRect(15,575,670,170,29);g.lineStyle(3,0xffffff,.4);g.strokeRoundedRect(15,575,670,170,29);
  if(kind!=='magic'&&kind!=='bubble'){g.fillStyle(0xffd87b);g.fillCircle(610,92,24);g.fillStyle(0xffffff,.72);g.fillEllipse(95,82,106,28);g.fillEllipse(81,69,56,35);g.fillEllipse(115,67,52,43)}
  if(kind==='bubble'){g.lineStyle(2,0xe6fbff,.8);for(let i=0;i<12;i++)g.strokeCircle((i*127)%678+10,75+(i*89)%480,6+i%5*3)}
  if(kind==='magic'){g.fillStyle(0x526e7c);for(let i=0;i<7;i++)g.fillTriangle(i*115-50,0,i*115+80,0,i*115+10,24+(i%2)*25)}
  this.decorate(kind,g);const pet=this.image(64,536,'turtle',105,90);if(!this.reduce)this.tweens.add({targets:pet,y:528,angle:2,duration:1400,ease:'Sine.easeInOut',yoyo:true,repeat:-1});
 }
 decorate(kind,g){
  // Soft ambient effects stay behind draggable pieces and respect reduced motion.
  if(kind==='garden'||kind==='pair'||kind==='train'){
   g.fillStyle(0x659c72,.36);for(const x of [35,132,563,660]){g.fillRoundedRect(x-4,438,9,93,4);g.fillEllipse(x,425,72,70);g.fillEllipse(x-23,437,42,39)}
   for(let i=0;i<7;i++){const flower=this.image(22+i*108,555+(i%2)*11,'flower'+i%6,27,41).setAlpha(.8);if(!this.reduce)this.tweens.add({targets:flower,angle:5,duration:1700+i*90,yoyo:true,repeat:-1,delay:i*75,ease:'Sine.easeInOut'})}
  }
  if(kind==='bubble'){for(let i=0;i<7;i++){const o=this.add.circle(22+i*110,550-(i%3)*30,4+i%3,0xf3ffff,.35).setStrokeStyle(1,0xf1ffff,.65);if(!this.reduce)this.tweens.add({targets:o,y:100+(i%3)*10,x:o.x+Math.sin(i)*35,alpha:.08,duration:5600+i*320,repeat:-1,delay:i*170,ease:'Linear'})}}
  if(kind==='magic'||kind==='forge'){for(let i=0;i<8;i++){const x=[30,85,612,672][i%4],y=194+Math.floor(i/4)*300;const o=this.add.star(x,y,4,3,9,kind==='magic'?0xb2dfe5:0xffd98b,.65);if(!this.reduce)this.tweens.add({targets:o,alpha:.25,y:y-10,scale:.82,duration:1900+i*80,yoyo:true,repeat:-1,ease:'Sine.easeInOut'})}}
 }
 heading(t,sub){this.text(350,62,t,39,'#345a4d');if(sub)this.text(350,104,sub,22,'#4b6e5d',{wordWrap:{width:635}})}
 info(t){this.statusText=this.text(350,730,t,23,'#6f583c',{wordWrap:{width:650}});this.setStatus(t)}
 tile(label,x,y,w=125,h=84,color=0xfff6df,stroke=0xcfae76){
  const g=this.add.graphics();g.fillStyle(0x6d5c44,.2);g.fillRoundedRect(-w/2,-h/2+5,w,h,15);g.fillStyle(color);g.fillRoundedRect(-w/2,-h/2,w,h,15);g.lineStyle(3,stroke);g.strokeRoundedRect(-w/2,-h/2,w,h,15);const txt=this.letter(0,0,label,Math.min(42,Math.round(w*.80/Math.max(2,label.length*.72))), '#4c695e');const c=this.add.container(x,y,[g,txt]);c.setSize(w,h);c.setInteractive({useHandCursor:true});c.setDepth(5);c.arcadeLabel=label;c.arcadeText=txt;return c
 }
 draggable(c,drop,tap,move){c.arcadeDrag=true;c.arcadeDrop=drop;c.arcadeOnMove=move;this.input.setDraggable(c);c.on('pointerup',()=>{if(!c.arcadeMoved&&!c.arcadeDisabled&&c.active)tap?.(c)});return c}
 inRect(x,y,cx,cy,w,h){return Math.abs(x-cx)<=w/2&&Math.abs(y-cy)<=h/2}
 tray(options,handler,{y=641,w=145,h=94,cols=4,fill=0xfff6df,stroke=0xd1b281,target=null}={}){
  const step=Math.min(w+13,(ARCADE_W-28)/cols);return options.map((val,j)=>{const x=(ARCADE_W-step*(Math.min(cols,options.length)-1))/2+(j%cols)*step;const tile=this.tile(val,x,y+Math.floor(j/cols)*(h+12),w,h,fill,stroke);this.draggable(tile,(p,o)=>{if(target&&!target(p,o)){this.setStatus('把积木放到目标位置');return false}handler(val,p,o,true);return false},o=>handler(val,null,o,false));return tile})
 }
 reject(o,msg='再试试，答错不会扣星星！'){this.miss=true;this.setStatus(msg);if(o?.active){this.tweens.add({targets:o,x:o.x+8,duration:60,yoyo:true,repeat:2,onComplete:()=>{if(o.active&&o.arcadeStart)o.setPosition(o.arcadeStart.x,o.arcadeStart.y)}})}}
 burst(x,y){for(let j=0;j<13;j++){const a=j*2*Math.PI/13;const p=this.textures.exists('kenneySparkle')?this.image(x,y,'kenneySparkle',15+j%4*2,15+j%4*2).setTint([0xffd06a,0x91d39e,0xbca0e4,0xec9396,0x8ccfdb][j%5]).setDepth(18):this.add.star(x,y,5,3+j%3,8+j%4,0xffd06a).setDepth(18);this.tweens.add({targets:p,x:x+Math.cos(a)*(50+j*5),y:y+Math.sin(a)*(45+j*4),alpha:0,scale:.35,duration:this.reduce?20:530,ease:'Cubic.easeOut',onComplete:()=>p.destroy()})}}
 hear(){if(this.hearOverride)return this.hearOverride();if(this.pinyinTarget)return speakPinyin(this.pinyinTarget);if(this.audioTarget)advSpeak(this.audioTarget);else if(this.mode==='forge'&&this.forgeInitial)speakPinyin(initialKey(this.forgeInitial))}
 wait(ms,cb){this.time.delayedCall(this.reduce?Math.min(ms,120):ms,()=>{if(this.epoch===phaserEpoch)cb()})}
 finish(id,total,detail,replayMode=this.mode){
  if(id.startsWith('quiz:'))state.quizWins++;else state.gameWins++;
  const rr=recordRound(id,this.first,total);const replayOpts=this.options;stopAudio();this.resultScene(rr,detail,replayMode,replayOpts)
 }

 gardenLearn(){
  SceneMusic?.setTrack(null);this.clear();if(this.round>=this.items.length){if(flowerCount('vowel')>=6)badge('garden');return this.finish('garden:'+this.g.id+':'+this.options.pack,this.items.length,'每朵花都是你学会的拼音！')}
  this.miss=false;const i=this.items[this.round],r=this.g.items[i];this.pinyinTarget=lessonAudioKey(this.g,i);this.bg('garden');this.progress(this.round,this.items.length);this.heading('认识新种子','听拼音本身，跟着读');
  this.rect(350,299,594,283,0xfff9e4,0xd5b77e,24);
  this.letter(183,286,r[0],Math.min(88,250/Math.max(1,r[0].length*.68)),'#427c50');const illustration=this.icon(490,241,r[3],109);this.hearOverride=()=>speakLesson(this.g,i);illustration?.setInteractive({useHandCursor:true}).on('pointerup',()=>{speakPinyin(exampleAudioKey(this.g,i));this.animateIllustration(illustration,r[2],r[1])});this.letter(490,337,r[1],37,'#478354');this.text(490,395,r[2],40,'#634324');
  this.btn(350,492,390,77,'🔊 听拼音',()=>this.hear(),0x648eae,'#fff',32);
  this.rect(350,570,600,56,0xfff6df,0xd9b87b,15);this.text(350,570,r[4]||'记住这个拼音，再找它的种子',26,'#38593c');
  this.btn(350,675,470,82,'去种花 →',()=>this.gardenPlant(),0x4e9c69,'#fff',34);
  this.setStatus('先听拼音，再去种花。');
 }
 gardenPlant(){
  SceneMusic?.setTrack('adventure');const i=this.items[this.round],r=this.g.items[i];this.clear();this.bg('garden');this.progress(this.round,this.items.length);
  this.heading('把种子种进花盆',this.g.id==='initial'?'听拼音，找到对应声母':'听拼音，找到对应韵母');this.pinyinTarget=lessonAudioKey(this.g,i);
  this.toyArt(350,220,'plaque-small',610,155,true);const picture=this.icon(160,220,r[3],90);this.toyTitle(350,201,'听一听',36,'#3e7754');this.toyTitle(350,242,'找对应的拼音',25,'#654e32');
  const hear=()=>speakLesson(this.g,i);this.hearOverride=hear;
  this.btn(560,220,125,74,'🔊 听',hear,0x648eae,'#fff',26);
  this.image(350,435,'pot',220,183);
  const choices=shuffled([i,...shuffled(this.g.items.map((_,j)=>j).filter(j=>j!==i)).slice(0,3)]).map(j=>this.g.items[j][0]);
  this.setStatus('点选正确种子，或拖到花盆。');
  const tiles=this.tray(choices,(v,p,o)=>{
   if(this.lock)return;if(v!==r[0]){this.reject(o,'不是这颗种子，听听再选！');this.hear();return}
   this.lock=true;tiles.forEach(x=>x.destroy());if(!this.miss)this.first++;this.image(350,405,'seed',75,68);this.burst(350,408);this.setStatus('种对了！请点水壶浇水。');
   let watering=false;const jug=this.image(570,435,'can',140,130).setFlipX(true).setInteractive({useHandCursor:true});
   const pour=()=>{
    if(watering)return;watering=true;water.zone.disableInteractive();jug.disableInteractive();jug.setPosition(493,345).setAngle(-48);
    const a=-48*Math.PI/180,dx=-jug.displayWidth*.43,dy=-jug.displayHeight*.32,spoutX=jug.x+dx*Math.cos(a)-dy*Math.sin(a),spoutY=jug.y+dx*Math.sin(a)+dy*Math.cos(a);
    for(let j=0;j<11;j++){const d=this.add.ellipse(spoutX+(j%3-1)*5,spoutY+4,9,19,0x6acded);this.tweens.add({targets:d,x:347+j%4*11,y:407,alpha:0,duration:this.reduce?20:440,delay:this.reduce?0:j*35,onComplete:()=>d.destroy()})}
    this.wait(550,()=>{const result=growReward(this.g,i,{repeatStar:true});this.flowerBloomScene({label:r[0],py:r[1],ch:r[2],audioKey:lessonAudioKey(this.g,i),result,round:i,completed:this.round+1,totalRounds:this.items.length,nextLabel:'下一朵花 →',next:()=>{this.round++;this.gardenLearn()}})});
   };
   const water=this.btn(350,665,485,92,'💧 给小花浇水',pour,0x5c9bc2,'#fff',35);
   this.draggable(jug,p=>{if(this.inRect(p.x,p.y,350,432,325,255)){pour();return true}this.setStatus('把水壶拖到花盆，或者点浇水按钮。');return false},pour)
  },{y:655,w:150,h:108,cols:4,target:p=>this.inRect(p.x,p.y,350,440,280,230)});this.hear()
 }
 forgePick(){
  this.clear();this.bg('forge');this.heading('魔法炼字工坊','把两个拼音积木拖进魔法锅，再搅拌');this.image(350,332,'forge',240,200);this.rect(210,460,190,78,0xdbeef5,0x9ccada);this.rect(490,460,190,78,0xf3e3fb,0xcbb4df);this.letter(210,460,this.forgeInitial||'声母',this.forgeInitial?52:27);this.letter(490,460,this.forgeFinal||'韵母',this.forgeFinal?52:27);this.text(350,460,'＋',45);
  const target=this.forgeMode==='recipe'?this.recipeItems[this.round]:null;
  if(target){this.rect(421,155,360,66,0xfff8e6,0xe6c28a);this.text(421,155,'配方 '+(this.round+1)+' / 5：'+target[4]+' '+target[3],32);this.pinyinTarget=syllableKey(target[2])}else this.audioTarget=null;
  if($('#engineProgress'))$('#engineProgress').textContent=this.forgeMode==='recipe'?(this.round+1)+' / 5 配方':'自由炼字 · '+this.forgeCount+' 个';this.btn(100,155,168,50,this.forgeMode==='free'?'挑战配方':'自由造字',()=>{if(this.forgeMode==='free'){this.forgeMode='recipe';this.recipeItems=shuffled(FORGE).slice(0,5);this.round=0;this.first=0}else this.forgeMode='free';this.forgeInitial=null;this.forgeFinal=null;this.miss=false;this.forgePick()},0x9981bd,'#fff',21);
  if(!this.forgeInitial){
   const pool=[...new Set(FORGE.map(x=>x[0]))];const allOpts=target?shuffled([target[0],...shuffled(pool.filter(x=>x!==target[0])).slice(0,3)]):pool;const page=target?0:Math.min(this.initialPage||0,Math.ceil(allOpts.length/4)-1);const opts=target?allOpts:allOpts.slice(page*4,page*4+4);this.info('先把声母拖进蓝色槽');
   if(!target&&allOpts.length>4)this.pager(page,Math.ceil(allOpts.length/4),p=>{this.initialPage=p;this.forgePick()});
   this.tray(opts,(v,p,o)=>{if(target&&v!==target[0])return this.reject(o,'听听配方的第一个音');this.forgeInitial=v;this.finalPage=0;this.pinyinTarget=target?syllableKey(target[2]):initialKey(v);this.forgePick()}, {cols:4,w:145,h:94,y:641,target:p=>this.inRect(p.x,p.y,210,460,220,130)||this.inRect(p.x,p.y,350,332,280,180),fill:0xe0f1f8,stroke:0x97c5d4})

  }else if(!this.forgeFinal){const rows=FORGE.filter(r=>r[0]===this.forgeInitial),pool=[...new Set(FORGE.map(r=>r[1]))];const allOpts=target?shuffled([target[1],...shuffled(pool.filter(x=>x!==target[1])).slice(0,3)]):rows.map(r=>r[1]);const page=target?0:Math.min(this.finalPage||0,Math.ceil(allOpts.length/4)-1);const opts=target?allOpts:allOpts.slice(page*4,page*4+4);this.info('再把韵母拖进紫色槽');this.btn(112,523,160,49,'换声母',()=>{this.forgeInitial=null;this.finalPage=0;this.forgePick()},0x91b3b8,'#fff',20);if(!target&&allOpts.length>4)this.pager(page,Math.ceil(allOpts.length/4),p=>{this.finalPage=p;this.forgePick()},true);this.tray(opts,(v,p,o)=>{if(target&&v!==target[1])return this.reject(o,'再听一遍，找正确的韵母');this.forgeFinal=v;this.forgeMix()}, {cols:4,w:145,h:94,y:641,target:p=>this.inRect(p.x,p.y,490,460,220,130)||this.inRect(p.x,p.y,350,332,280,180),fill:0xf5e5ff,stroke:0xc5a9df})

  }
 }
 pager(page,pages,set,offset=false){const x=offset?420:350;this.text(x,544,(page+1)+' / '+pages,25,'#75618f');if(page>0)this.btn(x-100,544,88,55,'‹',()=>set(page-1),0xa68ac6,'#fff',34);if(page<pages-1)this.btn(x+100,544,88,55,'›',()=>set(page+1),0xa68ac6,'#fff',34)}
 forgeMix(){
  const row=FORGE.find(r=>r[0]===this.forgeInitial&&r[1]===this.forgeFinal);if(!row){this.forgeFinal=null;return this.forgePick()}
  this.clear();this.bg('forge');this.heading('搅一搅，魔法开始！','拖动魔法棒划圈，或连续点击搅拌');
  this.rect(350,173,470,87,0xfff2d5,0xe2bf86);this.letter(210,173,row[0],50);this.text(350,173,'＋',45);this.letter(490,173,row[1],48);
  this.storyImage(350,407,'props','prop-bowl',380,264);this.add.ellipse(350,325,272,67,0x70cda2,.89).setStrokeStyle(5,0xe9f9df,.9);this.image(275,333,'star',45,45);this.image(405,328,'gem',44,45);this.text(350,444,'魔法锅',34,'#39705b');
  const wand=this.storyImage(530,285,'props','prop-wand',145,145)||this.image(530,285,'star',102,92);wand.setInteractive({useHandCursor:true});this.input.setDraggable(wand);wand.arcadeDrag=true;let last=null,stir=0,travel=0;const meter=this.text(350,568,'搅拌 0 / 3',29,'#745692');
  const mix=()=>{if(this.lock)return;stir++;meter.setText('搅拌 '+Math.min(3,stir)+' / 3');this.tweens.add({targets:wand,angle:wand.angle+120,duration:280});this.burst(350,315);if(stir>=3){this.lock=true;this.wait(350,()=>this.forgeReveal(row))}};
  wand.arcadeOnStart=p=>{last={x:p.x,y:p.y};travel=0};wand.arcadeOnMove=(p,o)=>{o.setPosition(p.x,p.y);if(last){travel+=Math.hypot(p.x-last.x,p.y-last.y);if(travel>=95){travel=0;mix()}}last={x:p.x,y:p.y}};wand.arcadeDrop=()=>{last=null;wand.setPosition(530,285);mix();return true};wand.on('pointerup',()=>{if(!wand.arcadeMoved)mix()});this.btn(350,654,270,72,'搅拌魔法锅',mix,0x9980bc,'#fff',27);this.info('每划一次，魔法锅就会冒出星星！')
 }
 forgeReveal(row){
  this.clear();this.bg('forge');this.heading('魔法成功！','拼音真的变成汉字啦！');
  if(this.forgeMode==='recipe'){if(!this.miss)this.first++;this.round++}
  if(remember(row[3],row[2],row[4]))rewardMoment();if(Object.values(state.treasures).filter(v=>FORGE.some(a=>a[3]===v.text&&a[2]===v.py)).length>=5){badge('forge');rewardMoment()}this.pinyinTarget=syllableKey(row[2]);this.hear();this.forgeCount++;this.burst(350,280);
  const result=this.rect(350,278,440,246,0xfff3d7,0xe7bd77,26);this.letter(350,197,row[2],60);this.icon(256,317,row[4],104);this.text(444,318,row[3],93,'#694a8c');this.btn(350,434,214,59,'🔊 读一读',()=>this.hear());if(row[5]?.length){this.text(350,503,'同音字也能变出来！',22);row[5].forEach((a,j)=>this.btn(350,553+j*56,220,48,a[1]+' '+a[0],()=>{if(remember(a[0],row[2],a[1]))rewardMoment();speakPinyin(syllableKey(row[2]));this.burst(350,545)},0xc294cb,'#fff',24))}
  this.btn(350,653,270,70,this.forgeMode==='recipe'&&this.round===5?'打开魔法奖励':'再造一个字',()=>{if(this.forgeMode==='recipe'&&this.round===5){return this.finish('forge:recipe',5,'五个魔法配方全部完成！')}this.forgeInitial=null;this.forgeFinal=null;this.miss=false;this.forgePick()});this.info('发现 '+row[3]+'，已经放入宝物册')
 }
 magicGate(){
  if(this.round>=this.items.length)return this.magicChest();const r=this.items[this.round];this.clear();this.bg('magic');this.progress(this.round,this.items.length);this.heading('矿洞的拼音锁','听音或看图，把两把钥匙插进正确锁孔');this.pinyinTarget=syllableKey(r[2]);this.miss=false;this.magicA=false;this.magicB=false;
  this.rect(350,185,330,94,0xe8f1e9,0x98b6b5);this.icon(302,184,this.magicMode==='word'?r[4]:'🎵',63);this.text(407,184,this.magicMode==='word'?r[3]:'？',43);this.btn(560,185,135,58,'🔊 听',()=>this.hear());
  this.storyImage(350,399,'props','prop-gate',405,340);const leftDoor=this.storyImage(264,400,'props','prop-door',177,246),rightDoor=this.storyImage(436,400,'props','prop-door',177,246);this.image(350,270,'gem',83,75);
  const slots=[{x:263,y:405,label:'声母'},{x:438,y:405,label:'韵母'}].map(s=>{const panel=this.rect(s.x,s.y,137,108,0xfff4d4,0xd5b66c,18);const lock=this.storyImage(s.x,s.y-26,'props','prop-lock',43,48);return {...s,panel,lock,text:this.letter(s.x,s.y+21,s.label,27)}});
  const phases=[0,1];const showKeys=phase=>{this.magicPhase=phase;const pool=[...new Set(FORGE.map(a=>a[phase]))];const keys=shuffled([r[phase],...shuffled(pool.filter(x=>x!==r[phase])).slice(0,3)]);this.setStatus(phase===0?'第一把钥匙是声母':'第二把钥匙是韵母');this.magicTiles=this.tray(keys,(v,p,o)=>{if(this.lock)return;if(v!==r[phase])return this.reject(o,'钥匙不合适，再听听！');this.lock=true;slots[phase].lock?.destroy();slots[phase].text.setY(slots[phase].y).setText(v).setFontSize(43).setColor('#397756');this.burst(slots[phase].x,slots[phase].y);this.magicTiles.forEach(x=>x.destroy());if(phase===0){this.lock=false;showKeys(1)}else{if(!this.miss)this.first++;if(!remember(r[3],r[2],r[4]))awardFun();this.setStatus('门打开了！得到一颗宝石');this.tweens.add({targets:[leftDoor,slots[0].panel,slots[0].text],x:'-=150',alpha:.1,duration:450});this.tweens.add({targets:[rightDoor,slots[1].panel,slots[1].text],x:'+=150',alpha:.1,duration:450});this.image(350,386,'kenneyGem',126,126);this.text(350,499,r[2]+' · '+r[3],36,'#f7ffef');this.hear();this.btn(350,646,220,73,'进入下一扇门',()=>{this.round++;this.magicGate()})}}, {target:p=>this.inRect(p.x,p.y,slots[phase].x,slots[phase].y,155,130),fill:phase===0?0xdceff6:0xf0e4ff,stroke:phase===0?0x8ec0d1:0xbea8d9})};this.info('把拼音钥匙拖进锁孔');showKeys(0);this.hear()
 }
 magicChest(){this.clear();this.bg('magic');this.progress(this.items.length,this.items.length);this.heading('找到大宝箱！','五扇石门都打开了');const closed=this.storyImage(350,422,'props','prop-closed-chest',320,250);for(let i=0;i<5;i++)this.image(214+i*68,184,'gem',55,48);const open=()=>{if(this.lock)return;this.lock=true;closed?.destroy();this.storyImage(350,422,'props','prop-chest',360,270);this.burst(350,397);this.reactMascot('cheer');badge('magic');this.wait(750,()=>this.finish('magic:'+this.magicMode,this.items.length,'你用拼音钥匙找到五颗宝石！'))};closed?.setInteractive({useHandCursor:true}).on('pointerup',open);this.btn(350,648,240,76,'打开宝箱',open);this.info('宝箱就在眼前，点击打开！')}
 trainLoad(){
  if(this.round>=this.items.length){badge('train');return this.finish('train',this.items.length,'五列货运小火车都已成功出发！')}
  this.clear();this.bg('train');this.progress(this.round,this.items.length);this.heading('词语货运站','拖动拼音货物装入对应车厢，再拉发车杆');const w=this.items[this.round];this.audioTarget=w[0];this.miss=false;this.cargo=[false,false];this.rect(350,193,335,100);this.icon(278,193,w[2],75);this.text(415,193,w[0],47);this.btn(575,193,130,60,'🔊 听',()=>this.hear());
  const track=this.add.graphics();track.lineStyle(6,0x6b736c);track.lineBetween(10,510,690,510);track.lineBetween(10,541,690,541);track.lineStyle(8,0x846446);for(let x=20;x<690;x+=38)track.lineBetween(x,504,x,548);
  const engine=this.storyImage(100,443,'props','prop-locomotive',192,165)||this.image(100,449,'train',200,166);const railParts=[engine];const wagons=[265,470].map((x,j)=>{const wagon=this.storyImage(x,441,'props','prop-wagon',196,174)||this.rect(x,427,174,116,0xf2ce94,0xbe9765,19);const plate=this.rect(x,413,142,87,0xfff5d9,0xc7a86c,15);const word=this.text(x,386,w[0][j],25,'#916234');const lab=this.letter(x,430,'?',44,'#456c54');railParts.push(wagon,plate,word,lab);return {x,lab,j}});
  this.info('找出第一个或第二个字的拼音货物');const opts=shuffled([...w[1],...shuffled([...new Set(WORDS.flatMap(x=>x[1]))].filter(x=>!w[1].includes(x))).slice(0,2)]);const tiles=this.tray(opts,(v,p,o,drag)=>{if(this.lock||o.arcadeDisabled)return;const j=drag?wagons.findIndex(z=>this.inRect(p.x,p.y,z.x,427,178,135)):this.cargo.findIndex(b=>!b);if(j<0||this.cargo[j])return this.reject(o,'请把货物装进空车厢');if(v!==w[1][j])return this.reject(o,'这节车厢的拼音还不对');this.cargo[j]=true;wagons[j].lab.setText(v).setColor('#386a4c');o.arcadeDisabled=true;o.disableInteractive();o.setAlpha(.25);this.burst(wagons[j].x,432);if(this.cargo.every(Boolean)){tiles.forEach(x=>x.destroy());this.lock=true;if(!this.miss)this.first++;this.setStatus('装货成功！拉动绿色发车杆');let sent=false;const depart=()=>{if(sent)return;sent=true;lever.arcadeDisabled=true;lever.disableInteractive();if(!remember(w[0],w[1].join(' '),w[2]))awardFun();this.hear();this.tweens.add({targets:railParts,x:'-=770',duration:this.reduce?100:950,ease:'Cubic.easeIn',onComplete:()=>{this.round++;this.trainLoad()}})};const lever=this.tile('发车',350,647,240,74,0xbee2ac,0x79a46e);this.draggable(lever,(p,o)=>{if(Math.abs(p.y-647)>22||Math.abs(p.x-350)>22){depart();return true}return false},()=>depart());}}, {target:p=>wagons.some(z=>this.inRect(p.x,p.y,z.x,427,178,135)),y:647});this.hear()
 }
 makeBubbleTexture(){if(!this.textures.exists('bubbleBall')){let g=this.make.graphics({x:0,y:0,add:false});g.fillStyle(0xb9e8ef);g.fillCircle(48,48,45);g.lineStyle(3,0xffffff);g.strokeCircle(48,48,43);g.fillStyle(0xffffff,.9);g.fillEllipse(32,23,23,11);g.fillStyle(0x8dccdf,.46);g.fillEllipse(55,70,48,18);g.generateTexture('bubbleBall',96,96);g.destroy()}}
 bubbleDive(){
  const s=this.g, idx=this.items[this.round];if(this.round>=this.items.length)return this.finish('bubble:'+s.id,this.items.length,'抓住了所有正确的拼音泡泡！');
  this.clear();this.bg('bubble');this.progress(this.round,this.items.length);this.heading('泡泡潜水员','听声音，抓住正在移动的正确泡泡！');const r=s.items[idx];this.pinyinTarget=lessonAudioKey(s,idx);this.miss=false;this.btn(350,160,220,64,'🔊 听声音',()=>this.hear());this.physics.world.setBounds(30,221,640,343);
  const opts=shuffled([idx,...shuffled(s.items.map((_,i)=>i).filter(i=>i!==idx)).slice(0,4)]);let balls=[];const bgroup=this.physics.add.group();this.bgroup=bgroup;
  opts.forEach((n,j)=>{const px=120+(j%3)*220, py=305+Math.floor(j/3)*160;const ball=this.physics.add.image(px,py,'bubbleBall').setDisplaySize(110,110).setBounce(1).setCollideWorldBounds(true);bgroup.add(ball);ball.setBounce(1).setCollideWorldBounds(true);ball.body.setCircle(44);ball.setVelocity(this.reduce?0:(j%2?1:-1)*(36+j*7),this.reduce?0:(j%3?1:-1)*(27+j*5));ball.setInteractive({useHandCursor:true});const txt=this.letter(px,py,s.items[n][0],39,'#386a86');txt.setDepth(3);const hit=()=>{if(this.lock||!ball.active)return;if(n!==idx){this.miss=true;this.setStatus('再听听，正确的泡泡还没抓到！');ball.setAlpha(.42);txt.setAlpha(.45);ball.disableInteractive();this.hear();return}this.lock=true;if(!this.miss)this.first++;awardFun();this.burst(ball.x,ball.y);ball.destroy();txt.destroy();balls.forEach(x=>{if(x.ball.active){x.ball.setVelocity(0);x.ball.disableInteractive()}});this.setStatus('抓到啦！'+r[1]+' · '+r[2]);this.rect(350,630,560,75,0xfff8dd,0xdcc38c);this.icon(260,630,r[3],55);this.letter(425,630,r[1],37);this.hear();this.wait(1000,()=>{this.round++;this.bubbleDive()})};ball.on('pointerdown',hit);balls.push({ball,txt,n,hit})});
  this.bubbleCollider=this.physics.add.collider(bgroup,bgroup);this.bubbles=balls;
  this.info('点击正在漂浮的泡泡，不限时间');this.hear()
 }
 update(){if(this.bubbles.length)for(const x of this.bubbles)if(x.ball.active&&x.txt.active){x.txt.setPosition(x.ball.x,x.ball.y)}}
 pairSetup(){
  this.clear();this.bg('pair');this.heading('彩绳森林','从拼音拖出一条绳子，连到对应图片');this.pairIds=shuffled(blends.map((_,i)=>i).filter(i=>i!==2)).slice(0,4);let right=shuffled(this.pairIds);if(right.every((x,i)=>x===this.pairIds[i]))right=right.slice(1).concat(right[0]);this.pairMatched=new Set();if($('#engineProgress'))$('#engineProgress').textContent='0 / 4 对';this.pairMissed=new Set();this.pairLeft=[];this.pairRight=[];this.rope=this.add.graphics().setDepth(1);
  this.text(154,166,'拼音',28);this.text(546,166,'图片',28);this.pairIds.forEach((n,j)=>{const y=234+j*101;const b=this.tile(blends[n][2],154,y,204,80,0xfff0d4,0xd6b77d);this.pairLeft.push({index:n,x:154,y,box:b});b.on('pointerdown',()=>{if(this.pairMatched.has(n))return;this.pairSelected=n;this.drawRopes();this.setStatus('拖到右边图片，也可以点图片')})});
  right.forEach((n,j)=>{const y=234+j*101;const c=this.rect(546,y,204,80,0xf2fae6,0xb8d4a3,14);this.icon(518,y,blends[n][4],59);this.text(581,y,blends[n][3],34,'#45694d');const zone=this.add.zone(546,y,204,80).setInteractive({useHandCursor:true});this.pairRight.push({index:n,x:546,y,zone,c});zone.on('pointerdown',()=>{if(this.pairSelected!==null)this.pairConnect(n);else speakPinyin(syllableKey(blends[n][2]))})});this.info('找出四对好朋友！');this.text(350,656,'每连对一对，就得到一颗星星',24,'#628052');this.drawRopes()
 }
 drawRopes(pointer){
  if(!this.rope?.active||!this.pairRight)return;this.rope.clear();let colors=[0xe4a56e,0x6db8cf,0xb293db,0x71b78c];for(const n of this.pairMatched){const l=this.pairLeft.find(x=>x.index===n),r=this.pairRight.find(x=>x.index===n),k=this.pairIds.indexOf(n);this.rope.lineStyle(13,0xffffff,.8);this.rope.lineBetween(l.x+102,l.y,r.x-102,r.y);this.rope.lineStyle(7,colors[k],1);this.rope.lineBetween(l.x+102,l.y,r.x-102,r.y)}
  if(this.pairSelected!==null){const l=this.pairLeft.find(x=>x.index===this.pairSelected);if(l){const target=pointer||{x:350,y:l.y};this.rope.lineStyle(8,0xe8b85e);this.rope.lineBetween(l.x+100,l.y,target.x,target.y);this.rope.fillStyle(0xffe29a);this.rope.fillCircle(target.x,target.y,8)}}
 }
 pairConnect(n){if(this.lock||this.pairSelected==null||this.pairMatched.has(n))return;const l=this.pairSelected;this.pairSelected=null;if(l!==n){this.pairMissed.add(l);this.setStatus('它们还不是一对，再找找吧！');this.drawRopes();speakPinyin(syllableKey(blends[n][2]));return}this.pairMatched.add(n);if($('#engineProgress'))$('#engineProgress').textContent=this.pairMatched.size+' / 4 对';if(!this.pairMissed.has(n))this.first++;awardFun();this.drawRopes();const L=this.pairLeft.find(x=>x.index===n),R=this.pairRight.find(x=>x.index===n);this.burst(350,L.y);if(!this.reduce){const bead=this.add.star(L.x+102,L.y,5,5,11,0xffd469).setDepth(10);this.tweens.add({targets:bead,x:R.x-102,y:R.y,duration:480,ease:'Cubic.easeOut',onComplete:()=>bead.destroy()})}speakPinyin(syllableKey(blends[n][2]));this.setStatus('连对啦！'+blends[n][2]+' · '+blends[n][3]);if(this.pairMatched.size===4){this.lock=true;this.wait(750,()=>this.finish('pair',4,'四对好朋友都用彩绳连在一起了！'))}}
}
// Mode selection stays accessible outside the game canvas.
function phaserModes(mode){app.innerHTML=advHeader(mode==='magic'?'宝石矿洞':'泡泡潜水','选择玩法')+`<section class="whitePanel engineModePanel"><div class="engineModeArt">${art(mode==='magic'?'cave':'bubble')}</div><h1>${mode==='magic'?'今天去哪个矿洞？':'听音抓移动泡泡'}</h1><p>每个关卡都可以反复玩，不限时、不扣星。</p><div class="engineModeButtons">${mode==='magic'?'<button class="primary" data-engine-mode="listen">👂 听音找钥匙</button><button class="secondary" data-engine-mode="word">🖼 看字找钥匙</button>':[groups[0],groups[1],groups[3]].map(g=>`<button class="primary" data-engine-group="${g.id}">${g.icon} ${g.title}</button>`).join('')}</div></section>`;mapBack();document.querySelectorAll('[data-engine-mode]').forEach(b=>b.onclick=()=>launchPhaser('magic',{mode:b.dataset.engineMode}));document.querySelectorAll('[data-engine-group]').forEach(b=>b.onclick=()=>launchPhaser('bubble',{g:groups.find(g=>g.id===b.dataset.engineGroup)}))}
