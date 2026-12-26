'use strict';
/* The map, classroom, collection, mode pickers and music stage are all game-engine scenes. */
const HUB_MODES=['guide','guidestep','hub','classroom','learn','quizselect','quiz','gardenselect','magicselect','bubbleselect','album','treasures','songselect','songplay','progress','result'];
Object.assign(ARCADE_TITLES,{guide:'小兔学拼音',guidestep:'跟着小兔学',hub:'拼音冒险岛',classroom:'拼音课堂',learn:'拼音课堂',quizselect:'听音挑战',quiz:'听音挑战',gardenselect:'字母花园',magicselect:'宝石矿洞',bubbleselect:'泡泡潜水',album:'奖励城堡',treasures:'宝物收藏',songselect:'儿歌剧场',songplay:'儿歌剧场',progress:'学习地图',result:'冒险成功'});
Object.assign(PinyinScene.prototype,{
 emojiKey(v){return Array.from(String(v||'')).filter(c=>c.codePointAt(0)!==0xfe0f).map(c=>c.codePointAt(0).toString(16)).join('-')},
 icon(x,y,v,size=60){const key=this.emojiKey(v);if(this.textures.exists('emoji')&&this.textures.get('emoji').has(key))return this.add.image(x,y,'emoji',key).setDisplaySize(size,size);return this.text(x,y,v||'✧',size)},
 go(mode,opts={}){launchPhaser(mode,opts)},
 hubStart(){
  if(this.mode==='guide')return this.guideHome();
  if(this.mode==='guidestep')return this.guideEnter();
  if(this.mode==='hub')return this.hubMap();
  if(this.mode==='classroom'||this.mode==='quizselect')return this.classMenu(this.mode==='quizselect');
  if(this.mode==='learn')return this.lesson(this.options.g,this.options.i||0);
  if(this.mode==='quiz'){this.g=this.options.g;this.items=shuffled(this.g.items.map((_,i)=>i)).slice(0,5);return this.quizRound()}
  if(this.mode==='gardenselect')return this.gardenSelect();
  if(this.mode==='magicselect'||this.mode==='bubbleselect')return this.modeSelect(this.mode);
  if(this.mode==='album'||this.mode==='treasures'||this.mode==='progress')return this.albumScene(this.mode==='treasures'?'words':this.mode==='progress'?'progress':'stickers');
  if(this.mode==='songselect')return this.songSelect();
  if(this.mode==='songplay')return this.songPlay(this.options.song)
 },
 hubBackground(kind='garden'){
  this.bg(kind);
  // CC0 Kenney grass, jewels, and sparkle sprites complement our original map art.
  if(this.textures.exists('kenneyGrass')){for(const [x,y] of [[26,580],[672,565]])this.image(x,y,'kenneyGrass',52,52).setAlpha(.7)}
 },
 hubCard(x,y,w,h,{artKey,emoji,title,desc='',fill=0xfffae7,stroke=0xc6dbaf,onClick,badge='',titleSize=28}){
  const box=this.rect(x,y,w,h,fill,stroke,20);
  const icon=artKey?this.image(x-w/2+55,y,artKey,93,86):this.icon(x-w/2+55,y,emoji,70);
  const label=this.text(x-w/2+106,y-(desc?13:0),title,titleSize,'#355a4d',{align:'left',wordWrap:{width:w-124}}).setOrigin(0,.5);
  if(desc)this.text(x-w/2+106,y+22,desc,20,'#607b66',{align:'left',wordWrap:{width:w-120}}).setOrigin(0,.5);
  if(badge)this.text(x+w/2-16,y-h/2+15,badge,18,'#a66d30').setOrigin(1,0);
  const z=this.add.zone(x,y,w,h).setInteractive({useHandCursor:true});z.on('pointerover',()=>{if(!this.reduce)this.tweens.add({targets:icon,scaleX:icon.scaleX*1.06,scaleY:icon.scaleY*1.06,duration:100,yoyo:true})});z.on('pointerdown',()=>{box.y=4;icon.y=y+3});z.on('pointerup',()=>{box.y=0;icon.y=y;onClick?.()});z.on('pointerout',()=>{box.y=0;icon.y=y});return z
 },
 hubMap(){
  this.clear();this.cameras.main.setBackgroundColor(0xb6dfe4);this.image(350,379,'worldmap',700,760);
  this.rect(350,56,590,84,0xfff8dd,0xc9d9a9,24);this.text(350,43,'拼音冒险岛',42,'#365e49');this.text(350,78,'点岛屿，小兔会带你去！',21,'#63836d');
  const positions=[['gardenselect','garden','字母花园',115,186,(flowerCount('vowel')+flowerCount('initial')+flowerCount('final'))+'/47 朵'],['forge','forge','造字魔法屋',350,163,'造字配方'],['magicselect','cave','寻宝矿洞',585,186,'双拼音锁'],['bubbleselect','bubble','泡泡湖',115,372,'抓移动泡泡'],['album','castle','奖励城堡',350,350,unlockedStickers().length+'/'+STICKERS.length+'贴纸'],['train','train','词语火车',585,372,'装货发车'],['pair','pair','彩绳森林',193,552,'拖绳连线'],['songselect','song','儿歌剧场',505,552,'跟唱拍手']];
  for(const [mode,artKey,title,x,y,desc] of positions){
   this.add.ellipse(x,y+43,151,43,0x789b7a,.36);
   const icon=this.image(x,y-13,artKey,145,115);this.rect(x,y+60,172,59,0xfffae5,0xe3cc91,13);this.text(x,y+51,title,25,'#385f4a');this.text(x,y+77,desc,19,'#698153');
   const z=this.add.zone(x,y+15,183,143).setInteractive({useHandCursor:true});z.on('pointerup',()=>{if(this.lock)return;this.lock=true;this.tweens.add({targets:icon,angle:0,y:y-26,duration:180,yoyo:true,ease:'Sine.easeOut'});const pet=this.hubPet;this.tweens.add({targets:pet,x:x+(x>350?-70:70),y:y+19,duration:this.reduce?1:460,ease:'Sine.easeInOut',onComplete:()=>this.go(mode)})});
   if(!this.reduce)this.tweens.add({targets:icon,y:y-18,duration:1700+Math.random()*700,yoyo:true,repeat:-1,ease:'Sine.easeInOut',delay:Math.random()*800})
  }
  this.hubPet=this.image(350,470,'turtle',78,67).setDepth(12);this.btn(160,698,270,75,'从零学拼音',()=>this.go('guide'),0x5aa477,'#fff',30);this.btn(540,698,270,75,'听音闯关 →',()=>this.go('quizselect'),0x91a3cc,'#fff',30);
  this.setStatus('跟着小兔探索地图：六种游戏、儿歌和收藏册！');if($('#engineProgress'))$('#engineProgress').textContent='欢迎回来';
 },
 modeSelect(mode){this.clear();this.hubBackground(mode==='magicselect'?'magic':'bubble');this.heading(mode==='magicselect'?'宝石矿洞':'泡泡潜水','选择适合自己的玩法');this.image(350,238,mode==='magicselect'?'cave':'bubble',250,210);if(mode==='magicselect'){this.hubCard(350,425,580,105,{artKey:'gem',title:'听音找钥匙',desc:'听声音，拼出正确读音',onClick:()=>this.go('magic',{mode:'listen'})});this.hubCard(350,555,580,105,{artKey:'cave',title:'看字找钥匙',desc:'看字和图，找到声母与韵母',onClick:()=>this.go('magic',{mode:'word'})})}else [groups[0],groups[1],groups[3]].forEach((g,i)=>this.hubCard(350,385+i*111,580,94,{emoji:g.icon,title:g.title,desc:'听拼音，抓泡泡',onClick:()=>this.go('bubble',{g})}));this.setStatus('每关都可以反复玩，不限时间。')},
 classMenu(quiz=false){this.clear();this.hubBackground('garden');this.heading(quiz?'听音闯关':'拼音课堂',quiz?'听声音，选拼音，收集星星':'点读、跟读，学习 79 张拼音卡');all.forEach((g,i)=>this.hubCard(350,177+i*86,610,74,{emoji:g.icon,title:g.title,desc:quiz?Math.min(5,g.items.length)+' 道题':count(g)+' / '+g.items.length+' 已学习',titleSize:25,onClick:()=>this.go(quiz?'quiz':'learn',{g,i:Math.max(0,g.items.findIndex((_,j)=>!seen(g,j)))})}));this.btn(350,715,300,58,quiz?'回拼音课堂':'听音闯关 →',()=>this.go(quiz?'classroom':'quizselect'),0x91a3cc);this.setStatus('每天学一点，点一点、读一读就会了。')},
 lesson(g,i){SceneMusic?.setTrack(null);this.clear();this.hubBackground('garden');this.progress(g.items.length>6?Math.min(5,Math.floor(i*6/g.items.length)):i,Math.min(g.items.length,6));this.heading(g.title,'第 '+(i+1)+' / '+g.items.length+' 张');const a=g.items[i],tone=g.id==='tones',blend=g.id==='blend',label=tone?a[0]:blend?a[2]:a[0],py=tone?a[1]:blend?a[2]:a[1],ch=tone?a[2]:blend?a[3]:a[2],em=tone?a[3]:blend?a[4]:a[3];this.pinyinTarget=lessonAudioKey(g,i);
  this.rect(350,315,570,340,0xfffbeb,0xd4dca9,24);if(blend){this.letter(170,222,a[0],63);this.text(265,222,'＋',35);this.letter(350,222,a[1],63);this.text(440,222,'＝',35);this.letter(523,222,a[2],56)}else this.letter(350,233,label,110,'#438453');
  this.icon(265,379,em,90);this.letter(403,357,py,42,'#51945d');this.text(403,422,ch,60,'#3e604f');this.add.zone(350,382,300,145).setInteractive({useHandCursor:true}).on('pointerup',()=>speakPinyin(exampleAudioKey(g,i)));
  if(tone){const gph=this.add.graphics();gph.lineStyle(2,0x9db79b);for(let j=0;j<3;j++)gph.lineBetween(510,334+j*29,598,334+j*29);gph.lineStyle(5,0x7fbd8b);const p=[[334,334],[392,334],[334,392],[334,392]][i%4];if(i===2){gph.lineBetween(513,334,548,392);gph.lineBetween(548,392,595,334)}else gph.lineBetween(510,p[0],598,p[1]);}
  const hint=tone?a[4]:blend?'声母、韵母连起来读':a[4]||'听拼音本身，跟着读';this.text(350,513,hint,25,'#61815d',{wordWrap:{width:600}});
  const listen=()=>speakLesson(g,i,null,()=>{if(!seen(g,i)){state.seen[g.id+':'+i]=true;awardFun();rewardMoment();if($('#gameStarCount'))$('#gameStarCount').textContent=state.stars;this.burst(349,409);this.setStatus('学会一张卡，获得一颗星星！');if($('#engineProgress'))$('#engineProgress').textContent=count(g)+' / '+g.items.length+' 已读'}});this.hearOverride=listen;
  this.btn(350,578,315,77,'🔊 听一听 · 跟读',listen,0x58a575,'#fff',28);this.btn(155,684,242,69,'‹ 上一张',()=>this.lesson(g,Math.max(0,i-1)),0x96aeb2,'#fff',26);this.btn(545,684,242,69,i===g.items.length-1?'去闯关 →':'下一张 ›',()=>i===g.items.length-1?this.go('quiz',{g}):this.lesson(g,i+1));this.setStatus(seen(g,i)?'这张已经学过，继续复习。':'点击听音，认识今天的新拼音。');if($('#engineProgress'))$('#engineProgress').textContent=count(g)+' / '+g.items.length+' 已读'
 },
 quizRound(){SceneMusic?.setTrack(null);if(this.round>=this.items.length)return this.finish('quiz:'+this.g.id,this.items.length,'完成听音挑战，真棒！');this.clear();this.hubBackground('pair');this.progress(this.round,this.items.length);this.heading('听音找拼音',this.g.title);this.miss=false;const n=this.items[this.round],a=this.g.items[n],g=this.g,ch=g.id==='blend'?a[3]:a[2];this.pinyinTarget=lessonAudioKey(g,n);this.image(350,280,'turtle',175,140);this.btn(350,407,285,80,'🔊 播放声音',()=>this.hear());const list=shuffled([n,...shuffled(g.items.map((_,j)=>j).filter(j=>j!==n)).slice(0,3)]);list.forEach((v,j)=>{const label=g.id==='blend'?g.items[v][2]:g.items[v][0];const b=this.tile(label,180+(j%2)*340,525+Math.floor(j/2)*107,282,94);b.on('pointerup',()=>{if(this.lock)return;if(v===n){this.lock=true;if(!this.miss)this.first++;awardFun();this.burst(b.x,b.y);this.hear();this.setStatus('答对啦！+1 星');this.wait(790,()=>{this.round++;this.quizRound()})}else{this.reject(b);b.disableInteractive();b.setAlpha(.45);this.hear()}})});this.setStatus('点击声音按钮，再选正确拼音。');this.hear()},
 gardenSelect(){this.clear();this.hubBackground('garden');this.heading('字母花园','选择一块花圃，认识拼音种子');const sets=[groups[0],groups[2],groups[1]];let y=180;
  sets.forEach((g)=>{this.rect(350,y,630,55,0xfff7db,0xc4a56c,16);this.icon(65,y,g.icon,38);this.text(110,y,g.title,27,'#38523b',{align:'left'}).setOrigin(0,.5);this.text(575,y,flowerCount(g.id)+'/'+g.items.length,25,'#38523b');y+=85;const packs=Math.ceil(g.items.length/6);for(let n=0;n<packs;n++){const start=n*6,end=Math.min(start+6,g.items.length),completed=g.items.slice(start,end).filter((_,i)=>state.reward.garden[g.id+':'+(start+i)]).length;const x=350+(n-(packs-1)/2)*157;this.rect(x,y,144,82,0xfff8e6,0xd8bf8c,15);this.text(x,y-15,'花圃 '+(n+1),24,'#61784c');this.text(x,y+15,completed+'/'+(end-start)+' 朵',20,'#807341');const z=this.add.zone(x,y,144,82).setInteractive({useHandCursor:true});z.on('pointerup',()=>this.go('garden',{g,pack:n}))}y+=100});this.setStatus('每次学习一小组，种出你的拼音花园。')},
 albumScene(tab='stickers',page=0){
  this.clear();this.hubBackground('forge');this.heading('奖励城堡','收集贴纸和奖杯，装饰你的收藏');
  const tabs=[['stickers','贴纸'],['trophies','奖杯'],['flowers','花园'],['words','宝物'],['progress','进度']];
  tabs.forEach(([key,label],i)=>this.btn(70+i*140,155,128,61,label,()=>this.albumScene(key,0),key===tab?0x5aa477:0x9b88bf,'#fff',25));
  if(tab==='stickers'){
   const have=unlockedStickers(),pins=state.reward.pins.filter(id=>have.some(s=>s[0]===id));this.rect(350,245,642,100,0xffeac0,0xd6b67d,20);
   for(let i=0;i<6;i++){const x=350+(i-2.5)*99;this.rect(x,245,85,75,0xfff8e6,0xdbca9d,13);const sticker=have.find(s=>s[0]===pins[i]);if(sticker){this.icon(x,245,sticker[1],61);const z=this.add.zone(x,245,85,75).setInteractive({useHandCursor:true});z.on('pointerup',()=>{state.reward.pins=pins.filter(v=>v!==sticker[0]);save();this.albumScene('stickers',page)})}else this.text(x,245,'✧',35,'#ceba91')}
   const list=STICKERS.slice(page*8,page*8+8);list.forEach((s,j)=>{const x=91+(j%4)*172,y=396+Math.floor(j/4)*151,ok=have.includes(s);this.rect(x,y,154,132,ok?0xfff4cc:0xe9eae1,ok?0xe4c98b:0xcbd3c5,17);this.icon(x,y-23,ok?s[1]:'🔒',64);this.text(x,y+33,s[2],22,'#62734e',{wordWrap:{width:145}});if(pins.includes(s[0]))this.text(x+51,y-47,'✓',24,'#408355');const z=this.add.zone(x,y,154,132).setInteractive({useHandCursor:true});z.on('pointerup',()=>{if(!ok)return this.setStatus(s[3]);if(pins.includes(s[0]))state.reward.pins=pins.filter(v=>v!==s[0]);else{if(pins.length>=6)return this.setStatus('封面已经贴满啦，先取下一张。');state.reward.pins=[...pins,s[0]]}save();this.albumScene('stickers',page);this.burst(x,y-23)})});
   this.albumPager(page,Math.ceil(STICKERS.length/8),p=>this.albumScene('stickers',p));this.setStatus('点击已获得贴纸来装饰封面；点击锁定贴纸查看条件。');if($('#engineProgress'))$('#engineProgress').textContent=have.length+' / '+STICKERS.length+' 贴纸';
  }else if(tab==='trophies'){
   TROPHIES.forEach((t,j)=>{const x=135+(j%3)*215,y=313+Math.floor(j/3)*225,ok=t[3]();this.rect(x,y,192,192,ok?0xffe9b4:0xecece3,ok?0xe4c176:0xc9d2c6,20);if(ok)this.image(x,y-28,'trophy',103,95);else this.icon(x,y-28,'🔒',72);this.text(x,y+51,t[1],23,'#62734e',{wordWrap:{width:180}});const z=this.add.zone(x,y,192,192).setInteractive({useHandCursor:true});z.on('pointerup',()=>this.setStatus((ok?'已获得：':'解锁条件：')+t[2]));if(ok&&!this.reduce)this.tweens.add({targets:this.add.star(x+54,y-64,4,3,10,0xffdc74,.85),alpha:.25,duration:1600,yoyo:true,repeat:-1})});
   this.setStatus('点击奖杯，查看如何获得它。');if($('#engineProgress'))$('#engineProgress').textContent=unlockedTrophies().length+' / '+TROPHIES.length+' 奖杯'
  }else if(tab==='words'){
   const entries=Object.values(state.treasures).filter(v=>v&&typeof v.text==='string'&&typeof v.py==='string');if(!entries.length){this.image(350,386,'castle',220,180);this.text(350,550,'宝箱是空的，去冒险吧！',28)}entries.slice(page*6,page*6+6).forEach((v,j)=>{const x=135+(j%3)*215,y=303+Math.floor(j/3)*190;this.rect(x,y,190,165,0xfff8e0,0xdcc58e,18);this.icon(x,y-42,v.icon,58);this.letter(x,y+15,v.py,Math.min(31,Math.round(170/Math.max(2,v.py.length*.6))));this.text(x,y+54,v.text,35);this.add.zone(x,y,190,165).setInteractive({useHandCursor:true}).on('pointerup',()=>advSpeak(v.text))});this.albumPager(page,Math.ceil(entries.length/6),p=>this.albumScene('words',p));this.setStatus('点任意宝物就能听读音。');if($('#engineProgress'))$('#engineProgress').textContent=entries.length+' 件宝物'
  }else if(tab==='flowers'){
   const entries=all.flatMap(g=>g.items.map((_,i)=>({g,i,ok:!!state.reward.garden[g.id+':'+i]}))).sort((a,b)=>Number(b.ok)-Number(a.ok));
   this.rect(350,230,638,72,0xffefca,0xd1a464,18);
   this.text(350,230,'我的拼音花园  '+flowerCount()+' / '+total+' 朵',30,'#65401f');
   entries.slice(page*8,page*8+8).forEach(({g,i,ok},j)=>{
    const x=91+j%4*172,y=356+Math.floor(j/4)*170;
    this.rect(x,y,154,155,ok?0xfff9e4:0xf0eee5,ok?0xd9b46f:0xc4beb0,18);
    if(ok)this.image(x,y-18,'flower'+i%6,82,94);else this.icon(x,y-18,'🔒',55);
    this.letter(x,y+49,guideLabel(g,i),30,ok?'#24593d':'#6e6659');
    this.add.zone(x,y,154,155).setInteractive({useHandCursor:true}).on('pointerup',()=>{if(ok){speakLesson(g,i);this.burst(x,y-22);this.setStatus('这朵花已经属于你啦！')}else this.setStatus('在学习关卡中种下这颗种子，就能点亮花朵。')});
   });this.albumPager(page,Math.ceil(entries.length/8),p=>this.albumScene('flowers',p));this.setStatus('每种出一种新拼音花，就永久收藏一朵；点亮的花可以点读。');
   if($('#engineProgress'))$('#engineProgress').textContent=flowerCount()+' / '+total+' 朵花';
  }else{
   this.rect(350,238,642,78,0xffedc3,0xd2aa65,17);
   this.icon(103,238,'⭐',44);this.text(182,238,state.stars+' 星星',30,'#69431f');this.text(470,238,'已认识 '+learned()+' / '+total,30,'#254c37');
   this.rect(350,499,646,416,0xfffbef,0xbda474,24);
   const palette=[0xe37a46,0xc28b37,0x477fc3,0x9063c4,0x298c74,0x487eaa];
   all.forEach((g,i)=>{const y=327+i*67,n=count(g),max=g.items.length;
    this.rect(350,y,608,57,i%2?0xf3efe1:0xfff8e7,0xe0d1af,12);this.icon(77,y,g.icon,33);
    this.text(104,y,g.title,24,'#493b28').setOrigin(0,.5);
    const b=this.add.graphics();b.fillStyle(0xdcd9cb);b.fillRoundedRect(340,y-12,215,24,12);b.fillStyle(palette[i]);if(n)b.fillRoundedRect(340,y-12,215*n/max,24,12);
    this.text(603,y,n+'/'+max,26,'#254c37');
   });this.setStatus('学习进度、星星和花朵都已保存在当前浏览器。');
   if($('#engineProgress'))$('#engineProgress').textContent=learned()+' / '+total+' 已认识';
  }
 },
 flowerBloomScene({label,py=label,ch,result,round,completed,totalRounds,nextLabel,next,onHear,audioKey}){
  SceneMusic?.setTrack('reward');this.clear();this.scenePlate(this.mode==='guidestep'?'garden-path':'garden');
  this.progress(completed,totalRounds);
  this.heading('开花啦！',result.fresh?'又收获一朵拼音花':'这朵花已经在你的收藏里');
  this.pinyinTarget=audioKey;this.hearOverride=onHear||(()=>speakPinyin(audioKey||syllableKey(py)));this.lock=true;
  // One centered learning strip, one planted flower, then a distinct reward and action.
  this.rect(350,181,590,78,0xfff6df,0xd2a671,18);
  this.letter(137,181,label,label.length>4?35:48,'#28583f');
  const divider=this.add.graphics();divider.lineStyle(2,0xd9bb87);divider.lineBetween(223,155,223,207);
  if(py!==label)this.letter(305,170,py,31,'#28583f');
  this.text(305,py!==label?198:181,ch,py!==label?29:37,'#624321');
  this.btn(530,181,185,60,'🔊 再听',()=>this.hear(),0x648eae,'#fff',26);
  this.add.ellipse(350,500,260,48,0x425d2b,.24);
  this.image(350,420,'pot',228,172);
  // Root the sprite in the soil; the root leaves cover the original seed, not the pot face.
  const flower=this.image(350,383,'flower'+round%6,194,148).setOrigin(.5,1);
  const sx=flower.scaleX,sy=flower.scaleY,started=this.time.now;
  let flowerTap=-Infinity,rabbitTap=-Infinity;
  flower.setInteractive({useHandCursor:true});
  const rabbitShadow=this.add.ellipse(133,484,74,17,0x425d2b,.22);
  const pet=this.add.sprite(133,435,'story-mascot','mascot-ready').setScale(107/384).setInteractive({useHandCursor:true});
  const petScale=107/384;
  const updateGarden=()=>{
   const elapsed=this.time.now-started,f=BloomMotion.flower(elapsed,flowerTap,this.reduce),r=BloomMotion.rabbit(elapsed,rabbitTap,this.reduce);
   flower.setScale(sx*f.sx,sy*f.sy).setAngle(f.angle);
   pet.setFrame('mascot-'+r.frame).setPosition(133,435-r.lift).setScale(petScale*r.sx,petScale*r.sy);
   rabbitShadow.setScale(1-r.lift/140,1).setAlpha(.22-r.lift/300);
  };
  updateGarden();if(!this.reduce)this.time.addEvent({delay:33,loop:true,callback:updateGarden});
  flower.on('pointerup',()=>{flowerTap=this.time.now-started;this.burst(350,300);this.hear()});
  pet.on('pointerup',()=>{rabbitTap=this.time.now-started;this.burst(133,407);this.hear()});
  this.flowerRewardCard(350,573,label,ch,result);
  this.btn(350,677,470,77,nextLabel,next,0x4e9c69,'#fff',32);
  this.burst(350,300);this.hear();
  this.setStatus('开花啦！'+label+' · '+ch+' · '+(result.stars?'获得 '+result.stars+' 颗星星':'复习成功')+'，'+(result.fresh?'新花已收藏':'花朵已收藏'));
 },
 flowerRewardCard(x,y,label,ch,result){
  this.rect(x,y,590,96,0xfff6d8,0xe1b04d,20);
  this.image(x-245,y,'star',61,61);
  this.text(x-200,y-19,(result.stars?'+ '+result.stars+' 颗星星':'复习成功')+'  ·  '+(result.fresh?'新花已收藏':'花朵已收藏'),27,'#69421b').setOrigin(0,.5);
  this.text(x-200,y+19,'花园已收集 '+result.count+' / '+total+' 朵',24,'#335b39').setOrigin(0,.5);
  if(!this.reduce){const star=this.image(x-245,y,'star',50,50).setDepth(19);this.tweens.add({targets:star,y:y-82,alpha:0,scale:.55,duration:750,ease:'Cubic.easeOut',onComplete:()=>star.destroy()})}
 },
 albumPager(page,pages,on){if(pages<=1)return;this.text(350,700,(page+1)+' / '+pages,24,'#806b90');if(page>0)this.btn(220,700,106,63,'‹',()=>on(page-1),0xa990c6,'#fff',34);if(page<pages-1)this.btn(480,700,106,63,'›',()=>on(page+1),0xa990c6,'#fff',34)},
 songSelect(){this.clear();this.hubBackground('forge');this.heading('儿歌剧场','跟着小兔唱、跟着节奏拍手');this.image(350,258,'song',265,224);SONGS.forEach((song,i)=>this.hubCard(350,449+i*125,590,102,{emoji:song.icon,title:song.title,desc:song.subtitle,onClick:()=>this.go('songplay',{song})}));this.setStatus('点击一首儿歌进入舞台。')},
 songPlay(song){SceneMusic?.setTrack(null);this.clear();this.hubBackground('forge');this.heading(song.title,'跟着歌词一起唱');const stage=this.add.ellipse(350,399,510,75,0xf9e4a6,.35);const mascot=this.image(350,354,'turtle',190,163);const palA=this.storyImage(157,362,'objects','object-bear',128,130),palB=this.storyImage(543,362,'objects','object-rabbit',128,130);this.rect(350,500,632,125,0xfff7e6,0xe0c4a5,22);let active=false,karaoke=false,claps=0;let audio=new Audio('songs/'+song.id+'.mp3');songAudio=audio;audio.preload='auto';let last=-1;
  const py=this.letter(350,468,'♪',53,'#704a96'),lyric=this.text(350,525,'准备好，跟着节奏来！',26,'#6a5283',{wordWrap:{width:630}}),timer=this.text(350,581,'0:00 / '+Math.floor(song.duration/60)+':'+String(song.duration%60).padStart(2,'0'),23,'#836a9b');
  const progress=this.add.graphics();const play=this.btn(215,639,255,70,'▶ 播放',()=>{if(audio.paused){audio.play().then(()=>{active=true;play.txt.setText('Ⅱ 暂停')}).catch(()=>this.setStatus('请再点一下播放按钮'))}else{audio.pause();active=false;play.txt.setText('▶ 继续')}},0x5aa477,'#fff',27);
  const change=this.btn(487,639,255,70,'切换纯伴奏',()=>{const t=audio.currentTime,was=!audio.paused;audio.pause();karaoke=!karaoke;audio.src='songs/'+song.id+(karaoke?'-karaoke':'')+'.mp3';audio.addEventListener('loadedmetadata',()=>{if(songAudio!==audio)return;audio.currentTime=Math.min(t,audio.duration-.05);if(was)audio.play().catch(()=>{})},{once:true});audio.load();change.txt.setText(karaoke?'切换演唱':'切换纯伴奏')},0xa58ac2,'#fff',24);
  const clap=this.btn(350,714,290,63,'👏 拍手 0',()=>{claps++;clap.txt.setText('👏 拍手 '+claps);this.burst(350,384);if(!this.reduce)this.tweens.add({targets:mascot,scaleX:mascot.scaleX*1.12,scaleY:mascot.scaleY*1.12,duration:160,yoyo:true})});
  audio.addEventListener('ended',()=>{if(songAudio!==audio)return;active=false;play.txt.setText('▶ 再唱一遍');if(!state.songsDone[song.id]){state.songsDone[song.id]=true;awardFun();rewardMoment()}this.setStatus('唱得真棒！');this.burst(350,385)});
  this.time.addEvent({delay:70,loop:true,callback:()=>{if(songAudio!==audio)return;const t=audio.currentTime||0;let line=-1;for(let i=0;i<song.times.length;i++)if(t>=song.times[i])line=i;if(line!==last){last=line;const l=song.lines[line];py.setText(l?.pinyin||'♪');lyric.setText(l?.lyric||'准备好，跟着节奏来！')}timer.setText(Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+' / '+Math.floor(song.duration/60)+':'+String(Math.floor(song.duration%60)).padStart(2,'0'));progress.clear();progress.fillStyle(0xeadff0);progress.fillRoundedRect(73,597,554,7,4);progress.fillStyle(0xb395ce);progress.fillRoundedRect(73,597,Math.min(554,554*t/song.duration),7,4);if(!this.reduce)mascot.y=354+(audio.paused?0:Math.sin(t/song.beat*Math.PI*2)*12);if(palA&&palB&&!this.reduce){palA.y=362+(audio.paused?0:Math.sin(t/song.beat*Math.PI*2+.7)*9);palB.y=362+(audio.paused?0:Math.sin(t/song.beat*Math.PI*2+1.6)*9)}}});this.setStatus('用播放键开始儿歌，点击拍手跟随节奏。');if($('#engineProgress'))$('#engineProgress').textContent='儿歌时间'
 },
 resultScene(rr,detail,replayMode,replayOpts){
  SceneMusic?.setTrack('reward');this.clear();this.hubBackground('garden');this.scenePlate('celebration');this.heading('冒险成功！',detail.length<35?detail:'完成这次冒险，你真棒！');const trophy=this.image(335,226,'trophy',180,170);this.image(556,254,'turtle',135,135);this.reactMascot('cheer');if(!this.reduce){trophy.setAlpha(.1);this.tweens.add({targets:trophy,alpha:1,y:213,duration:420,ease:'Back.easeOut'})}
  for(let i=0;i<3;i++){const x=220+i*130;if(i<rr.n){const star=this.image(x,390,'star',i===1?117:98,i===1?112:91);if(!this.reduce){star.setAlpha(.1);this.tweens.add({targets:star,alpha:1,y:380,duration:400,delay:i*135,ease:'Back.easeOut'})}}else this.add.star(x,390,5,23,51,0xd5dbd2,1).setStrokeStyle(3,0xb1bdb0)}
  this.rect(350,485,584,115,0xfff8e5,0xe3ba7b,22);this.text(350,455,rr.n===3?'闪亮三星！':rr.n===2?'进步很大！':'坚持完成，真棒！',37,'#9b6c2d');this.text(350,503,'完成 '+rr.total+' 个任务 · 最高 '+rr.best+' 星',25,'#658155');
  if(rr.recent.length){const items=rr.recent.slice(0,3);items.forEach((s,i)=>{const x=350+(i-(items.length-1)/2)*118;this.icon(x,565,s[1],65);this.text(x,609,s[2],20,'#806737')})}else if(rr.newTrophies?.length)this.text(350,566,'新奖杯：'+rr.newTrophies[0][1],26,'#a57234');
  this.btn(175,700,280,75,'再玩一次',()=>this.go(replayMode,replayOpts));this.btn(525,700,280,75,'收藏册 →',()=>this.go('album'),0xa18ac5,'#fff',28);if($('#engineProgress'))$('#engineProgress').textContent=rr.n+' 星 · 最高 '+rr.best;this.setStatus('恭喜你获得 '+rr.n+' 颗关卡星！奖励已保存。');this.burst(350,225)
 }
});
