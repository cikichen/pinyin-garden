'use strict';
// Positive, skill-based rewards. Existing learning data is never reset.
const STICKERS=[
 ['hello','🐢','小龟伙伴','认识第一张拼音卡',()=>learned()>=1],
 ['rainbow','🌈','彩虹精灵','认识 6 张拼音卡',()=>learned()>=6],
 ['seed','🌱','小小园丁','种出第一朵拼音花',()=>flowerCount()>=1],
 ['sunflower','🌻','太阳花','种满 6 个单韵母',()=>flowerCount('vowel')>=6],
 ['butterfly','🦋','蝴蝶信使','种满 18 个复韵母和鼻韵母',()=>flowerCount('final')>=18],
 ['bee','🐝','勤劳小蜜蜂','种满 23 个声母',()=>flowerCount('initial')>=23],
 ['magic','🔮','魔法小龟','发现 5 个汉字宝物',()=>!!state.badges.forge],
 ['gem','💎','宝石精灵','完成一次寻宝洞',()=>!!state.badges.magic],
 ['train','🚂','小火车','完成一次词语火车',()=>!!state.badges.train],
 ['bubble','🐠','泡泡小鱼','完成一次抓泡泡',()=>hasResult('bubble:')],
 ['pair','🐱','好朋友','完成一次找朋友',()=>hasResult('pair')],
 ['quiz','🦉','知识猫头鹰','完成一次听音闯关',()=>state.quizWins>0],
 ['song','🎤','唱歌小明星','完整听完一首儿歌',()=>Object.values(state.songsDone).some(Boolean)],
 ['star','⭐','闪亮小星星','任意关卡取得三星',()=>Object.values(state.reward.levels).some(x=>x===3)],
 ['crown','👑','智慧小皇冠','认识 25 张拼音卡',()=>learned()>=25],
 ['rocket','🚀','拼音小火箭','完成六种小游戏关卡',()=>Object.keys(state.reward.levels).length>=6]
];
const TROPHIES=[
 ['🌟','勇敢第一步','完成任意一轮游戏',()=>state.quizWins+state.gameWins>=1],
 ['🏆','拼音园丁','种满全部 6 个单韵母',()=>flowerCount('vowel')>=6],
 ['🏅','冒险小勇士','获得魔法屋、寻宝洞和小火车徽章',()=>['forge','magic','train'].every(k=>state.badges[k])],
 ['🥇','三星小达人','三个不同关卡取得三星',()=>Object.values(state.reward.levels).filter(x=>x===3).length>=3],
 ['🌟','词语收藏家','收集 15 件汉字或词语',()=>Object.keys(state.treasures).length>=15],
 ['👑','拼音小博士','认识全部 79 张学习卡',()=>learned()===total]
];
function initRewards(v){ const o=v&&typeof v==='object'?v:{};return {levels:Object.fromEntries(Object.entries(o.levels||{}).filter(([k,n])=>typeof k==='string'&&[1,2,3].includes(n))),garden:Object.fromEntries(Object.entries(o.garden||{}).filter(([k,n])=>/^(vowel|initial|final|tones|whole|blend):\d+$/.test(k)&&n===true)),pins:Array.isArray(o.pins)?[...new Set(o.pins.filter(x=>STICKERS.some(s=>s[0]===x)))].slice(0,6):[],announced:Array.isArray(o.announced)?o.announced.filter(x=>STICKERS.some(s=>s[0]===x)):[],announcedTrophies:Array.isArray(o.announcedTrophies)?o.announcedTrophies.filter(x=>TROPHIES.some(t=>t[1]===x)):[]}; }
function hasResult(prefix){return Object.keys(state.reward.levels).some(k=>k.startsWith(prefix))}
function flowerCount(group){return Object.keys(state.reward.garden).filter(k=>!group||k.startsWith(group+':')).length}
function growReward(g,i,{repeatStar=false}={}){
 const key=g.id+':'+i, fresh=!state.reward.garden[key], stars=fresh||repeatStar?1:0;
 state.reward.garden[key]=true;state.seen[key]=true;
 if(stars)awardFun(stars);else save();rewardMoment();
 return {fresh,stars,count:flowerCount()};
}
function unlockedStickers(){return STICKERS.filter(s=>s[4]())}
function unlockedTrophies(){return TROPHIES.filter(t=>t[3]())}
function bestCount(){return Object.values(state.reward.levels).reduce((a,b)=>a+b,0)}
function rating(first,total){return first>=Math.ceil(total*.8)?3:first>=Math.ceil(total*.5)?2:1}
function scoreStars(n,extra=''){return `<div class="ratingStars ${extra}" aria-label="${n} 星">${[1,2,3].map((i)=>`<span class="${i<=n?'lit':'unlit'}" style="--delay:${(i-1)*.14}s">★</span>`).join('')}</div>`}
function recordRound(id,first,total){const n=rating(first,total);const before=state.reward.levels[id]||0;state.reward.levels[id]=Math.max(before,n);const recent=unlockedStickers().filter(s=>!state.reward.announced.includes(s[0]));state.reward.announced.push(...recent.map(s=>s[0]));const newTrophies=unlockedTrophies().filter(t=>!state.reward.announcedTrophies.includes(t[1]));state.reward.announcedTrophies.push(...newTrophies.map(t=>t[1]));save();return {n,best:state.reward.levels[id],recent,newTrophies,first,total,improved:n>before}}
function rewardPanel(round){if(!round)return '';return `<div class="rewardResult">${scoreStars(round.n,'awardStars')}<h2>${round.n===3?'闪亮三星！':round.n===2?'进步很大！':'坚持完成，真棒！'}</h2><p>完成 ${round.total} 个任务 · 第一次选对 ${round.first} 个</p><div class="bestBadge">${round.improved?'✨ 新纪录！':'⭐ 最高记录'} ${round.best} 星</div>${round.recent.length?`<div class="newStickerRow">${round.recent.slice(0,4).map(s=>`<div class="rewardNewSticker"><span>${stickerArt(s[0])}</span><b>${s[2]}</b></div>`).join('')}</div><p class="rewardCaption">贴纸已收进收藏册！</p>`:''}${round.newTrophies.length?`<div class="newTrophyRibbon"><span>🏆 新奖杯！</span><div>${round.newTrophies.map(t=>`<b>${t[0]} ${t[1]}</b>`).join('')}</div></div>`:''}<button class="rewardLink" id="openRewards">🎨 打开我的贴纸册</button></div>`}
function bindRewardPanel(){const b=$('#openRewards');if(b)b.onclick=()=>render('rewards')}
function rewardHome(){const stickers=unlockedStickers(),pins=state.reward.pins.map(id=>stickers.find(s=>s[0]===id)).filter(Boolean);return `<button class="rewardHome" id="rewardHome"><span class="rewardHomeArt" aria-hidden="true"><i>🏆</i><i>${pins[0]?.[1]||'🐢'}</i><i>⭐</i></span><span class="rewardHomeText"><strong>我的奖励乐园</strong><small>收集贴纸，赢取奖杯，装饰你的收藏册！</small><span class="rewardHomeStats"><b>🌟 ${bestCount()} 关卡星</b><b>🎨 ${stickers.length}/${STICKERS.length} 贴纸</b><b>🏆 ${unlockedTrophies().length}/${TROPHIES.length}</b></span></span><span class="rewardChevron">›</span></button>`}
function bindRewardHome(){const b=$('#rewardHome');if(b)b.onclick=()=>render('rewards')}
function rewardGallery(){const available=unlockedStickers();const pins=state.reward.pins.filter(id=>available.some(s=>s[0]===id));app.innerHTML=heading('🎨 我的奖励乐园','')+`<section class="rewardBook whitePanel"><div class="bookCover"><span class="bookTurtle">${turtleMini}</span><div><h1>小小探险家收藏册</h1><p>点亮一张贴纸，把它贴到你的封面！</p></div></div><div class="pinBoard">${Array.from({length:6},(_,i)=>{const s=available.find(x=>x[0]===pins[i]);return s?`<button class="pinSlot filled" data-unpin="${s[0]}" aria-label="取下${s[2]}"><span>${stickerArt(s[0])}</span></button>`:'<div class="pinSlot empty" aria-hidden="true">✧</div>'}).join('')}</div><div class="bookStats"><span>⭐ <b>${state.stars}</b> 学习星星</span><span>🌟 <b>${bestCount()}</b> 关卡星级</span></div><div class="rewardSectionTitle"><h2>贴纸收藏</h2><b>${available.length} / ${STICKERS.length}</b></div><div class="stickerGrid">${STICKERS.map(s=>{const active=available.includes(s),pinned=pins.includes(s[0]);return `<button class="stickerCard ${active?'earned':'locked'} ${pinned?'pinned':''}" ${active?`data-sticker="${s[0]}" aria-pressed="${pinned}"`:`aria-label="未解锁 ${s[2]}：${s[3]}" disabled`}><span class="stickerArt">${active?stickerArt(s[0]):'🔒'}</span><b>${s[2]}</b><small>${active?(pinned?'已贴在封面':'点击贴到封面'):s[3]}</small></button>`}).join('')}</div><div class="rewardSectionTitle"><h2>🏆 奖杯陈列柜</h2><b>${unlockedTrophies().length} / ${TROPHIES.length}</b></div><div class="trophyGrid">${TROPHIES.map(t=>`<div class="trophyCard ${t[3]()?'earned':''}"><span>${t[3]()?art('trophy'):'🔒'}</span><b>${t[1]}</b><small>${t[2]}</small><i>${t[3]()?'已获得':'继续加油'}</i></div>`).join('')}</div><div class="finishActions"><button class="primary" id="rewardPlay">继续冒险</button><button class="secondary" id="rewardTreasures">我的汉字和词语</button></div><p class="notice">星星永远不会扣掉，关卡只保留最高星级。奖励只保存在这台设备的浏览器。</p></section>`;bindBack();$('#rewardPlay').onclick=()=>render('adventure');$('#rewardTreasures').onclick=()=>render('treasure');document.querySelectorAll('[data-sticker]').forEach(b=>b.onclick=()=>{const id=b.dataset.sticker;if(pins.includes(id))state.reward.pins=pins.filter(x=>x!==id);else{if(pins.length>=6){toast('封面贴满啦，先取下一张吧！');return}state.reward.pins=[...pins,id]}save();rewardGallery()});document.querySelectorAll('[data-unpin]').forEach(b=>b.onclick=()=>{state.reward.pins=pins.filter(x=>x!==b.dataset.unpin);save();rewardGallery()})}
function rewardMoment(){const recent=unlockedStickers().filter(s=>!state.reward.announced.includes(s[0]));if(!recent.length)return;state.reward.announced.push(...recent.map(s=>s[0]));save();document.querySelector('.rewardToast')?.remove();const el=document.createElement('div');el.className='rewardToast';el.setAttribute('role','status');el.innerHTML='<span>'+recent[0][1]+'</span><div><b>获得新贴纸！</b><small>'+recent[0][2]+' · 已放入收藏册'+(recent.length>1?' 等 '+recent.length+' 张':'')+'</small></div>';document.body.append(el);setTimeout(()=>el.remove(),2400)}

function questBest(id){return Math.max(0,...Object.entries(state.reward.levels).filter(([k])=>k===id||k.startsWith(id+':')).map(([,v])=>v))}
