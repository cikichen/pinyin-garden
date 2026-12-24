const p=require('../offline-pronunciation.js'),bank=require('../voice-reference.js'),cp=require('child_process'),assert=require('assert');
const dir=require('path').resolve(__dirname,'../audio')+'/';function read(ch){return p.pcm16(cp.execFileSync('ffmpeg',['-v','error','-i',dir+ch.codePointAt(0).toString(16)+'.mp3','-f','s16le','-ac','1','-ar','16000','-'])).samples}
let total=0,ok=0,aug=0;const time=[];let seed=12345;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(const ch of Object.keys(bank.entries)){const x=read(ch),t=performance.now(),r=p.classify(x,16000,ch,bank);time.push(performance.now()-t);total++;if(r.kind==='close')ok++;const y=Float32Array.from(x,v=>v*.65+(rand()-.5)*.008);if(p.classify(y,16000,ch,bank).kind==='close')aug++}
console.log('same recording',ok,'/',total,'lower gain + small noise',aug,'/',total,'median ms',time.sort((a,b)=>a-b)[Math.floor(time.length/2)].toFixed(1));
const pairs=[['妈','麻'],['妈','马'],['麻','马'],['马','麻'],['妈','骂'],['骂','妈'],['阿','衣'],['衣','阿'],['乌','鱼'],['鱼','乌'],['喔','鹅'],['鹅','喔'],['八','妈'],['妈','八'],['鸡','西'],['西','鸡'],['猪','狮'],['狮','猪']];let falseClose=0;
for(const [a,b] of pairs){const r=p.classify(read(a),16000,b,bank);console.log(a+'→'+b,r.kind,Number(r.dist).toFixed(2),r.rank,Number(r.margin).toFixed(2));if(r.kind==='close')falseClose++}
console.log('deliberate mismatch accepted',falseClose,'/',pairs.length);
assert.equal(p.classify(new Float32Array(48000),16000,'妈',bank).kind,'quiet');
assert.equal(p.classify(Float32Array.from({length:48000},()=> (rand()-.5)*.02),16000,'妈',bank).kind,'quiet');
assert(ok>=total*.9);assert(aug>=total*.85)
// Simulate diagnostic PCM arrays in memory only. The gate must never reward
// silence, stationary room noise, mains/fan hum, a brief click, or direct playback.
const len=48000,lead=5600,opts={leadMs:350,rejectReplay:true};
const silence=new Float32Array(len),noise=Float32Array.from({length:len},()=> (rand()-.5)*.02),
 hum=Float32Array.from({length:len},(_,i)=>.06*Math.sin(2*Math.PI*110*i/16000)),
 varyingHum=Float32Array.from({length:len},(_,i)=>i<lead?.005*Math.sin(2*Math.PI*100*i/16000):(.03+.025*Math.sin(i/6000))*Math.sin(2*Math.PI*100*i/16000)),
 click=Float32Array.from({length:len},(_,i)=>i===lead+8000?.6:0);
for(const [name,signal] of [['zero',silence],['room noise',noise],['fan hum',hum],['changing hum',varyingHum],['click',click]]){const r=p.classify(signal,16000,'阿',bank,opts);console.log(name,r.kind);assert.equal(r.kind,'quiet',name)}
const ref=read('阿'),replayed=new Float32Array(lead+ref.length);replayed.set(ref,lead);
const replayResult=p.classify(replayed,16000,'阿',bank,opts);console.log('direct example playback',replayResult.kind);assert.notEqual(replayResult.kind,'close');
const changed=p.resample(ref,17100),practice=new Float32Array(lead+changed.length);practice.set(changed,lead);console.log('changed speech fixture',p.classify(practice,16000,'阿',bank,opts).kind);
