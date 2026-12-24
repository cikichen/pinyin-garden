'use strict';
/* Animate the existing licensed clay illustration as a small face rig.
   Mouth & eyelid frames are generated locally in the game from the original pixels.
   No network service, microphone, new speech or extra large asset downloads. */
const FACE_RIGS={
 girl:{mouth:[112,139,22,13,37,28],eyes:[[85,110,7,11,14,17],[137,110,7,11,14,17]]},
 boy:{mouth:[92,145,29,13,40,27],eyes:[[61,108,8,10,15,16],[122,108,8,10,15,16]]},
 mom:{mouth:[31,98,12,8,20,16],eyes:[]},
 dad:{mouth:[51,100,24,12,32,21],eyes:[]},
};
const CLAY_LIVING=new Set(['👧','👦','👩','👨','👶','🐘','🐷','🐖','🐸','🐶','🐕','🐴','🐱','🐈','🐇','🐰','🦆','🐟','🐠','🐔','🐓','🪿','🐦‍⬛','🦁','🦅','🦋','🐝','🐞','🐢','🐍','🐧','🐻','🦊','🐒','🦉','🐳','🦓','🐮','🐑','🐛','🐦','🤖']);
const FACE_KIND={'👧':'girl','👦':'boy','👩':'mom','👨':'dad'};
const CLAY_FLY=new Set(['🐔','🐓','🦆','🪿','🐦‍⬛','🦅','🦋','🐝','🐞','🐦']);
const CLAY_SWIM=new Set(['🐟','🐠','🐳']);
const MOODS={rest:[.20,.94],small:[.54,1],wide:[1.26,1.02],round:[1.52,.64],smile:[.70,1.10]};
function faceInverse(d,r,outer,scale){
 const a=Math.abs(d),t=Math.min(r*scale,outer-.5);if(a>=outer)return d;
 return Math.sign(d)*(a<=t?a*r/Math.max(.15,t):r+(a-t)*(outer-r)/(outer-t))
}
function faceWarp(p,x,y,f,sx,sy){
 const [cx,cy,rx,ry,ox,oy]=f,dx=x-cx,dy=y-cy;
 if(Math.abs(dx)>=ox||Math.abs(dy)>=oy)return;
 const smooth=(a)=>{a=Math.max(0,Math.min(1,a));return a*a*(3-2*a)};
 const ay=1-smooth((Math.abs(dy)-ry)/(oy-ry)),ax=1-smooth((Math.abs(dx)-rx)/(ox-rx));
 p[0]+= (faceInverse(dx,rx,ox,sx)-dx)*ay;
 p[1]+= (faceInverse(dy,ry,oy,sy)-dy)*ax;
}
function clayFaceFrames(scene,im,kind){
 const profile=FACE_RIGS[kind];if(!profile)return null;
 const name='clayface-'+kind,src=im.frame,source=im.texture.getSourceImage(src.sourceIndex||0),w=src.cutWidth,h=src.cutHeight;
 const keys={};if(scene.textures.exists(name+'-rest')){for(const mood of Object.keys(MOODS))for(const blink of [0,1])keys[mood+blink]=name+'-'+mood+(blink?'-blink':'');return keys}
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(source,src.cutX,src.cutY,w,h,0,0,w,h);const data=ctx.getImageData(0,0,w,h);
 for(const [mood,[sy,sx]] of Object.entries(MOODS))for(const blink of [0,1]){
  const key=name+'-'+mood+(blink?'-blink':'');keys[mood+blink]=key;
  const c=document.createElement('canvas');c.width=w;c.height=h;const cc=c.getContext('2d'),out=cc.createImageData(w,h);
  // A local inverse transform retains skin texture and shadows around the original mouth.
  // Pixels far from a feature are copied byte-for-byte, keeping the original silhouette.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=[x,y];faceWarp(p,x,y,profile.mouth,sx,sy);
   if(blink)for(const eye of profile.eyes)faceWarp(p,x,y,eye,1.05,.12);
   const i=(y*w+x)*4,px=Math.max(0,Math.min(w-1,p[0])),py=Math.max(0,Math.min(h-1,p[1]));
   const ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy;
   const j=(iy*w+ix)*4,k=(iy*w+Math.min(w-1,ix+1))*4,l=(Math.min(h-1,iy+1)*w+ix)*4,m=(Math.min(h-1,iy+1)*w+Math.min(w-1,ix+1))*4;
   for(let q=0;q<4;q++)out.data[i+q]=Math.round((data.data[j+q]*(1-fx)+data.data[k+q]*fx)*(1-fy)+(data.data[l+q]*(1-fx)+data.data[m+q]*fx)*fy);
  }
  cc.putImageData(out,0,0);scene.textures.addCanvas(key,c)
 }
 return keys
}
/* Existing recording amplitude, sampled every 50 ms. Generated from the project's
   own audio files; silence maps to a closed mouth, not timer-based fake speech. */
