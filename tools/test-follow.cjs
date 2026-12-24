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
