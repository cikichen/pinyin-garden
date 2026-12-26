const fs=require('fs'),vm=require('vm'),path=require('path'),root=path.resolve(__dirname,'..');
const ctx={module:{exports:{}}}, files=fs.readdirSync(root).filter(x=>/^pinyin-bank-\d+\.js$/.test(x)).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
vm.runInNewContext(files.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n')+'\nmodule.exports=PINYIN_CLIPS;',ctx);
module.exports=Object.fromEntries(Object.entries(ctx.module.exports).map(([k,b64])=>[k,Buffer.from(b64,'base64')]));
