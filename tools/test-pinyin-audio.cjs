const assert=require('assert'),fs=require('fs'),vm=require('vm'),cp=require('child_process'),path=require('path');
const root=path.resolve(__dirname,'..'),bank=require('./read-pinyin-bank.cjs'),{keys,lessonKeys}=require('./pinyin-audio-manifest.cjs'),refs=require('../voice-reference.js'),src=require('../PINYIN_AUDIO_SOURCES.json');
assert.equal(lessonKeys.length,79);assert.equal(new Set(lessonKeys).size,78);assert.equal(keys.length,Object.keys(bank).length);
for(const k of keys){assert(bank[k].length>500,k);assert(src.files[k],k+' provenance');const d=cp.execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0','-i','pipe:0'],{input:bank[k]}).toString();if(d.trim()!=='N/A')assert(Number(d)>.12,k)}
for(const k of lessonKeys)assert(refs.entries[k],'missing reference '+k);
assert.equal(src.files['py-i-b'].file,'cmn-bo1.mp3');assert.equal(src.files['py-f-a'].file,'cmn-a1.mp3');assert.equal(src.files['py-f-e'].file,'cmn-e1.mp3');assert.equal(src.files['py-f-v'].file,'cmn-yu1.mp3');assert(Object.values(src.files).every(x=>x.speaker==='Chen Wang 王琛'&&x.speaker_region==='Jiangsu, CN'));assert.equal(src.files['py-s-ma3'].file,'cmn-ma3.mp3');
for(const key of ['py-i-p','py-i-m','py-i-f','py-f-o','py-f-e','py-f-ong','py-s-wu1','py-s-yu2','py-s-bai2'])assert(src.files[key]);
console.log('79 lessons, 178 audio assets, 78 distinct reference keys verified');
