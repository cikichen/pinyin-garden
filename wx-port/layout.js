'use strict';
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const rect=(x,y,w,h)=>({x,y,w,h});
module.exports=function layout(i,menu){
 const w=i.windowWidth||i.screenWidth,h=i.windowHeight||i.screenHeight,d=Math.min(2,i.pixelRatio||1);
 const safe=i.safeArea||{top:0,bottom:h,left:0,right:w};
 const top=clamp(Math.max(safe.top||0,menu?.bottom||0)+6,6,h-180);
 const bottom=clamp(safe.bottom||h,top+150,h)-7;
 const left=(safe.left||0)+6,right=(safe.right||w)-6,innerW=right-left,availableH=bottom-top;
 const headH=34,gap=7,stageY=top+headH+gap;
 const side=innerW>availableH*1.13&&innerW>=540;
 let x,y=stageY,ww,hh,footer;
 if(side){
  const panelW=clamp(innerW*.33,190,330);
  const stageH=availableH-headH-gap;
  ww=Math.min(innerW-panelW-gap,stageH*700/760);hh=ww*760/700;
  x=left+(innerW-ww-panelW-gap)/2;y=stageY+(stageH-hh)/2;
  footer=rect(x+ww+gap,stageY,panelW,stageH);
 }else{
  const footerMin=availableH>620?132:availableH>365?122:104;
  const maxStageH=Math.max(72,availableH-headH-gap*2-footerMin);
  ww=Math.min(innerW,maxStageH*700/760);
  // Tall handsets benefit from a modest vertical expansion (never more than 20%).
  hh=Math.min(maxStageH,ww*760/700*1.20);
  x=left+(innerW-ww)/2;
  footer=rect(x,y+hh+gap,ww,bottom-y-hh-gap);
 }
 const headerW=side?ww+gap+footer.w:ww;
 const musicW=43,header={h:headH,cx:x+64+(headerW-128-musicW)/2,labelW:Math.max(48,headerW-140-musicW),back:rect(x,top,64,headH),stars:rect(x+headerW-64,top,64,headH),music:rect(x+headerW-64-musicW,top,musicW-4,headH)};
 const f=footer,pad=8,actionH=clamp(f.h*.255,34,52),actionY=f.y+f.h-actionH-pad;
 let coach,bubble,hear,restart;
 if(side){
  const av=clamp(f.h*.24,42,100),center=f.x+f.w/2;
  coach={avatar:rect(center-av/2,f.y+pad,av,av),titleX:center,titleY:f.y+pad+av+11,titleW:f.w-16};
  const by=coach.titleY+26, bh=Math.max(24,actionY-by-actionH-12);
  bubble={...rect(f.x+pad,by,f.w-2*pad,bh),font:15};
  hear=rect(f.x+pad,actionY-actionH-5,f.w-pad*2,actionH);restart=rect(f.x+pad,actionY,f.w-pad*2,actionH);
 }else{
  const rowH=clamp(f.h*.22,24,38),av=clamp(rowH+2,26,40);
  coach={avatar:rect(f.x+pad,f.y+3,av,av),titleX:f.x+pad+av+64,titleY:f.y+rowH/2+3,titleW:120};
  const by=f.y+rowH+5,bh=Math.max(22,actionY-by-4);
  bubble={...rect(f.x+pad,by,f.w-2*pad,bh),font:bh>=48?15:12};
  hear=rect(f.x+pad,actionY,(f.w-3*pad)/2,actionH);restart=rect(hear.x+hear.w+pad,actionY,hear.w,actionH);
 }
 return {x,y,w:ww,h:hh,w0:w,h0:h,d,top,bottom,header,footer,hear,restart,bubble,coach};
};
