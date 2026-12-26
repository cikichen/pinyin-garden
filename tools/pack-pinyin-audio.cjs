const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),m=require('./pinyin-audio-manifest.cjs');
const bank={};for(const key of m.keys){const data=fs.readFileSync(path.join(root,'audio/pinyin',key+'.mp3'));assert(data.length>500,key);bank[key]=data.toString('base64')}
const size=30,files=[];for(let i=0;i<m.keys.length;i+=size){const n=i/size,f='pinyin-bank-'+n+'.js',part=Object.fromEntries(m.keys.slice(i,i+size).map(k=>[k,bank[k]]));fs.writeFileSync(path.join(root,f),(n===0?'const PINYIN_CLIPS={};\n':'')+'Object.assign(PINYIN_CLIPS,'+JSON.stringify(part)+');\n');files.push(f)}
fs.copyFileSync(path.join(root,'audio/pinyin/sources.json'),path.join(root,'PINYIN_AUDIO_SOURCES.json'));
console.log(files, Object.keys(bank).length);
