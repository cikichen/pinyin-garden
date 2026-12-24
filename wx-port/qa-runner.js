// Only included in --qa builds. No persisted progress or microphone access.
async function runQA(){
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const expect=(ok,label)=>{if(!ok)throw Error('QA '+label);console.log('[Pinyin QA] PASS '+label)};
 const waitScene=async(mode)=>{for(let i=0;i<25;i++){await sleep(240);const s=activeScene();if(activeMode===mode&&s?.sys?.isActive()&&s.children.list.length>3)return s}throw Error('scene not ready '+mode)};
 try{
  await waitScene('guide');await sleep(800);state.guide={step:0,item:0};const base=state.stars;
  env.tapVirtual(350,464);await sleep(300);
 let s=await waitScene('guidestep');expect(s.guideIndex===0,'home → first lesson via touch');env.tapVirtual(183,585);await sleep(550);console.log('[Pinyin QA] native audio state '+JSON.stringify({src:playing?.src,currentTime:playing?.currentTime,paused:playing?.paused}));
  env.tapVirtual(350,694);await sleep(550);const tiles=s.children.list.filter(x=>x.arcadeLabel);const correct=tiles.find(x=>x.arcadeLabel==='a');expect(!!correct,'hidden answer and selectable seed');
  env.tapVirtual(correct.x,correct.y);await sleep(500);expect(s.lock,'correct seed selected');
  env.tapVirtual(350,665);await sleep(1100);expect(state.stars===base+1&&state.reward.garden['vowel:0'],'watering saves flower and reward');
  env.tapVirtual(350,300);await sleep(350);expect(state.stars===base+1&&state.reward.garden['vowel:0'],'bloom interaction no duplicate star');
  env.tapVirtual(350,677);await sleep(550);expect(s.guideIndex===1,'next lesson via touch');
  launchPhaser('progress');await waitScene('progress');expect(true,'reward collection progress scene');
  launchPhaser('hub');await waitScene('hub');expect(true,'adventure map');
  for(const [mode,opts] of [['classroom',{}],['gardenselect',{}],['garden',{g:groups[0],pack:0}],['forge',{}],['magic',{mode:'listen'}],['train',{}],['bubble',{g:groups[0]}],['pair',{}],['songselect',{}],['songplay',{song:SONGS[0]}]]){
   launchPhaser(mode,opts);await waitScene(mode);expect(true,mode+' renders');
  }
  console.log('[Pinyin QA] ALL PASSED');launchPhaser('guide');
 }catch(e){console.error('[Pinyin QA]',e.stack||e)}
}
