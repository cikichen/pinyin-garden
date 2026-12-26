'use strict';
// Stages legally obtained, unmodified source WAVs. This command NEVER downloads
// from a protected service or deploys any asset. A human must supply the recorded
// labels from the authoritative source; source identity is not inferred from a
// Hanzi string, filename, or an audio clip. Nothing is promoted automatically.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process'),assert=require('assert');
const root=path.resolve(__dirname,'..'),{keys,lessonKeys}=require('./pinyin-audio-manifest.cjs'),previous=require('../PINYIN_AUDIO_SOURCES.json');
const source='https://multi.ucass.edu.cn/resources/detail/3',catalog='https://multi.ucass.edu.cn/resources/data/3/msw',license='CC BY-NC-ND 4.0';
const expected=Object.fromEntries(keys.map(key=>{
 const [,type,label]=key.split('-'),current=previous.files[key];
 // For initials/ong, do NOT infer a call sound from a random whole syllable.
 const kind=type==='i'?'initial-call':type==='f'&&label.startsWith('ong')?'isolated-final':type==='f'?'zero-initial-syllable':'syllable';
 const recordedLabel=kind==='initial-call'?label:kind==='isolated-final'?label:current.spoken_pinyin;
 return [key,{key,kind,recordedLabel,lesson:lessonKeys.includes(key)}]
}));
const plan={purpose:'长期免费公益，优先官方录音；完整原音，不修改',source,catalog,license,requests:Object.values(expected)};
function validateAndStage(mapping,directory,out){
 if(!Array.isArray(mapping)||!mapping.length)throw Error('请提供非空的官方录音对应表');
 fs.mkdirSync(out,{recursive:true});
 const seen=new Set(),manifest={source,catalog,license,originalFiles:true,entries:{}};
 for(const row of mapping){
  const e=expected[row.key];assert(e,'未知拼音资源键');assert(!seen.has(row.key),'重复资源键');seen.add(row.key);
  assert.equal(row.kind,e.kind,'录音类型必须准确');assert.equal(row.recordedLabel,e.recordedLabel,'原始读音标注必须与教学目标一致');
  assert(row.speaker&&row.recordingId,'须填官方发音人编号与录音条目编号');
  assert(row.source===source||row.source===catalog,'必须注明已确认的官方来源');
  assert.equal(row.license,license,'未明确官方授权，不导入');
  const infile=fs.realpathSync(path.resolve(directory,row.file)),base=fs.realpathSync(directory);
  assert(infile.startsWith(base+path.sep),'源文件必须在获授权目录内');
  const bytes=fs.readFileSync(infile);
  assert(bytes.slice(0,4).toString()==='RIFF'&&bytes.slice(8,12).toString()==='WAVE','必须为原始 PCM WAV');
  const media=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,sample_rate,channels:format=duration','-of','json',infile]));
  assert(media.streams.length===1&&media.streams[0].codec_name==='pcm_s16le'&&media.streams[0].sample_rate==='16000'&&media.streams[0].channels===1,'与 SCSC 原始录音格式不符，请核实来源');
  assert(Number(media.format.duration)>.08,'录音过短');
  const name=row.key+'.wav',dest=path.join(out,name);
  const hash=crypto.createHash('sha256').update(bytes).digest('hex');
  if(fs.existsSync(dest))assert(crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex')===hash,'目标已有不同文件');
  else fs.writeFileSync(dest,bytes,{flag:'wx'});
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex'),hash,'原始录音字节校验失败');
  manifest.entries[row.key]={...row,file:name,originalFilename:path.basename(infile),sha256:hash,duration:Number(media.format.duration)};
 }
 fs.writeFileSync(path.join(out,'official-original-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 const missing=Object.keys(expected).filter(k=>!seen.has(k));
 return {staged:seen.size,target:keys.length,missing,out};
}
module.exports={plan,validateAndStage};
if(require.main===module){
 if(process.argv[2]==='--plan')console.log(JSON.stringify(plan,null,2));
 else if(process.argv[2]==='--stage'&&process.argv.length===6){
  const r=validateAndStage(JSON.parse(fs.readFileSync(process.argv[3],'utf8')),process.argv[4],process.argv[5]);console.log(JSON.stringify(r,null,2));
 }else{console.error('Usage: node tools/prepare-official-audio.cjs --plan\nOr --stage <mapping.json> <original_directory> <staging_directory>');process.exit(2)}
}
