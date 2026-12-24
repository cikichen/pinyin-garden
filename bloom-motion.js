'use strict';
// Shared, deterministic garden animation; both engines use the same time-based poses.
// Scale values are relative to the sprite size, and roots remain fixed in the soil.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.BloomMotion=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const ease=t=>1-Math.pow(1-clamp(t),3);
 function flower(t,tap=-Infinity,reduced=false){
  if(reduced)return {sx:1,sy:1,angle:0};
  const grow=.12+.88*ease(t/510),settle=clamp((t-440)/450);
  const idle=Math.sin(t/360)*settle,age=t-tap;
  const bounce=age>=0&&age<930?Math.sin(age/93)*Math.pow(1-age/930,1.5):0;
  return {sx:grow*(1+.024*idle-.075*bounce),sy:grow*(1-.019*idle+.085*bounce),angle:idle*3.2+bounce*11};
 }
 function rabbit(t,tap=-Infinity,reduced=false){
  if(reduced)return {frame:'cheer',lift:0,sx:1,sy:1};
  const age=t-tap,manual=age>=0&&age<1000;
  // Celebrate once on entry, then occasionally hop; tapping restarts the celebration.
  const cycle=t>=2700?(t-2700)%5700:Infinity;
  const h=manual?age:t<1000?t:cycle,active=h<1000;
  if(active){
   const height=manual||t<1000?38:23,p=clamp(h/680);
   const lift=h<680?Math.sin(p*Math.PI)*height:0;
   const landing=h>=680&&h<810?Math.sin((h-680)/130*Math.PI):0;
   const frame=h<120?'land':h<440?'hop':h<680?'cheer':h<810?'land':'ready';
   return {frame,lift,sx:1+.13*landing,sy:1-.14*landing};
  }
  const breath=Math.sin(t/350);
  return {frame:'ready',lift:0,sx:1+breath*.018,sy:1-breath*.022};
 }
 return {flower,rabbit};
});
