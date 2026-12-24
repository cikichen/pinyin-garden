/* Lightweight on-device follow-along feedback. It compares acoustic patterns
   against the playground's existing example recordings. Not a certified
   pronunciation examiner or speech-to-text system. No network/audio upload. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PinyinFollow=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const SR=16000,N=512,FRAME=400,HOP=160,MELS=26,DIM=12,STEPS=16;
 const mel=f=>2595*Math.log10(1+f/700),hz=m=>700*(10**(m/2595)-1);
 const bins=Array.from({length:MELS+2},(_,i)=>Math.floor((N+1)*hz(mel(80)+(mel(7600)-mel(80))*i/(MELS+1))/SR));
 const win=Float64Array.from({length:FRAME},(_,i)=>.54-.46*Math.cos(2*Math.PI*i/(FRAME-1)));
 const cos=Array.from({length:DIM},(_,d)=>Float64Array.from({length:MELS},(_,m)=>Math.cos(Math.PI*(d+1)*(m+.5)/MELS)));
 function rms(x,start=0,end=x.length){let s=0;for(let i=start;i<end;i++)s+=x[i]*x[i];return Math.sqrt(s/Math.max(1,end-start))}
 function median(a){const b=a.slice().sort((x,y)=>x-y),n=b.length;return n?(.5*(b[(n-1)>>1]+b[n>>1])):0}
 function resample(input,rate){if(rate===SR)return Float32Array.from(input);const len=Math.floor(input.length*SR/rate),out=new Float32Array(len),ratio=rate/SR;
  for(let i=0;i<len;i++){const p=i*ratio,j=Math.floor(p),f=p-j;out[i]=(1-f)*input[j]+f*(input[Math.min(j+1,input.length-1)]||0)}return out}
 function pcm16(bytes){const u=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);let off=0,len=u.byteLength,rate=SR,channels=1,bits=16;
  const d=new DataView(u.buffer,u.byteOffset,u.byteLength);if(u.length>=44&&String.fromCharCode(...u.slice(0,4))==='RIFF'){let p=12;while(p+8<=u.length){const tag=String.fromCharCode(...u.slice(p,p+4)),n=d.getUint32(p+4,true);if(tag==='fmt '&&n>=16){if(d.getUint16(p+8,true)!==1)throw Error('非PCM');channels=d.getUint16(p+10,true);rate=d.getUint32(p+12,true);bits=d.getUint16(p+22,true)}if(tag==='data'){off=p+8;len=Math.min(n,u.length-off);break}p+=8+n+(n%2)}}
  if(bits!==16||channels<1||channels>8)throw Error('不支持的录音格式');const frames=Math.floor(len/2/channels),out=new Float32Array(frames);for(let i=0;i<frames;i++){let sum=0;for(let j=0;j<channels;j++)sum+=d.getInt16(off+2*(i*channels+j),true)/32768;out[i]=sum/channels}return {samples:out,rate}}
 function fftPower(frame){const re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<FRAME;i++)re[i]=(frame[i]-(i?frame[i-1]*.96:0))*win[i];
  for(let i=1,j=0;i<N;i++){let bit=N>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){const t=re[i];re[i]=re[j];re[j]=t}}
  for(let s=2;s<=N;s*=2){const a=-2*Math.PI/s,cr=Math.cos(a),ci=Math.sin(a);for(let i=0;i<N;i+=s){let wr=1,wi=0;for(let j=0;j<s/2;j++){const p=i+j,q=p+s/2,tr=wr*re[q]-wi*im[q],ti=wr*im[q]+wi*re[q];re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const r=wr*cr-wi*ci;wi=wr*ci+wi*cr;wr=r}}}
  return Float64Array.from({length:N/2+1},(_,i)=>re[i]*re[i]+im[i]*im[i])}
 function cepstrum(frame){const p=fftPower(frame),logs=new Float64Array(MELS);for(let m=0;m<MELS;m++){const l=bins[m],c=Math.max(l+1,bins[m+1]),r=Math.max(c+1,bins[m+2]);let total=0;for(let k=l;k<c;k++)total+=p[k]*(k-l)/(c-l);for(let k=c;k<r;k++)total+=p[k]*(r-k)/(r-c);logs[m]=Math.log(Math.max(total,1e-10))}
  let out=[];for(let d=0;d<DIM;d++){let q=0;for(let m=0;m<MELS;m++)q+=logs[m]*cos[d][m];out.push(q*Math.sqrt(2/MELS))}return out}
 function pitch(frame){const max=220,min=23,n=frame.length;if(n<440)return null;let mean=0;for(const v of frame)mean+=v/n;const d=new Float64Array(max+1);let cum=0;
  for(let k=1;k<=max;k++){let v=0;for(let j=0;j<n-k;j++){const delta=(frame[j]-mean)-(frame[j+k]-mean);v+=delta*delta}v/=n-k;cum+=v;d[k]=v*k/Math.max(cum,1e-12)}
  for(let k=min+1;k<max;k++)if(d[k]<.18&&d[k]<=d[k-1]&&d[k]<d[k+1])return SR/k;return null}
 function interpolate(rows,count){return Array.from({length:count},(_,i)=>{const p=i*(rows.length-1)/Math.max(1,count-1),k=Math.floor(p),f=p-k;return rows[k].map((v,j)=>v*(1-f)+rows[Math.min(rows.length-1,k+1)][j]*f)})}
 function features(input,rate=SR){
  if(!input?.length)return {ok:false,reason:'quiet'};let x=resample(input,rate);if(x.length>SR*4)x=x.slice(0,SR*4);
  let peak=0,clip=0;for(const v of x){peak=Math.max(peak,Math.abs(v));if(Math.abs(v)>.999)clip++}if(peak<.009||x.length<SR*.12)return {ok:false,reason:'quiet'};
  const levels=[];for(let i=0;i+FRAME<=x.length;i+=HOP)levels.push(rms(x,i,i+FRAME));
  const maxR=Math.max(...levels);if(maxR<.0035)return {ok:false,reason:'quiet'};
  const q=levels.slice().sort((a,b)=>a-b),noise=q[Math.floor(q.length*.15)]||0,thr=Math.max(.003,maxR*.115,noise*2.2);let a=levels.findIndex(v=>v>thr),b=levels.length-1;while(b>=0&&levels[b]<=thr)b--;
  if(a<0||(b-a)*HOP<SR*.105)return {ok:false,reason:'quiet'};
  a=Math.max(0,a-2);b=Math.min(levels.length-1,b+2);const frames=[];for(let i=a;i<=b;i++)frames.push(cepstrum(x.subarray(i*HOP,i*HOP+FRAME)));
  const f0=[],voicePower=[];let consecutive=0,longest=0,rich=0;
  for(let i=a;i<=b;i+=2){
   const at=i*HOP;if(at+640>x.length||levels[i]<maxR*.12){consecutive=0;continue}
   const p=pitch(x.subarray(at,at+640));if(!p){consecutive=0;continue}
   f0.push(p);voicePower.push(levels[i]);consecutive++;longest=Math.max(longest,consecutive);
   // A voiced vowel has several harmonics across different frequency bands.
   // A single stationary fan/mains tone is periodic, but not enough evidence of speech.
   const spectrum=fftPower(x.subarray(at,at+FRAME));let sum=0,dominant=0,peakBin=2;
   for(let k=2;k<220;k++){sum+=spectrum[k];if(spectrum[k]>dominant){dominant=spectrum[k];peakBin=k}}
   let narrow=0;for(let k=Math.max(2,peakBin-2);k<=Math.min(219,peakBin+2);k++)narrow+=spectrum[k];
   if(sum>1e-8&&(sum-narrow)/sum>.13)rich++;
  }
  let contour=null;if(f0.length>=5){
   const m=median(f0),st=f0.map(v=>12*Math.log2(v/m));const clean=st.filter(v=>Math.abs(v)<12);
   if(clean.length>=5){const sm=clean.map((_,i)=>median(clean.slice(Math.max(0,i-1),i+2)));contour=interpolate(sm.map(v=>[v]),7).map(v=>v[0]);}
  }
  return {ok:true,rows:interpolate(frames,STEPS),pitch:contour,ms:Math.round((b-a)*10+25),voicedMs:f0.length*20,voiceRunMs:longest*20,richFrames:rich,voiceRms:median(voicePower),clip:clip/x.length>.035,snr:20*Math.log10((maxR+.00001)/(noise+.00001))}
 }
 function compact(f){return {r:f.rows.map(r=>r.map(v=>Math.round(v*10)/10)),p:f.pitch?.map(v=>Math.round(v*10)/10)||null}}
 function distance(rows,ref,sigma){const m=rows.length,n=ref.length;let old=new Float64Array(n+1);old.fill(Infinity);old[0]=0;
  for(let i=1;i<=m;i++){const curr=new Float64Array(n+1);curr.fill(Infinity);for(let j=Math.max(1,i-4);j<=Math.min(n,i+4);j++){let v=0;for(let d=0;d<DIM;d++){const q=(rows[i-1][d]-ref[j-1][d])/sigma[d];v+=q*q}const c=Math.sqrt(v/DIM);curr[j]=c+Math.min(old[j-1],old[j]+.10,curr[j-1]+.10)}old=curr}return old[n]/Math.max(m,n)}
 function toneDistance(a,b){if(!a||!b)return null;return a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/a.length}
 function classify(input,rate,expected,bank,options={}){
  const quiet={kind:'quiet',message:'没有听到你读音，靠近麦克风再试。'};
  // Real microphone sessions record a short ambient-only preparation period.
  // Never let spectral matching or a missing pitch track bypass the voice gate.
  let samples=input,base=0;
  if(options.leadMs){
   const lead=Math.round(options.leadMs*rate/1000);if(!input||input.length<lead+rate*.15)return quiet;
   const levels=[],step=Math.max(1,Math.round(rate*.025));for(let i=0;i+step<=lead;i+=step)levels.push(rms(input,i,i+step));
   const q=levels.sort((a,b)=>a-b);base=q[Math.floor(q.length*.8)]||0;samples=input.slice(lead);
  }
  const f=features(samples,rate);if(!f.ok)return quiet;
  if(!f.pitch||f.voicedMs<120||f.voiceRunMs<80||f.richFrames<3||f.voiceRms<.0045||f.snr<8||f.voiceRms<base*2.5)return quiet;
  if(f.clip)return {kind:'uncertain',message:'声音有点大，轻轻读一遍吧。'};
  if(!bank?.entries?.[expected])return {kind:'uncertain',message:'听到你啦！继续跟读就好。'};
  const result=Object.entries(bank.entries).map(([key,r])=>{
   // A few scale variants of the same reference reduce sensitivity to shorter
   // vocal tracts and speaking rate; no extra audio files or a network model.
   const matches=[r,...(r.v||[])].map(v=>({dist:distance(f.rows,v.r,bank.sigma),tone:toneDistance(f.pitch,v.p)})).sort((a,b)=>a.dist-b.dist);
   return {key,...matches[0]};
  }).sort((a,b)=>a.dist-b.dist);
  const target=result.find(r=>r.key===expected),best=result[0],rank=result.indexOf(target)+1;
  // Loose, conservative acceptance. Inconclusive is never "wrong". Distances
  // are evidence of similarity, not a percentage of pronunciation accuracy.
  const similar=target.dist<=1.38&&target.dist-best.dist<=.34&&rank<=8;
  if(options.rejectReplay&&target.dist<.065&&rank===1)return {kind:'uncertain',message:'请用自己的声音读，不要播放示范音。'};
  const pitchSimilar=target.tone!=null&&target.tone<=3.8;
  const clear=similar&&pitchSimilar;
  return {kind:clear?'close':'uncertain',message:clear?'读得很接近！真棒！':'听到你啦！再跟着示范读一遍吧。',tone:f.pitch,toneTarget:bank.entries[expected].p,dist:target.dist,margin:target.dist-best.dist,rank,voicedMs:f.voicedMs}
 }
 return {SR,resample,pcm16,features,compact,classify,distance};
});
