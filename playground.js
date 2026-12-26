'use strict';
let clapAudioContext=null;
function tapClap(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;clapAudioContext=clapAudioContext||new C();const c=clapAudioContext;if(c.state==='suspended')c.resume();const n=c.createBuffer(1,Math.floor(c.sampleRate*.11),c.sampleRate),a=n.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-5*i/a.length)*.09;const src=c.createBufferSource();src.buffer=n;src.connect(c.destination);src.start()}catch{}}
let funTimer=null,songAudio=null,songFrame=null,bubbleSession=null,pairSession=null;
function closePlayground(){
 if(typeof closePhaser==='function')closePhaser();
 clearTimeout(funTimer);funTimer=null;
 if(songAudio){songAudio.pause();songAudio=null}
 if(songFrame){cancelAnimationFrame(songFrame);songFrame=null}
}
function gameMarkups(){return `<div class="sectionHead gameHead" id="gameIsland"><div><span class="newBadge">全新玩法</span><h2>🎪 拼音游戏岛</h2></div><p>边玩边学 · 不限时</p></div><div class="gameCards"><button class="gameCard songCard" data-play="songs"><span class="gameArt" aria-hidden="true"><span class="orbitNote">♫</span>🎤<span class="orbitNote two">♪</span></span><span class="gameTitle">儿歌小舞台</span><span class="gameDesc">跟着节奏唱拼音</span><span class="gameCta">开始歌唱</span></button><button class="gameCard bubbleCard" data-play="bubble"><span class="gameArt bubblesArt" aria-hidden="true"><i>a</i><i>o</i><i>e</i></span><span class="gameTitle">拼音抓泡泡</span><span class="gameDesc">听声音，戳对泡泡</span><span class="gameCta">开始游戏</span></button><button class="gameCard pairCard" data-play="pair"><span class="gameArt pairArt" aria-hidden="true"><i>māo</i><i>🐱</i></span><span class="gameTitle">拼音找朋友</span><span class="gameDesc">把拼音和图画配对</span><span class="gameCta">开始游戏</span></button></div>`}
function bindPlayground(){document.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>render(b.dataset.play));$('#goPlay').onclick=()=>render('adventure')}
function funHeader(title,tag=''){return heading(title,tag)}
function funResult(title,detail,replay,rr){
 closePlayground();stopAudio();app.innerHTML=funHeader('🎉 '+title,'')+`<section class="whitePanel quizpanel funResult"><h1>太棒啦！</h1><p>${detail}</p>${rewardPanel(rr)}<button class="primary" id="againFun">再玩一轮</button><div class="controls"><button id="funHome">回游戏岛</button></div></section>`;bindBack();bindRewardPanel();confetti($('.funResult'));$('#againFun').onclick=replay;$('#funHome').onclick=()=>render('adventure')
}
function awardFun(n=1){state.stars+=n;save()}
function songMenu(){
 app.innerHTML=funHeader('🎤 儿歌小舞台','')+`<section class="whitePanel songIntro"><div class="songIntroMascot">🐢🎵</div><div><h1>今天唱哪一首？</h1><p>跟着小兔的节奏，一起唱、一起拍手！</p></div></section><div class="songList">${SONGS.map(s=>`<button class="songSelect" data-song="${s.id}"><span class="songIcon">${s.icon}</span><span><strong>${s.title}</strong><small>${s.subtitle}</small></span><span class="songPlay">▶</span></button>`).join('')}</div><p class="notice">跟着原创旋律唱一唱，可以切换纯伴奏。唱歌的音高随旋律变化，标准发音请听点读示范。</p>`;
 bindBack();document.querySelectorAll('[data-song]').forEach(b=>b.onclick=()=>render('song',SONGS.find(s=>s.id===b.dataset.song)))
}
function songStage(s){
 app.innerHTML=funHeader('🎤 '+s.title,'')+`<section class="songStage"><div class="stageSky"><span class="stageNote n1">♪</span><span class="stageNote n2">♫</span><span class="stageNote n3">♪</span><span id="songPicture" class="songPicture">${s.icon}</span><div class="stageSpot"></div></div><div class="stageLyrics"><span id="songPinyin" class="songPinyin">${s.lines[0].pinyin}</span><h2 id="songLyric">准备好，跟着节奏来！</h2><div class="beatDots" aria-hidden="true">${[0,1,2,3].map((_,i)=>'<span id="beat-'+i+'">♪</span>').join('')}</div></div><div class="songTransport"><button class="listen" id="songToggle">▶ 播放儿歌</button><button class="secondary" id="songMode" aria-pressed="false">🎶 切换纯伴奏</button></div><div class="songProgress"><input type="range" min="0" max="${s.duration}" step=".01" value="0" id="songScrub" aria-label="儿歌播放进度"><span id="songTime">0:00</span></div><button class="clapButton" id="clap">👏 跟着节奏拍手 <b id="claps">0</b></button><div class="songLines">${s.lines.map((l,i)=>`<button class="lyricLine" data-line="${i}"><span>${l.icon}</span><b>${l.lyric}</b></button>`).join('')}</div><button class="back songBack" id="songBack">选择其他儿歌</button></section>`;
 bindBack();$('#songBack').onclick=()=>render('songs');
 let karaoke=false,claps=0,completed=false,scrubbing=false,lastLine=-2;
 const audio=new Audio('songs/'+s.id+'.mp3');songAudio=audio;audio.preload='auto';
 const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function tick(){
  if(songAudio!==audio)return;
  let t=audio.currentTime||0;let line=-1;for(let i=0;i<s.times.length;i++)if(t>=s.times[i])line=i;
  if(t>=s.duration-1.5)line=s.lines.length;
  if(line!==lastLine){
   lastLine=line;const l=s.lines[line];
   $('#songPinyin').textContent=l?l.pinyin:line<0?s.lines[0].pinyin:'⭐';
   $('#songLyric').textContent=l?l.lyric:line<0?'准备好，跟着节奏来！':'唱得真棒！';
   $('#songPicture').textContent=l?l.icon:s.icon;
   document.querySelectorAll('.lyricLine').forEach((el,i)=>{el.classList.toggle('activeLine',i===line);if(i===line)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current')})
  }
  const beat=Math.floor(t/s.beat)%4;document.querySelectorAll('.beatDots span').forEach((el,i)=>el.classList.toggle('onBeat',!audio.paused&&beat===i));
  if(!scrubbing)$('#songScrub').value=Math.min(s.duration,t);
  $('#songTime').textContent=format(t)+' / '+format(s.duration);
  $('.songStage').classList.toggle('isSinging',!audio.paused);
  songFrame=requestAnimationFrame(tick);
 }
 function play(){
  if(audio.ended)audio.currentTime=0;
  audio.play().then(()=>{if(songAudio===audio&&$('#songToggle'))$('#songToggle').textContent='Ⅱ 暂停儿歌'}).catch(()=>{if(songAudio===audio)toast('声音暂时无法播放，请再点一次')})
 }
 $('#songToggle').onclick=()=>audio.paused?play():(audio.pause(),$('#songToggle').textContent='▶ 继续播放');
 $('#songMode').onclick=()=>{
  const t=audio.currentTime,was=!audio.paused;karaoke=!karaoke;
  audio.pause();audio.src='songs/'+s.id+(karaoke?'-karaoke':'')+'.mp3';audio.load();
  audio.addEventListener('loadedmetadata',()=>{if(songAudio!==audio)return;audio.currentTime=Math.min(t,Math.max(0,audio.duration-.1));if(was)play()},{once:true});
  $('#songMode').textContent=karaoke?'🎤 切换演唱':'🎶 切换纯伴奏';$('#songMode').setAttribute('aria-pressed',String(karaoke))
 };
 $('#songScrub').addEventListener('input',e=>{scrubbing=true;audio.currentTime=Number(e.target.value)});$('#songScrub').addEventListener('change',()=>{scrubbing=false});
 document.querySelectorAll('[data-line]').forEach(b=>b.onclick=()=>{audio.currentTime=s.times[Number(b.dataset.line)];play()});
 $('#clap').onclick=()=>{tapClap();claps++;$('#claps').textContent=claps;$('#clap').classList.remove('clapped');void $('#clap').offsetWidth;$('#clap').classList.add('clapped')};
 audio.addEventListener('ended',()=>{if(songAudio!==audio)return;$('#songToggle').textContent='▶ 再唱一遍';if(!completed&&!state.songsDone[s.id]){state.songsDone[s.id]=true;completed=true;awardFun();toast('唱完一首歌，获得星星 ⭐');rewardMoment()}else toast('唱得真棒！')});
 tick()
}
const bubbleGroups=[{g:()=>groups[0],desc:'适合刚开始学拼音的小朋友'},{g:()=>groups[1],desc:'听拼音，找到声母'},{g:()=>groups[3],desc:'认识完整音节'}];
function bubbleMenu(){
 app.innerHTML=funHeader('🫧 拼音抓泡泡','')+`<section class="whitePanel gameIntro"><div class="giantBubble" aria-hidden="true">a</div><h1>泡泡里藏着拼音！</h1><p>听到声音后，戳中正确的泡泡。<br>不用着急，答错也可以再试。</p></section><div class="bubbleModes">${bubbleGroups.map((q,i)=>{const g=q.g();return `<button class="gameMode" data-mode="${i}" style="--c:${g.color}"><span>${g.icon}</span><div><b>${g.title}</b><small>${q.desc}</small></div><strong>玩一玩</strong></button>`}).join('')}</div>`;bindBack();document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>bubbleStart(bubbleGroups[Number(b.dataset.mode)].g()))
}
function bubbleStart(g){
 stopAudio();closePlayground();bubbleSession={g,targets:shuffled(g.items.map((_,i)=>i)).slice(0,6),index:0,wrong:0,miss:false,first:0};bubbleQuestion()
}
function bubbleQuestion(){
 const bs=bubbleSession;if(!bs)return;
 if(bs.index>=bs.targets.length){state.gameWins++;save();return funResult('抓泡泡成功','你找到 '+bs.targets.length+' 个拼音泡泡，收集 '+bs.targets.length+' 颗星星！',()=>bubbleStart(bs.g),recordRound('bubble:'+bs.g.id,bs.first,bs.targets.length))}
 const g=bs.g,correct=bs.targets[bs.index],a=g.items[correct],ch=a[2];let done=false;
 const opts=shuffled([correct,...shuffled(g.items.map((_,i)=>i).filter(i=>i!==correct)).slice(0,5)]);
 app.innerHTML=funHeader('🫧 抓泡泡 · '+g.title,(bs.index+1)+' / '+bs.targets.length)+`<section class="bubbleGame"><div class="gameMeter">${bs.targets.map((_,i)=>'<span class="'+(i<bs.index?'caught':i===bs.index?'current':'')+'">'+(i<bs.index?'⭐':'○')+'</span>').join('')}</div><div class="bubblePrompt"><div class="duck" aria-hidden="true">🐢</div><div><h2>听一听，戳泡泡！</h2><p>${g.id==='initial'?'找出听到的声母':g.id==='vowel'?'找出你听到的韵母':'找出你听到的整体音节'}</p></div><button id="bubbleListen" class="listen">🔊 听声音</button></div><div class="bubbleField"><div class="waterDecor">🐟<span>🪸</span></div>${opts.map((n,i)=>`<button class="letterBubble color${i%6}" data-bubble="${n}" style="--delay:${i*-0.47}s" aria-label="${g.items[n][0]}">${g.items[n][0]}</button>`).join('')}</div><div class="bubbleFeedback" id="bubbleFeedback" role="status" aria-live="polite">小兔等着你呢！</div></section>`;
 bindBack();const listen=$('#bubbleListen');listen.onclick=()=>speakLesson(g,correct,listen);speakLesson(g,correct,listen);
 document.querySelectorAll('[data-bubble]').forEach(b=>b.onclick=()=>{
  if(done)return;
  if(Number(b.dataset.bubble)===correct){
   done=true;if(!bs.miss)bs.first++;bs.miss=false;b.classList.add('popped');b.textContent='⭐';awardFun();$('#bubbleFeedback').textContent='答对啦！'+a[1]+' · '+ch+' ⭐';speakLesson(g,correct,listen);document.querySelectorAll('[data-bubble]').forEach(e=>e.disabled=true);
   funTimer=setTimeout(()=>{if(bubbleSession===bs){bs.index++;bubbleQuestion()}},1450);
  }else{
   bs.wrong++;bs.miss=true;b.classList.add('missed');b.disabled=true;$('#bubbleFeedback').textContent='再听一遍，找一找！';speakLesson(g,correct,listen)
  }
 })
}
function pairStart(){
 stopAudio();closePlayground();
 const selected=shuffled(blends.map((_,i)=>i).filter(i=>i!==2)).slice(0,4);
 const left=shuffled(selected);let right=shuffled(selected);for(let j=0;j<12&&right.some((x,i)=>x===left[i]);j++)right=shuffled(selected);if(right.some((x,i)=>x===left[i]))right=left.slice(1).concat(left[0]);
 pairSession={selected,left,right,matched:new Set(),first:null,busy:false,missed:new Set(),firstTry:0};
 pairDraw()
}
function pairDraw(){
 const ps=pairSession;
 app.innerHTML=funHeader('🧩 拼音找朋友',''+ps.matched.size+' / 4 组')+`<section class="pairGame whitePanel"><div class="pairPrompt"><div class="pairFriends" aria-hidden="true">🐱🤝🐶</div><h2>找到它的好朋友</h2><p>点一个拼音，再点一张图片。<br>也可以先点图片听读音。</p></div><div class="pairBoard"><div><h3>拼音</h3>${ps.left.map(i=>`<button class="pairTile wordTile" data-side="left" data-pair="${i}">${blends[i][2]}</button>`).join('')}</div><div><h3>图片</h3>${ps.right.map(i=>`<button class="pairTile picTile" data-side="right" data-pair="${i}"><span aria-hidden="true">${blends[i][4]}</span><small>${blends[i][3]}</small></button>`).join('')}</div></div><div class="pairFeedback" id="pairFeedback" role="status" aria-live="polite">把拼音和图片连在一起吧！</div></section>`;
 bindBack();document.querySelectorAll('[data-pair]').forEach(b=>b.onclick=()=>pairClick(b));
}
function pairClick(b){
 const ps=pairSession;if(!ps||ps.busy)return;
 const i=Number(b.dataset.pair),side=b.dataset.side;
 if(ps.matched.has(i))return;
 if(side==='right')speakPinyin(syllableKey(blends[i][2]));
 if(!ps.first||ps.first.side===side){
  document.querySelectorAll('.pairTile.selected').forEach(el=>el.classList.remove('selected'));
  ps.first={i,side,b};b.classList.add('selected');return
 }
 const first=ps.first;ps.first=null;b.classList.add('selected');ps.busy=true;
 if(first.i===i){
  ps.matched.add(i);if(!ps.missed.has(i))ps.firstTry++;awardFun();speakPinyin(syllableKey(blends[i][2]));
  for(const el of [first.b,b]){el.classList.remove('selected');el.classList.add('matched');el.disabled=true;el.insertAdjacentHTML('beforeend','<span class="matchStar">⭐</span>')}
  $('#pairFeedback').textContent='配对成功！'+blends[i][2]+' · '+blends[i][3]+' ⭐';$('.pageTop .tag').textContent=ps.matched.size+' / 4 组';
  if(ps.matched.size===4){state.gameWins++;save();funTimer=setTimeout(()=>{if(pairSession===ps)funResult('配对成功','四对好朋友都找到了！你获得 4 颗星星。',pairStart,recordRound('pair',ps.firstTry,4))},1300)}
  else ps.busy=false;
 }else{
  ps.missed.add(first.i);ps.missed.add(i);first.b.classList.add('notMatch');b.classList.add('notMatch');$('#pairFeedback').textContent='它们还不是一对，再找找吧！';
  funTimer=setTimeout(()=>{if(pairSession!==ps)return;for(const el of [first.b,b])el.classList.remove('selected','notMatch');ps.busy=false},650)
 }
}
