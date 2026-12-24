'use strict';
const QUESTS=[
 {id:'garden',icon:'🌷',title:'字母花园',desc:'认识声母韵母，种出拼音花',badge:'🌻',label:'小小园丁',bg:'garden'},
 {id:'forge',icon:'🪄',title:'造字魔法屋',desc:'声母 + 韵母 = 汉字！',badge:'🔮',label:'魔法学徒',bg:'magic'},
 {id:'magic',icon:'💎',title:'拼音寻宝洞',desc:'听音、看字，拼出读音',badge:'💎',label:'拼音探险家',bg:'gem'},
 {id:'train',icon:'🚂',title:'词语小火车',desc:'把拼音车厢拼成词语',badge:'🚂',label:'小车长',bg:'train'}
];
let forge={initial:null,final:null},magicGame=null,trainGame=null;
const turtleMini=`<svg class="turtleMini" viewBox="0 0 128 112" aria-hidden="true"><ellipse cx="64" cy="99" rx="42" ry="8" fill="#729a6536"/><ellipse cx="29" cy="89" rx="15" ry="10" fill="#8cc37e" stroke="#467c61" stroke-width="3"/><ellipse cx="101" cy="89" rx="15" ry="10" fill="#8cc37e" stroke="#467c61" stroke-width="3"/><path d="M25 82c0-43 78-43 78 0 0 23-78 23-78 0" fill="#8fbb70" stroke="#467c61" stroke-width="3"/><path d="M34 77l30-15 31 15-31 16zM64 62v31" fill="none" stroke="#528761" stroke-width="3"/><ellipse cx="64" cy="42" rx="34" ry="31" fill="#b7df9b" stroke="#467c61" stroke-width="3"/><circle cx="53" cy="39" r="3.8" fill="#284d3d"/><circle cx="77" cy="39" r="3.8" fill="#284d3d"/><ellipse cx="45" cy="48" rx="6" ry="3" fill="#f4aa9a"/><ellipse cx="83" cy="48" rx="6" ry="3" fill="#f4aa9a"/><path d="M58 48q6 8 12 0" stroke="#467c61" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
function treasureKey(text){return Array.from(text).map(c=>c.codePointAt(0).toString(16)).join('-')}
function playFile(name,onDone=()=>{}){
 stopAudio();const a=new Audio('audio/'+name+'.mp3');playing=a;a.onended=()=>{if(playing===a)playing=null;onDone()};a.play().catch(e=>{if(playing===a){playing=null;if(e?.name!=='AbortError')toast('请再点一下声音按钮')}})
}
function advSpeak(text){playFile(treasureKey(text))}
function tutorial(id){playFile('guide-'+id)}
function confetti(target){
 if(!target)return;target.querySelector('.confetti')?.remove();
 const colors=['#ffbf56','#65ba89','#ba95e6','#ec7991','#6eb9df'];const el=document.createElement('div');el.className='confetti';el.setAttribute('aria-hidden','true');
 for(let i=0;i<14;i++){const span=document.createElement('i');span.style.cssText='--dx:'+Math.round(Math.cos(i*2*Math.PI/14)*(65+i*5))+'px;--dy:'+Math.round(Math.sin(i*2*Math.PI/14)*(44+i*4))+'px;--spin:'+(i*62)+'deg;--color:'+colors[i%5]+';--delay:'+(i%4)*.035+'s';el.append(span)}target.append(el);setTimeout(()=>el.remove(),1100)
}
function remember(text,py,icon){const k=text+'|'+py;if(!state.treasures[k]){state.treasures[k]={text,py,icon};state.stars++;save();return true}return false}
function badge(id){if(!state.badges[id]){state.badges[id]=true;save()}}
function gemMeter(n,total){return '<div class="gemMeter" aria-label="已收集 '+n+' / '+total+' 颗宝石">'+Array.from({length:total},(_,i)=>'<span class="'+(i<n?'gemFound':i===n?'gemCurrent':'')+'">'+(i<n?'💎':'◇')+'</span>').join('')+'</div>'}
function questCards(){
 return QUESTS.map(q=>`<button class="questCard ${q.bg}" data-quest="${q.id}"><div class="questIcon" aria-hidden="true">${q.icon}</div><div class="questText"><span class="questTag">${state.badges[q.id]?'🏅 已获徽章':'探险任务'}</span><h3>${q.title}</h3><p>${q.desc}</p>${q.id==='garden'?`<small class="cardRating">🌷 ${flowerCount()} / 47 朵</small>`:`<small class="cardRating">${questBest(q.id)?'⭐ 最高 '+questBest(q.id)+' 星':q.id==='forge'?'自由探索':'完成关卡赢取星级'}</small>`}</div><span class="questGo">玩一玩</span></button>`).join('')
}
function adventureHome(){return `<div class="sectionHead adventureHead"><div><span class="newBadge">小小探险家</span><h2>🗺️ 拼音冒险</h2></div><button class="treasureLink" data-quest="treasure">🎁 宝物册 ${Object.keys(state.treasures).length}</button></div><div class="questGrid">${questCards()}</div>`}
function bindAdventureHome(){document.querySelectorAll('[data-quest]').forEach(b=>b.onclick=()=>render(b.dataset.quest))}
function advHeader(title,tag=''){return '<div class="pageTop"><button class="back" id="mapBack">🗺️ 地图</button><h2>'+title+'</h2><span class="tag">'+tag+'</span></div>'}
function mapBack(){const b=$('#mapBack');if(b)b.onclick=()=>render('adventure')}
function adventureMap(){
 app.innerHTML=heading('🗺️ 拼音冒险岛','')+`<section class="mapBanner"><div class="mapCloud c1">☁</div><div class="mapCloud c2">☁</div><div class="mapCloud c3">☁</div><div class="mapTurtle">${turtleMini}</div><div><span class="flag">小龟探险队</span><h1>出发，寻找拼音宝物！</h1><p>四座小岛等你探索，完成任务就能收获贴纸和奖杯。</p><button class="treasureLink" data-quest="treasure">🎁 我的宝物册 · ${Object.keys(state.treasures).length} 件</button></div></section><div class="mapTrail">${questCards()}</div>${rewardHome()}<p class="notice">每座岛都可以直接进入。不用赶时间，答错也不会扣星星。</p>`;bindBack();bindAdventureHome();bindRewardHome()
}
function treasureGallery(){
 const entries=Object.values(state.treasures).filter(x=>x&&typeof x.text==='string'&&typeof x.py==='string'&&typeof x.icon==='string');const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));app.innerHTML=advHeader('🎁 拼音宝物册',entries.length+' 件')+`<section class="whitePanel treasureRoom"><div class="treasureMascot">🏆</div><h1>你的探险宝物</h1><div class="badgeRow">${QUESTS.map(q=>`<div class="badgeToken ${state.badges[q.id]?'earned':''}"><span>${state.badges[q.id]?q.badge:'🔒'}</span><b>${q.label}</b></div>`).join('')}</div><h2>收集的汉字和词语</h2>${entries.length?`<div class="treasureGrid">${entries.map((x,i)=>`<button class="treasureTile" data-treasure="${i}"><span>${esc(x.icon)}</span><b>${esc(x.py)}</b><strong>${esc(x.text)}</strong></button>`).join('')}</div>`:'<div class="emptyChest">🧰<p>宝箱还是空的，去造字或闯关吧！</p></div>'}<button class="rewardLink" id="openRewards">🎨 贴纸和奖杯</button><button class="primary" id="backAdventure">继续冒险</button></section>`;mapBack();bindRewardPanel();$('#backAdventure').onclick=()=>render('adventure');document.querySelectorAll('[data-treasure]').forEach(b=>b.onclick=()=>advSpeak(entries[Number(b.dataset.treasure)].text))
}
function forgeStart(){forge={initial:null,final:null};forgeDraw()}
function forgeDraw(){
 const ins=[...new Set(FORGE.map(a=>a[0]))],finals=forge.initial?FORGE.filter(a=>a[0]===forge.initial):[],r=finals.find(a=>a[1]===forge.final),candidates=r?[[r[3],r[4]],...(r[5]||[])]:[];
 app.innerHTML=advHeader('🪄 造字魔法屋','自由拼读')+`<section class="forgeStage whitePanel"><div class="adventureSpeech"><span class="miniTurtle">${turtleMini}</span><div><h2>把拼音变成汉字！</h2><p>先选声母，再选韵母，看看会变出什么。</p></div><button class="guideBtn" id="forgeGuide" aria-label="听玩法">🔊</button></div><div class="forgeScene" id="forgeScene"><div class="sparkBall sb1">✦</div><div class="sparkBall sb2">✧</div><div class="cauldron"><span>✦</span><div class="potFace">•ᴗ•</div></div><div class="forgeEquation"><span class="forgeBlock initBlock">${forge.initial||'?'}</span><span class="eqSign">+</span><span class="forgeBlock finalBlock">${forge.final||'?'}</span><span class="eqSign">=</span><span class="forgeBlock resultBlock">${r?r[2]:'?'}</span></div><div class="forgeReveal ${r?'revealOn':''}">${r?candidates.map((a,i)=>`<button class="wordReveal" data-candidate="${i}"><span class="revealIcon">${a[1]}</span><strong>${a[0]}</strong><span class="revealSub">🔊 听一听</span></button>`).join(''):'<span class="forgeHint">✨ 魔法锅等待你的拼音</span>'}</div>${r&&candidates.length>1?'<p class="sameSound">发现啦！同一个拼音，可以读出不同的汉字。</p>':''}</div><div class="forgePick"><div class="pickTitle"><span>① 选择声母</span><small>蓝色拼音积木</small></div><div class="forgeTiles">${ins.map(a=>`<button class="forgeTile initTile ${forge.initial===a?'picked':''}" data-initial="${a}">${a}</button>`).join('')}</div><div class="pickTitle" id="forgeFinalPicker"><span>② 选择带声调的韵母</span><small>${forge.initial?'这些韵母可以和 '+forge.initial+' 拼读':'先选择一个声母'}</small></div><div class="forgeTiles finalTiles">${finals.length?finals.map(a=>`<button class="forgeTile finalTile ${forge.final===a[1]?'picked':''}" data-final="${a[1]}">${a[1]}</button>`).join(''):'<div class="forgeWaiting">点一点上面的蓝色积木吧！</div>'}</div></div></section>`;
 mapBack();$('#forgeGuide').onclick=()=>tutorial('forge');
 document.querySelectorAll('[data-initial]').forEach(b=>b.onclick=()=>{forge.initial=b.dataset.initial;forge.final=null;stopAudio();forgeDraw();if(matchMedia('(max-width:720px)').matches)$('#forgeFinalPicker').scrollIntoView({block:'nearest',behavior:'smooth'})});
 document.querySelectorAll('[data-final]').forEach(b=>b.onclick=()=>{forge.final=b.dataset.final;forgeDraw();if(matchMedia('(max-width:720px)').matches)$('#forgeScene').scrollIntoView({block:'start',behavior:'smooth'});const row=FORGE.find(a=>a[0]===forge.initial&&a[1]===forge.final);if(row){const earned=remember(row[3],row[2],row[4]);if(Object.values(state.treasures).filter(v=>FORGE.some(a=>a[3]===v.text&&a[2]===v.py)).length>=5)badge('forge');advSpeak(row[3]);confetti($('#forgeScene'));if(earned){toast('变出 '+row[3]+'！收进宝物册 ⭐');rewardMoment()}}})
 document.querySelectorAll('[data-candidate]').forEach(b=>b.onclick=()=>{const x=candidates[Number(b.dataset.candidate)];if(remember(x[0],r[2],x[1]))toast('收集新宝物！⭐');advSpeak(x[0]);confetti($('#forgeScene'))});
}
function magicMenu(){
 app.innerHTML=advHeader('💎 拼音寻宝洞','')+`<section class="mistCave whitePanel"><div class="caveGem">💎</div><h1>帮小龟打开宝箱</h1><p>每拼对一个字，就得到一颗宝石。<br>收集 5 颗宝石，开启宝箱！</p><div class="magicModes"><button class="gameMode" id="magicListen"><span>👂</span><div><b>听音造字</b><small>听读音，拼出汉字</small></div><strong>探险</strong></button><button class="gameMode" id="magicWord"><span>🖼️</span><div><b>汉字拼音</b><small>看图片和汉字，反向拼读音</small></div><strong>探险</strong></button></div><button class="guideBtn long" id="guideMagic">🔊 听玩法</button></section>`;mapBack();$('#magicListen').onclick=()=>magicStart('listen');$('#magicWord').onclick=()=>magicStart('word');$('#guideMagic').onclick=()=>tutorial('magic')
}
function magicStart(mode){
 stopAudio();closePlayground();const easy=FORGE.filter(x=>x[1].length<=3&&x[0].length<=2&&x[3]!=='皮'&&x[3]!=='太');magicGame={mode,items:shuffled(easy).slice(0,5),n:0,stage:0,opts:[],locked:false,miss:false,first:0};magicRound(true)
}
function magicRound(fresh){
 const gs=magicGame;if(!gs)return;
 if(gs.n>=gs.items.length){badge('magic');state.gameWins++;save();return adventureWin('magic','宝箱打开啦！','你收集了 5 颗宝石，获得拼音探险家徽章！',()=>magicStart(gs.mode),recordRound('magic:'+gs.mode,gs.first,gs.items.length))}
 const r=gs.items[gs.n],key=gs.stage===0?0:1;
 if(fresh){const pool=[...new Set(FORGE.map(a=>a[key]))].filter(x=>x!==r[key]);gs.opts=shuffled([r[key],...shuffled(pool).slice(0,3)]);gs.locked=false}
 app.innerHTML=advHeader('💎 '+(gs.mode==='listen'?'听音造字':'汉字拼音'),(gs.n+1)+' / 5')+`<section class="questStage caveStage"><div class="questGemBar">${gemMeter(gs.n,5)}<div class="miniChest">🎁</div></div><div class="questPrompt"><span class="questPet">${turtleMini}</span><div><h2>${gs.stage===0?'先找声母':'再找韵母'}</h2><p>${gs.mode==='listen'?'听声音，拼对就会变出字！':'看看它是什么字，拼出它的读音。'}</p></div><button class="guideBtn" id="magicGuide">🔊</button></div><div class="magicTarget" id="magicTarget">${gs.mode==='word'?'<span class="targetEmoji">'+r[4]+'</span><strong>'+r[3]+'</strong>':'<span class="targetEmoji">🎧</span><strong class="mysteryWord">？</strong>'}<button class="listen" id="magicHear">🔊 听读音</button></div><div class="buildRow"><span class="buildSlot ${gs.stage===0?'slotActive':'filledInit'}">${gs.stage===0?'声母':r[0]}</span><b>+</b><span class="buildSlot ${gs.stage===1?'slotActive':'emptySlot'}">韵母</span><b>=</b><span class="buildSlot answerSlot" id="builtAnswer">?</span></div><div class="magicOptions">${gs.opts.map(x=>`<button class="magicTile ${gs.stage===0?'initTile':'finalTile'}" data-magic="${x}">${x}</button>`).join('')}</div><div class="questMessage" id="magicMessage" role="status">选对积木，宝石就在前面！</div></section>`;
 mapBack();$('#magicGuide').onclick=()=>tutorial('magic');$('#magicHear').onclick=()=>advSpeak(r[3]);if(fresh)advSpeak(r[3]);
 document.querySelectorAll('[data-magic]').forEach(b=>b.onclick=()=>{
  if(gs.locked)return;
  if(b.dataset.magic!==r[key]){gs.miss=true;b.classList.add('notThis');b.disabled=true;$('#magicMessage').textContent='再听听，小龟相信你！';advSpeak(r[3]);return}
  gs.locked=true;b.classList.add('thisOne');document.querySelectorAll('[data-magic]').forEach(x=>x.disabled=true);
  if(gs.stage===0){$('#magicMessage').textContent='太棒啦！声母找到了。';funTimer=setTimeout(()=>{if(magicGame===gs){gs.stage=1;magicRound(true)}},550)}
  else{
   if(!gs.miss)gs.first++;gs.miss=false;const freshTreasure=remember(r[3],r[2],r[4]);if(!freshTreasure)awardFun();$('#magicTarget').innerHTML='<span class="targetEmoji revealed">'+r[4]+'</span><strong>'+r[3]+'</strong><button class="listen" id="magicHear">🔊 '+r[2]+'</button>';$('#magicHear').onclick=()=>advSpeak(r[3]);$('.buildRow').innerHTML='<span class="buildSlot filledInit">'+r[0]+'</span><b>+</b><span class="buildSlot filledFinal">'+r[1]+'</span><b>=</b><span class="buildSlot solvedSlot">'+r[2]+'</span>';$('#magicMessage').textContent='拼对啦！'+r[2]+' → '+r[3]+' 💎';$('.gemMeter').outerHTML=gemMeter(gs.n+1,5);confetti($('#magicTarget'));advSpeak(r[3]);funTimer=setTimeout(()=>{if(magicGame===gs){gs.n++;gs.stage=0;magicRound(true)}},1900)
  }
 })
}
function trainStart(){stopAudio();closePlayground();trainGame={items:shuffled(WORDS).slice(0,5),n:0,placed:[],locked:false,miss:false,first:0};trainRound()}
function trainRound(){
 const tr=trainGame;if(!tr)return;if(tr.n>=tr.items.length){badge('train');state.gameWins++;save();return adventureWin('train','小火车到站啦！','五个词语都成功装进火车！你获得了小车长徽章！',trainStart,recordRound('train',tr.first,tr.items.length))}
 const w=tr.items[tr.n],syllables=w[1],pool=[...new Set(WORDS.flatMap(a=>a[1]))].filter(x=>!syllables.includes(x));const opts=shuffled([...syllables,...shuffled(pool).slice(0,2)]);tr.placed=[];tr.locked=false;
 app.innerHTML=advHeader('🚂 词语小火车',(tr.n+1)+' / 5')+`<section class="questStage railway"><div class="questGemBar">${gemMeter(tr.n,5)}<span class="miniChest">🏅</span></div><div class="questPrompt"><span class="questPet">${turtleMini}</span><div><h2>给车厢装上拼音</h2><p>从左到右点拼音，把词语拼完整。</p></div><button class="guideBtn" id="trainGuide">🔊</button></div><div class="wordStation"><span class="stationPicture">${w[2]}</span><strong>${w[0]}</strong><button class="listen" id="trainHear">🔊 听词语</button></div><div class="railScene"><div class="railCloud one">☁️</div><div class="railCloud two">☁️</div><div class="trainSet" id="trainSet"><span class="engine" aria-hidden="true">🚂<i>💨</i></span>${syllables.map((s,i)=>`<div class="wagon ${i===0?'wagonActive':''}" id="wagon-${i}"><span class="wagonWord">${w[0][i]}</span><strong>?</strong><span class="wheel w1"></span><span class="wheel w2"></span></div>`).join('')}</div><div class="track"></div></div><div class="trainTiles">${opts.map((s,i)=>`<button class="trainTile" data-train="${i}">${s}</button>`).join('')}</div><div class="questMessage" id="trainMessage">先给第一节车厢装上拼音！</div></section>`;
 mapBack();$('#trainGuide').onclick=()=>tutorial('train');$('#trainHear').onclick=()=>advSpeak(w[0]);advSpeak(w[0]);
 document.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>{
  if(tr.locked)return;const s=opts[Number(b.dataset.train)],k=tr.placed.length;if(s!==syllables[k]){tr.miss=true;b.classList.add('notThis');$('#trainMessage').textContent='这节车厢还没有找到，再听一遍。';advSpeak(w[0]);funTimer=setTimeout(()=>b.classList.remove('notThis'),340);return}
  tr.placed.push(s);b.disabled=true;b.classList.add('loadedTile');const wagon=$('#wagon-'+k);wagon.classList.remove('wagonActive');wagon.classList.add('wagonLoaded');wagon.querySelector('strong').textContent=s;
  if(tr.placed.length<syllables.length){advSpeak(w[0][k]);$('#wagon-'+(k+1)).classList.add('wagonActive');$('#trainMessage').textContent='第一节装好啦！再找下一节。';return}
  tr.locked=true;if(!tr.miss)tr.first++;tr.miss=false;if(!remember(w[0],w[1].join(' '),w[2]))awardFun();$('#trainMessage').textContent='全部拼对！'+w[1].join(' ')+' · '+w[0]+' 🎉';$('.gemMeter').outerHTML=gemMeter(tr.n+1,5);confetti($('.wordStation'));$('#trainSet').classList.add('departing');advSpeak(w[0]);funTimer=setTimeout(()=>{if(trainGame===tr){tr.n++;trainRound()}},1950)
 })
}
function adventureWin(id,title,detail,replay,rr){stopAudio();closePlayground();
 app.innerHTML=advHeader('🏆 冒险成功','')+`<section class="whitePanel questFinish" id="questFinish"><div class="chestLight"><div class="chestLid">🎁</div><div class="victoryBadge">${QUESTS.find(q=>q.id===id).badge}</div></div><h1>${title}</h1><p>${detail}</p>${rewardPanel(rr)}<div class="finishActions"><button class="primary" id="replayQuest">再玩一次</button><button class="secondary" id="nextQuest">返回冒险岛</button></div><button class="treasureLink" id="viewTreasure">🎁 查看宝物册</button></section>`;
 mapBack();bindRewardPanel();confetti($('#questFinish'));playFile('guide-win');$('#replayQuest').onclick=replay;$('#nextQuest').onclick=()=>render('adventure');$('#viewTreasure').onclick=()=>render('treasure')
}
