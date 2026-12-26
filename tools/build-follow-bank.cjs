const fs=require('fs'),cp=require('child_process'),path=require('path');
const root=path.resolve(__dirname,'..'),p=require(root+'/offline-pronunciation.js'),bank=require('./read-pinyin-bank.cjs'),{lessonKeys}=require('./pinyin-audio-manifest.cjs');
const entries={},all=[],missing=[];
for(const key of new Set(lessonKeys)){const data=bank[key];if(!data){missing.push(key);continue}const raw=cp.execFileSync('ffmpeg',['-v','error','-i','pipe:0','-f','s16le','-ar','16000','-ac','1','-'],{input:data});const pcm=p.pcm16(raw),f=p.features(pcm.samples,pcm.rate);if(!f.ok){missing.push(key);continue}const entry=p.compact(f);entry.v=[];for(const factor of [.85,1.18,1.30]){const v=p.features(pcm.samples,Math.round(pcm.rate*factor));if(v.ok){entry.v.push(p.compact(v));all.push(...v.rows)}}entries[key]=entry;all.push(...f.rows)}
const mean=Array.from({length:12},(_,i)=>all.reduce((s,a)=>s+a[i],0)/all.length);
const sigma=mean.map((v,i)=>Math.max(1.4,Math.sqrt(all.reduce((s,a)=>s+(a[i]-v)**2,0)/all.length)));
const ref={version:2,sigma:sigma.map(v=>Math.round(v*100)/100),entries};fs.writeFileSync(root+'/voice-reference.js','(function(root){const bank='+JSON.stringify(ref)+';if(typeof module==="object"&&module.exports)module.exports=bank;else root.PinyinVoiceBank=bank;})(typeof globalThis!=="undefined"?globalThis:this);\n')
console.log('referenceBank',Object.keys(entries).length,'bytes',fs.statSync(root+'/voice-reference.js').size,'unavailable',missing);
if(missing.length)process.exitCode=1;
