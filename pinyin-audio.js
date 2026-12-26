'use strict';
// Pinyin sound keys are independent of printed/example Hanzi.
// Initials use short teaching symbol names; finals use isolated equivalent
// sounds; whole syllables are indexed by their explicitly written tone.
function pinyinParts(text,defaultTone=1){
 let tone=defaultTone,name='';
 for(const c of String(text).normalize('NFD').toLowerCase()){
  if(c==='\u0308'){if(name.endsWith('u'))name=name.slice(0,-1)+'v';continue}
  const t={'\u0304':1,'\u0301':2,'\u030c':3,'\u0300':4}[c];
  if(t){tone=t;continue}
  if(/[1-5]/.test(c)){tone=Number(c);continue}
  if(/[a-z]/.test(c))name+=c;
 }
 return {name,tone};
}
const pyFinalSpelling={i:'yi',u:'wu',v:'yu',ia:'ya',iao:'yao',ie:'ye',iu:'you',iou:'you',ian:'yan',in:'yin',iang:'yang',ing:'ying',iong:'yong',ua:'wa',uo:'wo',uai:'wai',ui:'wei',uei:'wei',uan:'wan',un:'wen',uen:'wen',uang:'wang',ueng:'weng',ve:'yue',van:'yuan',vn:'yun'};
function syllableKey(py){const {name,tone}=pinyinParts(py);return 'py-s-'+name+tone}
function initialKey(py){return 'py-i-'+pinyinParts(py).name}
function finalKey(py,marked=false){
 const {name,tone}=pinyinParts(py);
 if(!marked)return 'py-f-'+name;
 if(name==='ong')return 'py-f-ong'+tone;
 return 'py-s-'+(pyFinalSpelling[name]||name)+tone
}
function lessonAudioKey(g,n){
 const a=g.items[n];
 if(g.id==='initial')return initialKey(a[0]);
 if(g.id==='vowel'||g.id==='final')return finalKey(a[0]);
 if(g.id==='blend')return syllableKey(a[2]);
 return syllableKey(a[0]);
}
function exampleAudioKey(g,n){const a=g.items[n];return syllableKey(g.id==='blend'?a[2]:g.id==='tones'?a[0]:a[1])}
function speakPinyin(key,button=null,onPlayed=()=>{},onDone=()=>{}){
 if(!/^py-(i|f|s)-[a-z]+[1-5]?$/.test(key)){toast('这段拼音示范暂时不可用');return}
 stopAudio();SceneMusic?.beforeVoice();
 let url,release=()=>{};
 if(typeof PINYIN_CLIPS!=='undefined'){
  const b64=PINYIN_CLIPS[key];if(!b64){toast('这段拼音示范暂时不可用');return}
  const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
  url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));release=()=>URL.revokeObjectURL(url);
 }else url='audio/pinyin/'+key+'.mp3'; // WeChat build extracts the same bank.
 const a=new Audio(url);a.releasePinyin=release;playing=a;
 let didStart=false;
 const clean=()=>{if(button)button.classList.remove('playing');if(playing===a)playing=null;try{a.releasePinyin?.();a.destroy?.()}catch{}};
 const started=()=>{if(playing!==a||didStart)return;didStart=true;onPlayed()};
 a.addEventListener('playing',started,{once:true});
 a.onended=()=>{if(playing!==a)return;clean();onDone()};
 const failed=()=>{if(playing!==a)return;clean();toast('拼音示范暂时不可用，请重试')};
 a.onerror=failed;if(button)button.classList.add('playing');
 // Never fall back to reading Hanzi or English letters.
 a.play().catch(failed);
 return a;
}
function speakPinyinSequence(keys){
 let i=0;
 function next(){if(i<keys.length)speakPinyin(keys[i++],null,()=>{},next)}
 next();
}
function speakLesson(g,n,button=null,onPlayed=()=>{}){return speakPinyin(lessonAudioKey(g,n),button,onPlayed)}
