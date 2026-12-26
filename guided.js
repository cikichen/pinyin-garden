'use strict';
// Fixed curriculum: introduce a small set, then practice one item at a time.
const GUIDE_GROUPS=()=>[groups[0],toneGroup,groups[1],groups[2],groups[3],blendGroup];
const GUIDE_UNITS=()=>GUIDE_GROUPS().flatMap((g,phase)=>{
 const size=g.id==='tones'?4:3;
 return Array.from({length:Math.ceil(g.items.length/size)},(_,i)=>({g,phase,unit:i+1,start:i*size,end:Math.min(g.items.length,(i+1)*size)}))
});
const GUIDE_NAMES=['认识单韵母','认识四声','认识声母','更多韵母','整体认读','拼出音节'];
const GUIDE_ART=['garden','song','train','bubble','pair','forge'];
function guidePos(){
 const units=GUIDE_UNITS(),step=Math.min(state.guide.step,units.length);
 return {step,item:step<units.length?Math.min(state.guide.item,units[step].end-units[step].start):0,units}
}
function guideLabel(g,n){return g.id==='blend'?g.items[n][2]:g.items[n][0]}
function guideExample(g,n){const a=g.items[n];return g.id==='blend'?{py:a[2],ch:a[3],icon:a[4],hint:'声母轻短，韵母响亮，连起来读',audioKey:lessonAudioKey(g,n)}:{py:g.id==='tones'?a[0]:a[1],ch:a[2],icon:a[3],audioKey:lessonAudioKey(g,n),hint:g.id==='initial'?'声母读得又轻又短':g.id==='whole'?'这个音节直接读':g.id==='tones'?a[4]:a[4]||'听拼音本身，跟着读'}}
Object.assign(PinyinScene.prototype,{
 guideHome(){
  SceneMusic?.setTrack('garden');this.clear();this.hubBackground('garden');
  const {step,item,units}=guidePos(),u=units[step];const done=step===units.length,phase=done?5:u.phase;
  this.heading('小兔学拼音','零基础也能学会 · 一次学一点');
  const pet=this.image(350,222,'turtle',260,235);
  if(!this.reduce)this.tweens.add({targets:pet,y:214,duration:1700,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  this.rect(111,158,175,46,0xfff8df,0xe7c380,15);this.text(111,158,'点我打招呼',21,'#5c714e');this.add.zone(111,158,175,46).setInteractive({useHandCursor:true}).on('pointerup',()=>{this.reactMascot('hop',pet);this.setStatus('你好！点击绿色按钮，开始学拼音！')});this.storyImage(115,255,'props','garden-sunny-cheer',112,140);this.storyImage(589,257,'objects','object-fox',104,127);this.toyArt(350,354,'plaque',633,113,true);
  this.plaqueLabel(350,335,done?'所有入门关都完成啦！':GUIDE_NAMES[phase]+' · 第 '+u.unit+' 小关',37,'#66401f',605,'guide-unit');
  this.plaqueLabel(350,373,done?'现在可以自由探索、反复练习': '先听、跟读，再玩游戏',27,'#654e32',580,'guide-unit-sub');
  this.btn(350,464,620,103,done?'▶ 重新练习第一关':step||item?'▶ 继续学习':'▶ 开始学习',()=>this.go('guidestep',done?{step:0,replay:true}:{}),0x4e9c69,'#fff',39);
  const px=[60,176,292,408,524,640];
  for(let i=0;i<6;i++){
   const x=px[i],finished=done||i<phase,current=!done&&i===phase;
   if(i<5){const g=this.add.graphics();g.lineStyle(9,finished?0x81ba83:0xd2ddbd);g.lineBetween(x+32,578,x+84,578)}
   this.add.circle(x,578,35,current?0xffda83:finished?0xa3d3a0:0xf2f3e8).setStrokeStyle(current?4:2,current?0xb78a3e:0xaec2a4);
   this.image(x,576,GUIDE_ART[i],54,47).setAlpha(finished||current?1:.55);
   this.text(x,629,['韵母','四声','声母','韵母','认读','拼读'][i],21,current?'#73552b':'#597958');if(finished)this.text(x+26,552,'✓',21,'#417b4d')
  }
  this.btn(167,704,287,82,'🗺 自由游戏',()=>this.go('hub'),0x8699bd,'#fff',30);
  this.btn(533,704,287,82,'📖 拼音课堂',()=>this.go('classroom'),0xa48bbf,'#fff',30);
  if($('#engineProgress'))$('#engineProgress').textContent='学习 '+step+' / '+units.length+' 关';
  this.setStatus(done?'全部完成，可以复习或探索自由游戏。':step||item?'点击绿色大按钮，继续上次的学习。':'点击绿色大按钮开始第一关。每关只学三四个拼音。');
 },
 guideEnter(){
  const {step,item,units}=guidePos();
  this.guideStep=this.options.replay?this.options.step:step;this.guideReplay=!!this.options.replay;
  if(this.guideStep>=units.length)return this.guideHome();
  this.guideUnit=units[this.guideStep];this.guideIndex=this.guideReplay?0:item;
  if(this.guideIndex>=this.guideUnit.end-this.guideUnit.start){this.guideReviewIndex=0;return this.guideReview()}
  this.guideTeach();
 },
 guideTeach(){
  SceneMusic?.setTrack(null);const {g,start,end,phase}=this.guideUnit,n=start+this.guideIndex,a=g.items[n],ex=guideExample(g,n),label=guideLabel(g,n);
  this.clear();this.hubBackground('garden');this.progress(this.guideIndex,end-start);this.heading('①  听一听，跟着读',GUIDE_NAMES[phase]+' · '+(this.guideIndex+1)+' / '+(end-start));this.pinyinTarget=ex.audioKey;
  // A letter is a physical toy tile, not text on a website card.
  let letterToy,exampleToy,exampleX,exampleY;
  if(g.id==='blend'){
   this.toyArt(107,244,'letter-board',165,174,true);this.toyArt(350,244,'letter-board',165,174,true);this.toyArt(592,244,'letter-board',165,174,true);
   this.letter(107,244,a[0],65);this.toyTitle(228,244,'＋',42);this.letter(350,244,a[1],65);this.toyTitle(470,244,'＝',42);this.letter(592,244,a[2],56);
   this.toyArt(350,390,'plaque-small',440,138,true);
   exampleX=235;exampleY=390;exampleToy=this.icon(exampleX,exampleY,ex.icon,108);this.letter(445,360,ex.py,39);this.text(445,407,ex.ch,50,'#624227',{backgroundColor:'#f6e6c8'});
   letterToy=null
  }else{
   letterToy=this.toyArt(183,300,'letter-board',275,275,true);
   const labelSize=label.length>=3?86:label.length===2?109:148;
   this.letter(183,g.id==='tones'?264:292,label,labelSize,'#306c47');
   this.toyArt(506,303,'example-card',275,348,true);
   exampleX=506;exampleY=242;exampleToy=this.icon(exampleX,exampleY,ex.icon,127);
   this.letter(506,346,ex.py,45,'#477b53');this.text(506,394,ex.ch,58,'#524127');this.text(506,440,'点读例字',23,'#6c583a');
   if(g.id==='tones'){
    const shapes=[[[119,344],[244,344]],[[119,369],[244,321]],[[119,321],[181,369],[244,321]],[[119,321],[244,369]]];
    const a=shapes[n],gr=this.add.graphics().lineStyle(7,0xd99e47,1);for(let j=1;j<a.length;j++)gr.lineBetween(...a[j-1],...a[j]);
   }
   this.toyArt(183,420,'icon-sound',50,50);
  }
  this.toyArt(350,501,'hint-strip',575,82,true);
  const followHint=this.toyTitle(350,500,ex.hint,30,'#456237');
  const hear=()=>{
   FollowRecorder.cancel(this);
   if(g.id==='blend')speakPinyinSequence([initialKey(a[0]),finalKey(a[1],true),ex.audioKey]);else speakPinyin(ex.audioKey);
   this.burst(letterToy?183:592,292);
   if(letterToy&&!this.reduce){const sx=letterToy.scaleX,sy=letterToy.scaleY;this.tweens.add({targets:letterToy,scaleX:sx*1.06,scaleY:sy*1.06,angle:-2,duration:160,yoyo:true,ease:'Sine.easeInOut'})}
   this.reactMascot('hop');this.setStatus('跟着声音读：'+label)
  };this.hearOverride=hear;
  if(g.id==='blend'){[[107,initialKey(a[0])],[350,finalKey(a[1],true)],[592,ex.audioKey]].forEach(([x,key])=>this.add.zone(x,244,165,174).setInteractive({useHandCursor:true}).on('pointerup',()=>speakPinyin(key)))}else this.add.zone(183,300,275,275).setInteractive({useHandCursor:true}).on('pointerup',hear);
  this.add.zone(g.id==='blend'?350:506,g.id==='blend'?390:303,g.id==='blend'?440:275,g.id==='blend'?138:348).setInteractive({useHandCursor:true}).on('pointerup',()=>{FollowRecorder.cancel(this);speakPinyin(exampleAudioKey(g,n));this.animateIllustration(exampleToy,ex.ch,ex.py);this.setStatus('例字：'+ex.ch+'（'+ex.py+'）')});
  this.btn(183,585,315,91,'🔊 听拼音',hear,0x658db5,'#fff',34);
  this.followButton(ex,517,585,315,91,followHint);
  this.btn(350,694,516,91,'我会了，去玩  →',()=>this.guidePlay(),0x4e9c69,'#fff',34);
  this.setStatus('先听声音，点金色按钮跟读（可跳过），再点绿色按钮。');
 },
 guidePlay(){
  SceneMusic?.setTrack('adventure');const {g,start,end,phase}=this.guideUnit,n=start+this.guideIndex,ex=guideExample(g,n),label=guideLabel(g,n);
  this.clear();this.hubBackground('garden');this.progress(this.guideIndex,end-start);this.heading('②  找到拼音种子','点正确的种子，帮小兔种花');this.pinyinTarget=ex.audioKey;
  const clue=g.id==='initial'?'找对应的声母':g.id==='final'?'找对应的韵母':g.id==='tones'?'找正确的声调':'找对应的拼音';
  this.toyArt(350,222,'plaque-small',610,165,true);const exampleToy=this.icon(156,221,ex.icon,96);
  // No written answer before the child selects a seed. Only audio and illustration cues.
  this.toyTitle(352,203,'听一听',36,'#3e7754');this.toyTitle(352,245,clue,25,'#654e32');
  this.btn(559,221,125,74,'🔊 听',()=>this.hear(),0x789ab8,'#fff',26);
  this.image(350,435,'pot',220,183);
  const others=shuffled(g.items.map((_,j)=>j).filter(j=>j!==n&&guideLabel(g,j)!==label));const candidates=shuffled([n,...others.slice(0,2)]);
  const opts=candidates.map(j=>guideLabel(g,j));this.setStatus('听声音，'+clue+'。点选种子，或拖到花盆。');
  this.hearOverride=()=>{speakPinyin(ex.audioKey);this.reactMascot('hop')};exampleToy?.setInteractive({useHandCursor:true}).on('pointerup',()=>this.hear());const tiles=this.tray(opts,(val,p,o)=>{
   if(this.lock)return;if(val!==label){this.reject(o,'没关系，再听一遍，试试其他种子。');this.hear();return}
   this.lock=true;tiles.forEach(t=>t.destroy());const seed=this.image(350,405,'seed',75,68);this.burst(350,408);this.setStatus('种对了！请点水壶浇水。');
   let watering=false;const jug=this.image(570,435,'can',140,130).setFlipX(true).setInteractive({useHandCursor:true});const pour=()=>{if(watering)return;watering=true;water.zone.disableInteractive();jug.disableInteractive();jug.setPosition(493,345).setAngle(-48);const can=jug;const a=-48*Math.PI/180,dx=-jug.displayWidth*.43,dy=-jug.displayHeight*.32,spoutX=jug.x+dx*Math.cos(a)-dy*Math.sin(a),spoutY=jug.y+dx*Math.sin(a)+dy*Math.cos(a);for(let j=0;j<11;j++){const d=this.add.ellipse(spoutX+(j%3-1)*5,spoutY+4,9,19,0x6acded);this.tweens.add({targets:d,x:347+j%4*11,y:407,alpha:0,duration:this.reduce?20:440,delay:this.reduce?0:j*35,onComplete:()=>d.destroy()})}
    this.wait(550,()=>{
     const last=this.guideIndex+1>=end-start;
     if(!this.guideReplay)state.guide={step:this.guideStep,item:this.guideIndex+1};
     const result=growReward(g,n);
     this.flowerBloomScene({label,py:ex.py,ch:ex.ch,audioKey:ex.audioKey,result,round:n,completed:this.guideIndex+1,totalRounds:end-start,nextLabel:last?'听音挑战 →':'下一颗种子 →',next:()=>{if(last){this.guideReviewIndex=0;this.guideReview()}else{this.guideIndex++;this.guideTeach()}}});
    })
   };const water=this.btn(350,665,485,92,'💧 给小花浇水',pour,0x5c9bc2,'#fff',35);this.draggable(jug,(p)=>{if(this.inRect(p.x,p.y,350,432,325,255)){pour();return true}this.setStatus('把水壶拖到花盆，或者点浇水按钮。');return false},pour)
  },{y:655,w:202,h:112,cols:3,target:p=>this.inRect(p.x,p.y,350,440,280,230)});
  this.hear();
 },
 guideReview(){
  SceneMusic?.setTrack(null);const {g,start,end}=this.guideUnit,idx=this.guideReviewIndex||0,n=start+idx;
  if(n>=end){if(!this.guideReplay){state.guide={step:this.guideStep+1,item:0};save()}return this.guideWin()}
  const ex=guideExample(g,n),label=guideLabel(g,n),reviewTheme=['garden','forge','train','bubble','pair','magic'][this.guideUnit.phase];
  this.clear();this.hubBackground(reviewTheme);this.progress(idx,end-start);this.heading('③  听音找拼音','不看答案也试一试，答错没关系');this.pinyinTarget=ex.audioKey;
  const mascot=this.image(350,245,'turtle',190,158);
  if(!this.reduce)this.tweens.add({targets:mascot,y:237,duration:1000,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  this.toyArt(350,355,'hint-strip',500,70,true);const hint=this.text(350,355,'准备好了吗？',34,'#365e49');this.btn(350,438,480,92,'🔊 播放声音',()=>this.hear(),0x648eae,'#fff',34);
  this.btn(350,544,390,84,'看一眼提示',()=>{hint.setText('提示：'+label).setColor('#3b7752');this.hear()},0xb194c5,'#fff',28);
  const choices=shuffled(Array.from({length:end-start},(_,i)=>start+i));const width=choices.length===4?150:195;
  const labels=choices.map(i=>guideLabel(g,i));const tiles=labels.map((v,i)=>{const x=350+(i-(labels.length-1)/2)*(width+12);const c=this.tile(v,x,663,width,102);c.on('pointerup',()=>{if(this.lock)return;if(v!==label){this.reject(c,'再试一次，听一听或看提示。');hint.setText('提示：'+label);this.hear();return}this.lock=true;tiles.forEach(b=>b.disableInteractive());hint.setText('答对了！'+label+' · '+ex.ch);this.burst(c.x,c.y);this.hear();this.setStatus('答对啦！准备下一个。');this.wait(1000,()=>{this.guideReviewIndex=idx+1;this.guideReview()})});return c});
  this.hearOverride=()=>speakPinyin(ex.audioKey);this.setStatus('点击声音按钮，选择刚学过的拼音。有困难可以看提示。')
 },
 guideWin(){
  SceneMusic?.setTrack('reward');this.clear();this.hubBackground('garden');this.scenePlate('celebration');this.heading('小关完成！','你又学会了几个新拼音');
  const t=this.image(330,236,'trophy',200,175);this.image(548,245,'turtle',150,150);this.reactMascot('cheer');if(!this.reduce)this.tweens.add({targets:t,y:226,duration:1100,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
  for(let i=0;i<3;i++){const star=this.image(350+(i-1)*136,397,'star',113,104);if(!this.reduce){star.setAlpha(.2);this.tweens.add({targets:star,alpha:1,y:388,duration:300,delay:i*140,ease:'Back.easeOut'})}}
  const pos=guidePos(),finished=pos.step===pos.units.length;
  this.rect(350,509,570,116,0xfff8e5,0xe3bf86,22);this.text(350,486,'太棒了，继续加油！',37,'#80653b');
  this.text(350,531,'已完成 '+pos.step+' / '+pos.units.length+' 小关',29,'#537959');if($('#engineProgress'))$('#engineProgress').textContent='学习 '+pos.step+' / '+pos.units.length+' 关';
  if(!this.guideReplay){const id='guide:'+this.guideStep;const first=!state.reward.levels[id];if(first){state.gameWins++;recordRound(id,3,3)}}
  this.btn(350,608,500,83,finished?'回到学习首页':this.guideReplay?'回到学习路线':'下一小关  →',()=>this.go(finished||this.guideReplay?'guide':'guidestep'),0x4e9c69,'#fff',34);
  this.btn(350,707,500,72,'稍后再学',()=>this.go('guide'),0xa2a4bd,'#fff',30);this.setStatus('进度已保存，可以休息，之后从这里继续。');this.burst(350,230)
 }
});
