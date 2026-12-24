'use strict';
const {pcm16,classify}=require('./offline-pronunciation');
const bank=require('./voice-reference');
/* Native game mic: opt in, record 3 seconds to a temporary local file, decode
   and evaluate on-device, then delete that particular temporary recording. */
function createFollowRecorder(){
 let rec=null,task=null,busy=false,consent=false;
 const remove=path=>{if(path)try{wx.getFileSystemManager().unlink({filePath:path,fail:()=>{}})}catch(e){}};
 function finish(t,result){if(task!==t)return;clearTimeout(t.leadTimer);task=null;busy=false;t.done(result)}
 function cancel(){const t=task;if(!t)return;clearTimeout(t.leadTimer);task=null;t.update('idle');if(busy&&rec){try{rec.stop()}catch(e){busy=false}}}
 function stop(){if(!task)return;if(busy){task.update('analyzing');try{rec.stop()}catch(e){finish(task,{kind:'unavailable',message:'录音没能完成，可以直接去玩。'})}}else cancel()}
 function init(){
  if(rec)return true;if(!wx.getRecorderManager)return false;rec=wx.getRecorderManager();
  rec.onStart(()=>{if(task){const t=task;t.update('preparing');t.leadTimer=setTimeout(()=>{if(task===t)t.update('recording')},350)}else try{rec.stop()}catch(e){busy=false}});
  rec.onError(()=>{const t=task;busy=false;if(t)finish(t,{kind:'unavailable',message:'麦克风未开启，可以重试或直接去玩。'})});
  rec.onStop(res=>{const t=task;busy=false;if(!t){remove(res.tempFilePath);return}clearTimeout(t.leadTimer);t.update('analyzing');
   try{wx.getFileSystemManager().readFile({filePath:res.tempFilePath,success:({data})=>{
    remove(res.tempFilePath);if(task!==t)return;
    try{const p=pcm16(data),r=classify(p.samples,p.rate,t.word,bank,{leadMs:350,rejectReplay:true});finish(t,r)}
    catch(e){finish(t,{kind:'uncertain',message:'没能分析这段录音，再试一次吧。'})}
   },fail:()=>{remove(res.tempFilePath);finish(t,{kind:'unavailable',message:'没能读取录音，可以重试。'})}})}
   catch(e){remove(res.tempFilePath);finish(t,{kind:'unavailable',message:'当前设备不支持本地录音分析。'})}
  });
  return true
 }
 function begin(t){if(task!==t)return;
  const start=()=>{if(task!==t)return;try{if(!init())throw Error('recorder');busy=true;rec.start({duration:3000,sampleRate:16000,numberOfChannels:1,encodeBitRate:48000,format:'wav'});t.update('permission')}
   catch(e){finish(t,{kind:'unavailable',message:'当前设备不支持录音，可直接去玩。'})}};
  if(wx.authorize)wx.authorize({scope:'scope.record',success:start,fail:()=>finish(t,{kind:'unavailable',message:'麦克风未开启，可直接去玩。'})});else start()
 }
 function run(word,update,done){
  if(task){stop();return}if(busy){done({kind:'uncertain',message:'上一段录音正在结束，稍等再读。'});return}
  const t={word,update,done};task=t;
  if(consent){begin(t);return}
  if(!wx.showModal){finish(t,{kind:'unavailable',message:'当前环境不支持麦克风授权。'});return}
  wx.showModal({title:'家长陪伴 · 开启跟读',content:'麦克风只在点击跟读时录音，最多3秒。录音在本机分析后删除，不上传、不保存。可随时跳过。',confirmText:'同意并开始',cancelText:'先不读',success:r=>{if(task!==t)return;if(r.confirm){consent=true;begin(t)}else finish(t,{kind:'skip',message:'可以稍后跟读，先去玩吧。'})},fail:()=>finish(t,{kind:'skip',message:'暂时跳过跟读。'})})
 }
 return {run,stop,cancel,active:()=>!!task}
}
module.exports={createFollowRecorder};
