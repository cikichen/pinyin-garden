const fs=require('fs'),cp=require('child_process'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..'),p=require(root+'/offline-pronunciation.js');
const data={module:{exports:{}}};vm.runInNewContext(fs.readFileSync(root+'/data.js','utf8')+'\nmodule.exports={groups,toneItems,blends}',data);
const {groups,toneItems,blends}=data.module.exports,chars=new Set([...groups.flatMap(g=>g.items.map(a=>a[2])),...toneItems.map(a=>a[2]),...blends.map(a=>a[3])]);
const entries={},all=[],missing=[];
for(const ch of chars){const file=path.join(root,'audio',ch.codePointAt(0).toString(16)+'.mp3');if(!fs.existsSync(file)){missing.push(ch);continue}const raw=cp.execFileSync('ffmpeg',['-v','error','-i',file,'-f','s16le','-ar','16000','-ac','1','-']);const pcm=p.pcm16(raw),f=p.features(pcm.samples,pcm.rate);if(!f.ok){missing.push(ch);continue}const entry=p.compact(f);entry.v=[];for(const factor of [.85,1.18,1.30]){const v=p.features(pcm.samples,Math.round(pcm.rate*factor));if(v.ok){entry.v.push(p.compact(v));all.push(...v.rows)}}entries[ch]=entry;all.push(...f.rows)}
const mean=Array.from({length:12},(_,i)=>all.reduce((s,a)=>s+a[i],0)/all.length);
const sigma=mean.map((v,i)=>Math.max(1.4,Math.sqrt(all.reduce((s,a)=>s+(a[i]-v)**2,0)/all.length)));
const bank={version:1,sigma:sigma.map(v=>Math.round(v*100)/100),entries};fs.writeFileSync(root+'/voice-reference.js','(function(root){const bank='+JSON.stringify(bank)+';if(typeof module==="object"&&module.exports)module.exports=bank;else root.PinyinVoiceBank=bank;})(typeof globalThis!=="undefined"?globalThis:this);\n');
console.log('referenceBank',Object.keys(entries).length,'bytes',fs.statSync(root+'/voice-reference.js').size,'unavailable',missing)
