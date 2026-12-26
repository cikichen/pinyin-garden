'use strict';
const $=s=>document.querySelector(s);
const app=$('#app');
const toneGroup={id:'tones',title:'四个声调',icon:'🎵',color:'#c16f25',desc:'一声平，二声扬，三声拐弯，四声降',items:toneItems};
const blendGroup={id:'blend',title:'拼读练习',icon:'🧩',color:'#397eac',desc:'声母和韵母牵手，拼出汉字',items:blends};
const all=[groups[0],toneGroup,groups[1],groups[2],groups[3],blendGroup];
const KEY='pinyin-garden-progress-v1';
let state={seen:{},followRead:{},stars:0,quizWins:0,gameWins:0,songsDone:{},badges:{},treasures:{},reward:initRewards(null),guide:{step:0,item:0}};
try{const v=JSON.parse(localStorage.getItem(KEY)||'{}'); if(v.seen&&typeof v.seen==='object')state.seen=v.seen;if(v.followRead&&typeof v.followRead==='object')state.followRead=v.followRead;state.stars=Math.max(0,Number(v.stars)||0);state.quizWins=Math.max(0,Number(v.quizWins)||0);state.gameWins=Math.max(0,Number(v.gameWins)||0);if(v.songsDone&&typeof v.songsDone==='object')state.songsDone=v.songsDone;if(v.badges&&typeof v.badges==='object')state.badges=v.badges;if(v.treasures&&typeof v.treasures==='object')state.treasures=v.treasures;state.reward=initRewards(v.reward);if(v.guide&&Number.isInteger(v.guide.step)&&v.guide.step>=0&&Number.isInteger(v.guide.item)&&v.guide.item>=0)state.guide={step:v.guide.step,item:v.guide.item};}catch{}
let playing=null,tts=null,toastTimer,route={kind:'home'};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{};$('#starCount').textContent=state.stars};
save();
function toast(s){const el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800)}
function stopAudio(){if(playing){playing.pause();playing.releasePinyin?.();playing=null}if('speechSynthesis' in window)window.speechSynthesis.cancel();tts=null;document.querySelectorAll('.playing').forEach(e=>e.classList.remove('playing'))}
function speak(ch,button=null,onPlayed=()=>{}){
 stopAudio();SceneMusic?.beforeVoice();const audio=new Audio('audio/'+ch.codePointAt(0).toString(16)+'.mp3');playing=audio;
 const finish=()=>{if(playing===audio)playing=null;if(button)button.classList.remove('playing')};
 const fallback=()=>{if(playing!==audio)return;playing=null;if('speechSynthesis' in window){const utter=new SpeechSynthesisUtterance(ch);utter.lang='zh-CN';utter.rate=.75;const voice=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith('zh-cn'));if(voice)utter.voice=voice;utter.onstart=onPlayed;utter.onend=finish;utter.onerror=()=>{finish();toast('声音暂时不可用，请检查设备音量')};tts=utter;speechSynthesis.speak(utter)}else{finish();toast('声音暂时不可用')}}; 
 if(button)button.classList.add('playing');audio.onended=finish;audio.play().then(onPlayed).catch(fallback);
}
function seen(g,i){return !!state.seen[g.id+':'+i]}
function mark(g,i){let key=g.id+':'+i;if(!state.seen[key]){state.seen[key]=true;state.stars++;save();const tile=$('#tile-'+i);if(tile&&!tile.querySelector('.check'))tile.insertAdjacentHTML('beforeend','<span class="check" aria-label="已点读">✓</span>');const p=$('#learnCount');if(p)p.textContent=count(g)+'/'+g.items.length;toast('真棒！获得 1 颗星星 ⭐');rewardMoment()}}
const count=g=>g.items.reduce((n,_,i)=>n+Number(seen(g,i)),0);
const total=all.reduce((n,g)=>n+g.items.length,0);
const learned=()=>all.reduce((n,g)=>n+count(g),0);
const progress=g=>'<div class="mini" role="progressbar" aria-label="'+g.title+'进度" aria-valuemin="0" aria-valuemax="'+g.items.length+'" aria-valuenow="'+count(g)+'"><span style="width:'+(100*count(g)/g.items.length)+'%"></span></div>';
function render(kind='home',g=null,i=0){
 route={kind,g,i};
 const map={home:'guide',adventure:'hub',learn:'learn',chooser:'quizselect',progress:'progress',songs:'songselect',song:'songplay',bubble:'bubbleselect',pair:'pair',forge:'forge',magic:'magicselect',train:'train',treasure:'treasures',rewards:'album',garden:'gardenselect'};
 launchPhaser(map[kind]||'hub',kind==='learn'?{g,i}:kind==='song'?{song:g}:{});
 app.focus({preventScroll:true})
}
const mascot=`<svg class="mascot" viewBox="0 0 380 260" aria-hidden="true"><path d="M20 222c50-19 113-11 175-13 67-3 123-15 167 5" fill="none" stroke="#a9d9b6" stroke-width="8" stroke-linecap="round"/><g transform="rotate(-9 90 48)"><rect x="42" y="12" width="75" height="77" rx="18" fill="#fff6db" stroke="#f2ce7c" stroke-width="3"/><text x="80" y="65" text-anchor="middle" font-family="Arial" font-size="54" font-weight="900" fill="#d2713d">a</text></g><g transform="rotate(9 299 72)"><rect x="267" y="34" width="74" height="75" rx="17" fill="#f2e5ff" stroke="#ceafe8" stroke-width="3"/><text x="304" y="86" text-anchor="middle" font-family="Arial" font-size="50" font-weight="900" fill="#8b60b9">b</text></g><path d="M110 166c-28-1-40 14-42 33 15 7 35 2 50-7m144-26c29-1 41 14 43 33-15 7-35 2-50-7" fill="#8abc88" stroke="#427c66" stroke-width="4" stroke-linejoin="round"/><ellipse cx="190" cy="183" rx="95" ry="41" fill="#71a879" stroke="#427c66" stroke-width="4"/><path d="M94 179C99 80 281 80 286 179c-51 39-137 39-192 0" fill="#8cbd76" stroke="#427c66" stroke-width="5"/><path d="M111 162c32-34 58-42 79-42 30 0 57 18 77 42" stroke="#548a63" stroke-width="4" fill="none"/><path d="M190 120v82M111 162l79 40 77-40" stroke="#548a63" stroke-width="4" fill="none"/><ellipse cx="182" cy="86" rx="65" ry="56" fill="#b3df9a" stroke="#427c66" stroke-width="4"/><ellipse cx="160" cy="79" rx="5" ry="8" fill="#263e3d"/><ellipse cx="208" cy="79" rx="5" ry="8" fill="#263e3d"/><ellipse cx="145" cy="94" rx="9" ry="5" fill="#f7a996"/><ellipse cx="222" cy="94" rx="9" ry="5" fill="#f7a996"/><path d="M173 98q12 12 24 0" stroke="#285649" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M160 22l24-14 28 9-16 7-3 19-18-4-3-12z" fill="#ffe2a4" stroke="#dca74d" stroke-width="3"/><text x="291" y="145" font-size="33" fill="#1b785e">♪</text><text x="75" y="136" font-size="25" fill="#1b785e">♫</text></svg>`;
function card(g,clickMode=false){return '<button class="lesson" style="--c:'+g.color+'" data-group="'+g.id+'"><span class="ico">'+g.icon+'</span><span class="count">'+(clickMode?Math.min(5,g.items.length)+' 题':count(g)+'/'+g.items.length)+'</span><h3>'+g.title+'</h3><p>'+g.desc+'</p>'+(clickMode?'':progress(g))+'</button>'}
function enter(g){const next=g.items.findIndex((_,i)=>!seen(g,i));render('learn',g,Math.max(0,next))}
function home(){
 app.innerHTML=worldMarkup()+rewardHome()+'<div class="sectionHead" id="gameIsland"><h2>📖 拼音课堂</h2><p>已认识 '+learned()+' / '+total+' 张卡片</p></div><div class="cards">'+all.map(g=>card(g)).join('')+'</div>';
 bindWorld();bindRewardHome();document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>enter(all.find(g=>g.id===b.dataset.group)));
}
function heading(title,tag){return '<div class="pageTop"><button class="back" id="back">⌂ 首页</button><h2>'+title+'</h2><span class="tag">'+tag+'</span></div>'}
function bindBack(){const b=$('#back');if(b)b.onclick=()=>render()}
function learn(g,i){
 const a=g.items[i],tone=g.id==='tones',blend=g.id==='blend';
 const label=tone?a[0]:blend?a[2]:a[0],py=tone?a[0]:blend?a[2]:a[1],ch=tone?a[2]:blend?a[3]:a[2],emoji=tone?a[3]:blend?a[4]:a[3];
 const hint=tone?a[4]:blend?'轻读声母，重读韵母，快速连起来':a[4]||(g.id==='initial'?'听声母，发音轻短':g.id==='whole'?'不用拆分，直接认读':'听拼音本身，练习韵母');
 const extra=tone?'<svg class="toneGraph" viewBox="0 0 100 55" aria-hidden="true"><path d="M5 10H95M5 27H95M5 45H95" stroke="#e4e7da" stroke-width="1.5"/><path d="'+a[5]+'" fill="none" stroke="'+g.color+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>':blend?'<div class="blendline"><span class="piece">'+a[0]+'</span><span class="sign">+</span><span class="piece v">'+a[1]+'</span><span class="sign">=</span><span class="piece result" id="blendResult">'+a[2]+'</span></div>':'';
 const mainLabel=blend?'': '<div class="letter" aria-label="'+label+'">'+label+'</div>';
 app.innerHTML=heading(g.icon+' '+g.title,'<span id="learnCount">'+count(g)+'/'+g.items.length+'</span> 已读')+'<div class="learnLayout" style="--c:'+g.color+'"><section class="whitePanel focusCard"><span class="pill">'+(tone?a[1]:blend?'拼起来':g.title+' · '+(i+1))+'</span>'+mainLabel+extra+'<div class="example"><span class="emoji" aria-hidden="true">'+emoji+'</span><div><span class="py">'+py+'</span><span class="han">'+ch+'</span></div></div><p class="hint">'+hint+'</p><button class="listen" id="listen">🔊 听'+(blend?'拼读':tone?'声调':'拼音')+' · 跟我读</button><div class="controls"><button id="previous" '+(i===0?'disabled':'')+'>上一张</button><button id="next">'+(i===g.items.length-1?'去闯关':'下一张')+'</button></div></section><section class="whitePanel picker"><h3>点一点，选你想学的</h3><div class="tileGrid">'+g.items.map((x,n)=>'<button id="tile-'+n+'" class="tile '+(n===i?'active':'')+'" data-idx="'+n+'" aria-pressed="'+(n===i)+'">'+(blend?x[2]:x[0])+(seen(g,n)?'<span class="check" aria-label="已点读">✓</span>':'')+'</button>').join('')+'</div><p class="notice">'+(g.id==='initial'?'声母要读得轻短。这里播放声母的教学读音，例字只用于辅助记忆。':g.id==='final'?'注意：ü 和 j、q、x、y 拼在一起时，上面两点要省去，如 yuè、yún。':tone?'听一听四种声音的高低变化，再自己大声读。':blend?'看清左右两部分，听完整音节，再自己连读。':'先听一遍，再读一遍。可以反复点读。')+'</p></section></div>';
 bindBack();$('#listen').onclick=()=>speakLesson(g,i,$('#listen'),()=>mark(g,i));
 document.querySelectorAll('[data-idx]').forEach(b=>b.onclick=()=>render('learn',g,Number(b.dataset.idx)));
 $('#previous').onclick=()=>render('learn',g,i-1);
 $('#next').onclick=()=>i===g.items.length-1?startQuiz(g):render('learn',g,i+1);
}
function shuffled(arr){let a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function chooser(){app.innerHTML=heading('🏆 听音闯关','每轮 4–5 题')+'<div class="quizChooser"><h1 style="font-size:30px">今天来挑战哪一关？</h1><p>听声音，在拼音卡片里找到答案。</p><div class="cards">'+all.map(g=>card(g,true)).join('')+'</div></div>';bindBack();document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>startQuiz(all.find(g=>g.id===b.dataset.group)))}
let session;
function startQuiz(g){stopAudio();session={g,questions:shuffled(g.items.map((_,i)=>i)).slice(0,5),position:0,solved:false,firstTry:0,attempts:0,options:[]};showQuestion(true)}
function quizLabel(g,i){const x=g.items[i];return g.id==='blend'?x[2]:x[0]}
function showQuestion(fresh){
 stopAudio();const s=session,g=s.g,i=s.questions[s.position],x=g.items[i],ch=g.id==='blend'?x[3]:x[2];
 if(fresh){s.options=shuffled([i,...shuffled(g.items.map((_,n)=>n).filter(n=>n!==i)).slice(0,3)]);s.solved=false;s.attempts=0}
 app.innerHTML=heading('🏆 '+g.title+'闯关','第 '+(s.position+1)+'/'+s.questions.length+' 题')+'<section class="whitePanel quizpanel"><div class="scorebar">'+s.questions.map((_,n)=>'<span class="'+(n<s.position?'win':n===s.position?'now':'')+'"></span>').join('')+'</div><div class="medals" aria-hidden="true" style="font-size:65px;margin:12px 0">👂</div><h2 class="quizTitle">听一听，选出正确的拼音</h2><p>'+(g.id==='initial'?'听声母本身':g.id==='final'||g.id==='vowel'?'听韵母本身':g.id==='tones'?'听这个字是第几声':'找出你听到的音节')+'</p><button class="listen" id="qListen">🔊 播放声音</button><div class="qOptions">'+s.options.map(n=>'<button class="choice" data-answer="'+n+'">'+quizLabel(g,n)+'</button>').join('')+'</div><div class="feedback" id="feedback" role="status" aria-live="polite">准备好，点一下播放声音吧！</div><button id="advance" class="primary" hidden>'+(s.position===s.questions.length-1?'查看成绩':'下一题')+'</button></section>';
 bindBack();let qListen=$('#qListen');qListen.onclick=()=>speakLesson(g,i,qListen);
 document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(s.solved)return;const n=Number(b.dataset.answer);s.attempts++;if(n===i){s.solved=true;if(s.attempts===1)s.firstTry++;b.classList.add('correct');state.stars++;save();$('#feedback').textContent='答对啦！送你一颗星星 ⭐';$('#advance').hidden=false;document.querySelectorAll('[data-answer]').forEach(x=>x.disabled=true);speakLesson(g,i,qListen)}else{b.classList.add('wrong');b.disabled=true;$('#feedback').textContent='差一点，再听一遍试试！';speakLesson(g,i,qListen)}});
 $('#advance').onclick=()=>{s.position++;if(s.position>=s.questions.length){state.quizWins++;save();result()}else showQuestion(true)};
 app.focus({preventScroll:true});
}
function result(){
 stopAudio();const s=session,rr=recordRound('quiz:'+s.g.id,s.firstTry,s.questions.length);app.innerHTML=heading('🎉 闯关成功','')+'<section class="whitePanel quizpanel"><h1 style="font-size:38px">你真棒！</h1>'+rewardPanel(rr)+'<button class="primary" id="again">再玩一次</button><div class="controls"><button id="chooseAgain">选择其他关卡</button><button id="finishHome">返回首页</button></div></section>';bindBack();bindRewardPanel();confetti($('.quizpanel'));$('#again').onclick=()=>startQuiz(s.g);$('#chooseAgain').onclick=()=>render('chooser');$('#finishHome').onclick=()=>render()
}
function showProgress(){app.innerHTML=heading('⭐ 我的星星','')+'<section class="whitePanel quizChooser"><div class="medals">🏅</div><h1 style="text-align:center;font-size:33px">收获 '+state.stars+' 颗星星</h1><p style="text-align:center">已点读 '+learned()+' / '+total+' 张卡片 · 已完成 '+state.quizWins+' 轮闯关 · 完成 '+state.gameWins+' 次小游戏</p><button id="collectionLink" class="primary" style="display:block;margin:12px auto 22px">🎁 查看我的拼音宝物</button><button class="rewardLink" id="openRewards">🎨 贴纸和奖杯</button><div class="progressRows">'+all.map(g=>'<div class="progressRow" style="--c:'+g.color+'"><label><span>'+g.icon+' '+g.title+'</span><span>'+count(g)+'/'+g.items.length+'</span></label>'+progress(g)+'</div>').join('')+'</div><p class="notice">进度仅保存在当前浏览器。没有注册、广告或付费功能。</p></section>';bindBack();bindRewardPanel();if($('#collectionLink'))$('#collectionLink').onclick=()=>render('treasure')}
function refreshMusicButton(enabled=SceneMusic?.inspect().enabled??true){
 const b=$('#musicToggle');if(!b)return;b.setAttribute('aria-pressed',String(enabled));b.setAttribute('aria-label',enabled?'关闭背景音乐':'开启背景音乐');b.title=enabled?'关闭背景音乐':'开启背景音乐';b.querySelector('small').textContent=enabled?'音乐':'静音';b.querySelector('.musicNote').textContent='♫';
}
SceneMusic=createSceneMusic({storage:localStorage,makeAudio:src=>new Audio(src),busy:()=>!!playing||Boolean(window.speechSynthesis?.speaking)||!!songAudio&&!songAudio.paused,onChange:refreshMusicButton});
SceneMusic.start();document.addEventListener('pointerdown',()=>SceneMusic.unlock(),{capture:true,passive:true});document.addEventListener('keydown',()=>SceneMusic.unlock(),{capture:true,passive:true});document.addEventListener('visibilitychange',()=>SceneMusic.setVisible(!document.hidden));window.addEventListener('pagehide',()=>SceneMusic.setVisible(false));window.addEventListener('pageshow',()=>SceneMusic.setVisible(!document.hidden));
$('#home').onclick=()=>render();$('#progressBtn').onclick=()=>render('progress');render();
