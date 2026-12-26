'use strict';
// One separate, low-volume audio channel. Pronunciation and recorder never
// share this channel; they always preempt it. Settings are device-local.
function createSceneMusic(opts={}){
 const storage=opts.storage, makeAudio=opts.makeAudio, busy=opts.busy||(()=>false), now=opts.now||(()=>Date.now());
 const key='pinyin-garden-bgm-enabled',modes={guide:'garden',hub:'garden',classroom:'garden',quizselect:'garden',gardenselect:'garden',magicselect:'garden',bubbleselect:'garden',album:'garden',progress:'garden',treasures:'garden',songselect:'garden',forge:'adventure',train:'adventure',pair:'adventure'};
 let enabled=true;try{enabled=storage?.getItem(key)!=='0'}catch{}
 let desired=null,loaded=null,audio=null,visible=true,recording=false,activated=false,blocked=false,pending=false,serial=0,resumeAt=0,wasBusy=false,timer=null;
 const effectiveBusy=()=>{try{return !!busy()}catch{return true}}
 const gate=()=>enabled&&activated&&visible&&!recording&&!effectiveBusy()&&!!desired&&now()>=resumeAt;
 function pause(){
  if(audio&&(!audio.paused||pending)){serial++;pending=false;try{audio.pause()}catch{}}
 }
 function discard(){pause();if(audio){try{audio.destroy?.()}catch{}audio=null;loaded=null}}
 function reconcile(force=false){
  const blockedByVoice=effectiveBusy();
  if(wasBusy&&!blockedByVoice)resumeAt=Math.max(resumeAt,now()+240);wasBusy=blockedByVoice;
  if(!gate()){pause();return}
  if(blocked&&!force)return;
  if(!audio||loaded!==desired){
   discard();try{
    audio=makeAudio('bgm/'+desired+'.mp3');loaded=desired;audio.loop=true;audio.volume=.78;audio.preload='auto';
    const current=audio;audio.onerror=()=>{if(audio===current){pause();blocked=true}};
   }catch{blocked=true;return}
  }
  if(pending||!audio.paused)return;
  const a=audio,attempt=++serial;pending=true;
  try{
   Promise.resolve(a.play()).then(()=>{if(attempt!==serial||audio!==a){if(audio!==a||!gate())try{a.pause()}catch{};return}pending=false;if(!gate())pause();else blocked=false})
    .catch(()=>{if(attempt!==serial)return;pending=false;if(gate())blocked=true})
  }catch{pending=false;if(gate())blocked=true}
 }
 function setTrack(track){if(!['garden','adventure','reward'].includes(track))track=null;if(desired!==track){desired=track;blocked=false;discard()}reconcile()}
 function setScene(mode){setTrack(modes[mode]||null)}
 function unlock(){activated=true;blocked=false;reconcile(true)}
 function beforeVoice(){resumeAt=Math.max(resumeAt,now()+320);pause()}
 function setRecording(v){recording=!!v;if(recording)pause();else resumeAt=Math.max(resumeAt,now()+320);reconcile()}
 function setVisible(v){visible=!!v;if(!visible)pause();else reconcile()}
 function setEnabled(v){enabled=!!v;try{storage?.setItem(key,enabled?'1':'0')}catch{}opts.onChange?.(enabled);if(enabled)unlock();else pause();return enabled}
 function start(){if(timer==null)timer=setInterval(reconcile,100);opts.onChange?.(enabled)}
 function dispose(){if(timer!=null)clearInterval(timer);timer=null;discard();activated=false}
 return {start,dispose,setTrack,setScene,unlock,beforeVoice,setRecording,setVisible,setEnabled,toggle:()=>setEnabled(!enabled),tick:reconcile,inspect:()=>({enabled,desired,loaded,visible,recording,activated,blocked,paused:!audio||audio.paused,pending,volume:audio?.volume??0})}
}
let SceneMusic=null;
function currentMusic(){return SceneMusic}
if(typeof module==='object'&&module.exports)module.exports={createSceneMusic};
