'use strict';
/* Browser-only microphone adapter. The analysis and references are shared with
   the native WeChat game; audio is decoded in memory, never persisted or sent. */
const FollowRecorder=(()=>{
 let task=null,consent=false;
 const mediaReady=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder&&(window.AudioContext||window.webkitAudioContext));
 function release(t){clearTimeout(t.timer);clearTimeout(t.leadTimer);t.timer=null;t.leadTimer=null;t.stream?.getTracks().forEach(k=>k.stop());t.stream=null;t.modal?.remove();t.modal=null;t.chunks=[];if(t.ctx){t.ctx.close().catch(()=>{});t.ctx=null}}
 function cancel(owner){const t=task;if(!t||owner&&t.owner!==owner)return;task=null;SceneMusic?.setRecording(false);t.cancelled=true;t.update?.('idle');try{if(t.rec?.state==='recording')t.rec.stop()}catch(e){}release(t)}
 function active(owner){return task?.owner===owner&&!task.cancelled}
 function finish(t,result){if(task!==t)return;task=null;SceneMusic?.setRecording(false);release(t);t.cb(result)}
 function stop(owner){const t=task;if(t?.owner!==owner)return;if(t.rec?.state==='recording'){t.update('analyzing');try{t.rec.stop()}catch(e){finish(t,{kind:'uncertain',message:'没能完成录音，再试一次吧。'})}}else if(t.modal){cancel(owner)}}
 function askParent(t){
  if(consent)return Promise.resolve(true);
  return new Promise(resolve=>{
   const modal=document.createElement('div');modal.className='follow-consent';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');
   modal.innerHTML='<div class="follow-consent-card"><div class="follow-privacy-icon">🎙</div><h2>家长陪伴 · 开启跟读</h2><p>仅在点击“我来读”后使用麦克风，最多录音3秒。录音只在当前设备上进行相似度分析，不上传、不保存。可随时跳过，不影响闯关。</p><div><button class="follow-no">先不读</button><button class="follow-yes">同意并开始</button></div></div>';
   t.modal=modal;document.body.append(modal);modal.querySelector('.follow-no').onclick=()=>{modal.remove();t.modal=null;resolve(false)};modal.querySelector('.follow-yes').onclick=()=>{consent=true;modal.remove();t.modal=null;resolve(true)};modal.querySelector('.follow-no').focus();
  })
 }
 async function capture(t){
  try{
   if(!mediaReady())return finish(t,{kind:'unavailable',message:'当前浏览器不支持录音，可以直接去玩。'});
   if(!(await askParent(t))){return finish(t,{kind:'skip',message:'可以随时跟读，先去玩也可以。'})}
   if(task!==t)return;stopAudio();t.update('permission');
   const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:false},video:false});
   if(task!==t){stream.getTracks().forEach(x=>x.stop());return}t.stream=stream;t.chunks=[];
   const rec=new MediaRecorder(stream);t.rec=rec;
   rec.ondataavailable=e=>{if(task===t&&e.data?.size)t.chunks.push(e.data)};
   rec.onerror=()=>finish(t,{kind:'unavailable',message:'没有完成录音，可以重试或直接去玩。'});
   rec.onstop=async()=>{
    if(task!==t){release(t);return}t.update('analyzing');clearTimeout(t.timer);t.stream?.getTracks().forEach(x=>x.stop());t.stream=null;
    try{const blob=new Blob(t.chunks,{type:rec.mimeType||t.chunks[0]?.type||'audio/webm'});t.chunks=[];
     if(blob.size<200)return finish(t,{kind:'quiet',message:'还没有听清，靠近麦克风再读一次。'});
     const C=window.AudioContext||window.webkitAudioContext;t.ctx=new C();const data=await t.ctx.decodeAudioData(await blob.arrayBuffer());
     if(task!==t)return;const mono=new Float32Array(data.length);for(let c=0;c<data.numberOfChannels;c++){const x=data.getChannelData(c);for(let i=0;i<mono.length;i++)mono[i]+=x[i]/data.numberOfChannels}
     const result=PinyinFollow.classify(mono,data.sampleRate,t.word,PinyinVoiceBank,{leadMs:350,rejectReplay:true});finish(t,result)
    }catch(e){finish(t,{kind:'uncertain',message:'没能分析这段录音，再试一次吧。'})}
   };
   rec.start();t.update('preparing');t.leadTimer=setTimeout(()=>{if(task===t&&rec.state==='recording')t.update('recording')},350);t.timer=setTimeout(()=>stop(t.owner),3000)
  }catch(e){if(task===t)finish(t,{kind:'unavailable',message:'麦克风未开启，可重试或直接去玩。'})}
 }
 function run(owner,word,update,cb){if(active(owner)){stop(owner);return}cancel();const t={owner,word,update,cb,chunks:[]};task=t;SceneMusic?.setRecording(true);capture(t)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});window.addEventListener('pagehide',()=>cancel());
 return {run,cancel,active,stop};
})();
const followClear=PinyinScene.prototype.clear;
PinyinScene.prototype.clear=function(){FollowRecorder.cancel(this);return followClear.call(this)};
PinyinScene.prototype.followButton=function(ex,x,y,w,h,hint){
 const scene=this;const say=(text)=>{hint.setText(text).setFontSize(text.length>14?25:30);scene.setStatus(text)};
 const btn=scene.btn(x,y,w,h,'我来读',()=>{
  if(FollowRecorder.active(scene)){FollowRecorder.stop(scene);return}stopAudio();
  FollowRecorder.run(scene,ex.audioKey,phase=>{
   if(!btn.zone.active)return;
   if(phase==='idle'){btn.txt.setText('我来读');return}
   if(phase==='preparing'){btn.txt.setText('准备…');say('先安静一下，等小兔提示再读。');return}
   if(phase==='recording'){btn.txt.setText('结束录音');say('现在跟着读，最多3秒。');scene.reactMascot('hop')}
   else if(phase==='permission'){say('请允许使用麦克风。')}
   else{btn.txt.setText('正在听…');say('小兔正在听你的读音。')}
  },result=>{
   if(!btn.zone.active)return;btn.txt.setText('再读一次');say(result.message);
   if(result.kind==='close'){
    scene.reactMascot('cheer');scene.burst(510,255);scene.burst(350,500);
    // One encouragement star per reading exercise, independent of lesson completion.
    const key=ex.ch+'|'+ex.py;state.followRead=state.followRead||{};if(!state.followRead[key]){state.followRead[key]=true;state.stars++;save();scene.setStatus(result.message);rewardMoment()}
   }else if(result.kind==='uncertain'||result.kind==='quiet')scene.reactMascot('hop')
  })
 },0xd6a451,'#fff',33);
 if(!scene._followCleanup){scene._followCleanup=true;scene.events.once('shutdown',()=>FollowRecorder.cancel(scene))}
 return btn
};
