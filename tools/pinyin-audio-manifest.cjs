const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..'),ctx={module:{exports:{}}};
const files=['data.js','adventure-data.js','pinyin-audio.js'];
vm.runInNewContext(files.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n')+ `
const all=[groups[0],{id:'tones',items:toneItems},groups[1],groups[2],groups[3],{id:'blend',items:blends}];
const lessonKeys=all.flatMap(g=>g.items.map((_,i)=>lessonAudioKey(g,i)));
const keys=new Set([...lessonKeys,...all.flatMap(g=>g.items.map((_,i)=>exampleAudioKey(g,i))),...FORGE.flatMap(a=>[initialKey(a[0]),finalKey(a[1],true),syllableKey(a[2])]),...WORDS.flatMap(a=>a[1].map(syllableKey))]);
module.exports={lessonKeys,keys:[...keys].sort()};`,ctx);
module.exports=ctx.module.exports;if(require.main===module)console.log(JSON.stringify(ctx.module.exports,null,2));