const SPEECH_ENVELOPES={"阿":[0,0,0,0,6,9,9,9,8,7,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"哥":[0,0,0,0,0,8,9,8,7,6,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"妈":[0,0,0,0,7,9,9,8,6,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"子":[0,0,0,0,0,3,7,9,8,8,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]};
const oldClayIcon=PinyinScene.prototype.icon;
const oldClayClear=PinyinScene.prototype.clear;
const oldClayHear=PinyinScene.prototype.hear;
Object.assign(PinyinScene.prototype,{
 clear(){oldClayClear.call(this);this.exampleIllustrations=[]},
 icon(x,y,v,size=60){
  const im=oldClayIcon.call(this,x,y,v,size);
  if(im&&CLAY_LIVING.has(v)){
   this.rigIllustration(im,v);
   (this.exampleIllustrations||(this.exampleIllustrations=[])).push(im);
  }
  return im
 },
 rigIllustration(im,v){
  if(!im||im.clayMotion)return im;
  const scene=this,kind=FACE_KIND[v],frames=kind?clayFaceFrames(this,im,kind):null;
  const base={x:im.x,y:im.y,sx:im.scaleX,sy:im.scaleY,angle:im.angle},rig={frames,v,base,t0:performance.now(),phase:Math.random()*6,activeVoice:null,reactAt:-9999,last:null};
  im.clayMotion=rig;
  const setMood=(mood,blink)=>{const k=frames?.[mood+(blink?1:0)];if(k&&rig.last!==k){im.setTexture(k);rig.last=k}};
  setMood('rest',false);
  const step=()=>{
   if(!im.active)return;
   const now=performance.now(),t=(now-rig.t0),voice=rig.activeVoice;
   let talking=false,level=0;
   if(voice){
    const a=voice.audio,active=a&&playing===a&&!a.paused&&!a.ended;
    if(active){
     talking=true;
     const envelope=SPEECH_ENVELOPES[voice.word],idx=Math.floor(a.currentTime/.05);
     level=envelope?envelope[idx]||0:Math.round(4+4*Math.sin(a.currentTime*22)**2);
    }else if(tts&&speechSynthesis.speaking&&now-voice.requested<6000){talking=true;level=Math.round(4+4*Math.sin((now-voice.requested)/80)**2)}
    else if(now-voice.requested>1400||(a?.ended)){rig.activeVoice=null}
   }
   const blink=!scene.reduce&&((t+rig.phase*320)%3470<135);
   let mood='rest';
   if(talking&&level>1){
    const p=voice.py.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    mood=level<5?'small':/[ouwü]/.test(p)?'round':/[i]/.test(p)?'smile':'wide';
   }
   if(frames)setMood(mood,blink);
   if(scene.reduce)return;
   const dt=now-rig.reactAt,impulse=dt<760?Math.sin(Math.PI*dt/760):0;
   const idle=Math.sin(t/560+rig.phase),talk=talking&&level>1?level/9:0;
   const swim=CLAY_SWIM.has(v),fly=CLAY_FLY.has(v),sway=swim?Math.sin(t/520)*4:0;
   im.setPosition(base.x+sway+(swim?10*impulse:0),base.y-2.4*idle-(fly?14:8)*impulse-2*talk);
   im.setScale(base.sx*(1+.013*idle+.035*impulse),base.sy*(1-.013*idle+.035*impulse+.015*talk));
   im.setAngle(base.angle+Math.sin(t/820+rig.phase)*1.2+(swim?4:2)*Math.sin(dt/115)*impulse);
  };
  // Owned by the scene: clear() stops all timers before removing game objects.
  this.time.addEvent({delay:50,loop:true,callback:step});
  return im
 },
 animateIllustration(im,word,py=''){
  if(!im?.active)return;
  if(!im.clayMotion){
   // Objects such as clothes, fruit and tools get a brief tactile response on point-read.
   if(!this.reduce){const sx=im.scaleX,sy=im.scaleY;this.tweens.killTweensOf(im);this.tweens.add({targets:im,scaleX:sx*1.07,scaleY:sy*1.07,angle:4,duration:180,yoyo:true,ease:'Sine.easeInOut'})}
   return
  }
  const rig=im.clayMotion;rig.reactAt=performance.now();rig.activeVoice={word,py,audio:playing,requested:rig.reactAt};
 },
 hear(){
  // Guided lessons choose an exact illustration in their own hearOverride.
  if(this.hearOverride)return oldClayHear.call(this);
  const result=oldClayHear.call(this);
  const candidates=(this.exampleIllustrations||[]).filter(x=>x.active);
  if(candidates.length===1&&this.audioTarget)this.animateIllustration(candidates[0],this.audioTarget,'');
  return result
 }
});
