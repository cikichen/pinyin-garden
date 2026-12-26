const p=require('../offline-pronunciation.js'),bank=require('../voice-reference.js'),clips=require('./read-pinyin-bank.cjs'),cp=require('child_process'),assert=require('assert');
function read(key){return p.pcm16(cp.execFileSync('ffmpeg',['-v','error','-i','pipe:0','-f','s16le','-ac','1','-ar','16000','-'],{input:clips[key]})).samples}
let total=0,ok=0,aug=0;let seed=12345;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
for(const k of Object.keys(bank.entries)){const x=read(k),r=p.classify(x,16000,k,bank);total++;if(r.kind==='close')ok++;const y=Float32Array.from(x,v=>v*.65+(rand()-.5)*.008);if(p.classify(y,16000,k,bank).kind==='close')aug++}
console.log('same recording',ok,'/',total,'gain + noise',aug,'/',total);
const pairs=[['py-s-ma1','py-s-ma2'],['py-s-ma1','py-s-ma3'],['py-s-ma2','py-s-ma3'],['py-s-ma3','py-s-ma2'],['py-s-ma1','py-s-ma4'],['py-s-ma4','py-s-ma1'],['py-f-a','py-f-i'],['py-f-i','py-f-a'],['py-f-u','py-f-v'],['py-f-v','py-f-u'],['py-f-o','py-f-e'],['py-f-e','py-f-o'],['py-i-b','py-i-m'],['py-i-m','py-i-b'],['py-i-j','py-i-x'],['py-i-x','py-i-j'],['py-i-zh','py-i-sh'],['py-i-sh','py-i-zh']];let falseClose=0;
for(const [a,b] of pairs){const r=p.classify(read(a),16000,b,bank);console.log(a+'→'+b,r.kind);if(r.kind==='close')falseClose++}
console.log('deliberate mismatch accepted',falseClose,'/',pairs.length);
const len=48000,lead=5600,opts={leadMs:350,rejectReplay:true};
const samples=[new Float32Array(len),Float32Array.from({length:len},()=> (rand()-.5)*.02),Float32Array.from({length:len},(_,i)=>.06*Math.sin(2*Math.PI*110*i/16000)),Float32Array.from({length:len},(_,i)=>i===lead+8000?.6:0)];
for(const signal of samples)assert.equal(p.classify(signal,16000,'py-f-a',bank,opts).kind,'quiet');
const ref=read('py-f-a'),replayed=new Float32Array(lead+ref.length);replayed.set(ref,lead);assert.notEqual(p.classify(replayed,16000,'py-f-a',bank,opts).kind,'close');
assert(ok>=total*.85);assert(aug>=total*.75);assert(falseClose<=3)
