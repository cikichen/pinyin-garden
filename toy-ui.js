'use strict';
/* Tactile game HUD: licensed clay signboards and controls, pressed-state motion.
   The learning letter glyphs still use the original educational Pinyin font. */
const STORY_UI='game-art/storybook/ui/';
const v8Preload=PinyinScene.prototype.preload,v8Icon=PinyinScene.prototype.icon;
Object.assign(PinyinScene.prototype,{
 preload(){v8Preload.call(this);this.load.atlas('storybook-ui',STORY_UI+'controls.webp',STORY_UI+'controls.json')},
 toyArt(x,y,key,w,h=w,stretch=false){
  if(!this.textures.exists('storybook-ui')||!this.textures.get('storybook-ui').has(key))return null;
  const art=this.add.image(x,y,'storybook-ui',key);
  return stretch?art.setDisplaySize(w,h):art.setScale(Math.min(w/art.width,h/art.height));
 },
 // Render our own transparent glyph textures, avoiding Phaser Text's occasional opaque
 // black blocks on Canvas while retaining the update methods used by live gameplay.
 paintText(x,y,value,size,color,style={}){
  const scene=this,spec={value:String(value),size:parseFloat(size)||26,color,fontFamily:style.fontFamily||'"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',fontStyle:style.fontStyle||'bold',align:style.align||'center',wrap:style.wordWrap?.width||0,stroke:style.stroke||'',strokeThickness:style.strokeThickness||0,shadow:style.shadow||null};
  let obj=null,current=null;const render=()=>{
   const c=document.createElement('canvas'),probe=c.getContext('2d'),px=spec.size,font=spec.fontStyle+' '+px+'px '+spec.fontFamily;probe.font=font;
   const lines=[];for(const paragraph of spec.value.split('\n')){if(!spec.wrap){lines.push(paragraph);continue}let line='';for(const ch of paragraph){if(line&&probe.measureText(line+ch).width>spec.wrap){lines.push(line);line=ch}else line+=ch}lines.push(line)}
   const pad=Math.ceil((spec.strokeThickness||0)+5),width=Math.max(1,Math.ceil(Math.max(...lines.map(l=>probe.measureText(l).width))+pad*2)),lineHeight=Math.ceil(px*1.24),height=Math.max(1,lineHeight*lines.length+pad*2),res=2;
   c.width=width*res;c.height=height*res;const ctx=c.getContext('2d');ctx.scale(res,res);ctx.font=font;ctx.textAlign=spec.align;ctx.textBaseline='middle';ctx.fillStyle=spec.color;ctx.lineJoin='round';if(spec.stroke){ctx.strokeStyle=spec.stroke;ctx.lineWidth=spec.strokeThickness||1}
   if(spec.shadow){ctx.shadowColor=spec.shadow.color||'#0004';ctx.shadowOffsetX=spec.shadow.offsetX||0;ctx.shadowOffsetY=spec.shadow.offsetY||0;ctx.shadowBlur=spec.shadow.blur||0}
   const tx=spec.align==='left'?pad:spec.align==='right'?width-pad:width/2;lines.forEach((l,i)=>{const ty=pad+lineHeight*(i+.5);if(spec.stroke)ctx.strokeText(l,tx,ty);ctx.fillText(l,tx,ty)});
   const next='safe-glyph-'+scene.epoch+'-'+(scene._safeGlyphId=(scene._safeGlyphId||0)+1);scene.textures.addCanvas(next,c);
   if(!obj){obj=scene.add.image(x,y,next).setScale(1/res);obj.once('destroy',()=>{if(current&&scene.textures?.exists(current))scene.textures.remove(current)})}else{obj.setTexture(next).setScale(1/res);if(current&&scene.textures.exists(current))scene.textures.remove(current)}
   current=next;return obj;
  };render();
  obj.setText=v=>{const t=String(v);if(t!==spec.value){spec.value=t;render()}return obj};
  obj.setColor=v=>{if(v!==spec.color){spec.color=v;render()}return obj};
  obj.setFontSize=v=>{const n=parseFloat(v);if(n!==spec.size){spec.size=n;render()}return obj};
  return obj
 },
 text(x,y,s,size=26,color='#38584b',style={}){return this.paintText(x,y,s,size,color,style)},
 toyTitle(x,y,label,size,color='#70451e',bg){
  return this.paintText(x,y,label,size,color,{fontFamily:'StoryRound, "PingFang SC", "Microsoft YaHei", sans-serif',fontStyle:'normal'});
 },
 icon(x,y,v,size=60){
  if(v==='👧'||v==='👦'){const art=this.toyArt(x,y,v==='👧'?'girl':'boy',size*1.22,size*1.22);if(art)return art}
  return v8Icon.call(this,x,y,v,size)
 },
 plaqueLabel(x,y,label,size,color='#67421f',maxWidth=605,key='plaque-title'){
  // Draw the label onto a transparent texture. Avoid flat text-background rectangles.
  const c=document.createElement('canvas'),cc=c.getContext('2d');
  const font=n=>n+'px StoryRound, "PingFang SC", "Microsoft YaHei", sans-serif';
  cc.font=font(size);
  const measured=cc.measureText(String(label)).width;
  size=Math.max(14,Math.min(size,Math.floor(size*maxWidth/Math.max(measured,1))));
  const width=Math.min(maxWidth+10,Math.ceil(measured*size/Math.max(1,parseInt(cc.font)))+18);
  c.width=Math.max(30,width*2);c.height=Math.ceil((size*1.5+12)*2);
  const ctx=c.getContext('2d');ctx.scale(2,2);ctx.font=font(size);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(String(label),c.width/4,c.height/4);
  key='ui-label-'+this.epoch+'-'+key+'-'+(this._plaqueGlyphId=(this._plaqueGlyphId||0)+1);
  this.textures.addCanvas(key,c);const obj=this.add.image(x,y,key).setScale(.5);obj.once('destroy',()=>{if(this.textures?.exists(key))this.textures.remove(key)});return obj;
 },
 heading(t,sub){
  this.toyArt(350,79,'plaque',660,108,true);
  this.plaqueLabel(350,60,t,41,'#66401f',610,'title');
  if(sub)this.plaqueLabel(350,100,sub,24,'#654e32',604,'subtitle')
 },
 btn(x,y,w,h,label,cb,fill=0x5aa477,fg='#fff',size=25){
  // Choose a matching clay pigment, and preserve the rounded caps of each wider sprite.
  const r=(fill>>16)&255,g=(fill>>8)&255,b=fill&255;
  const color=g>r+7&&g>b+4?'green':b>r+9&&b>g+8?(r>g-10?'purple':'blue'):r>g+10&&g>b+10?'gold':b>g?'purple':'green';
  const ratio=w/h,name=ratio>5.1?'wide':ratio>2.8?'mid':'short';
  const face=this.toyArt(0,-2,color+'-'+name,w,h+13,true);
  const button=this.add.container(x,y,face?[face]:[]);
  if(!face){const shape=this.add.graphics();shape.fillStyle(fill);shape.fillRoundedRect(-w/2,-h/2,w,h,Math.min(25,h/3));button.add(shape)}
  const sound=label.startsWith('🔊'),start=label.startsWith('▶')&&(/开始学习|继续学习|重新练习/.test(label));
  const clean=sound?label.replace(/^🔊\s*/,''):start?label.replace(/^▶\s*/,''):label;
  const iconSize=Math.min(h*.65,w*.23);const hasIcon=sound||start;
  const txt=this.paintText(hasIcon?iconSize*.32:0,-4,clean,size,'#fffdf4',{fontFamily:'StoryRound, "PingFang SC", "Microsoft YaHei", sans-serif',fontStyle:'normal',stroke:'#385031',strokeThickness:2.6,shadow:{offsetX:0,offsetY:3,color:'#37472d',blur:0}});
  if(hasIcon){const icon=this.toyArt(-Math.min(w*.34,(txt.displayWidth+iconSize)*.5+10),-4,sound?'icon-sound':'icon-play',iconSize,iconSize);if(icon)button.add(icon);else txt.x=0}
  button.add(txt);
  const zone=this.add.zone(x,y,w,h+12).setInteractive({useHandCursor:true});
  let down=false;
  const reset=()=>{down=false;button.setPosition(x,y).setScale(1)};
  zone.on('pointerdown',()=>{down=true;button.setPosition(x,y+5).setScale(.985,.94)});
  zone.on('pointerout',reset);
  zone.on('pointerup',()=>{if(!down||!zone.active)return;reset();if(!this.reduce){this.tweens.add({targets:button,scaleX:1.03,scaleY:1.03,duration:85,yoyo:true,ease:'Back.easeOut'});this.wait(100,()=>{if(zone.active)cb()})}else cb()});
  return {box:button,txt,zone}
 },
 tile(label,x,y,w=125,h=84,color=0xfff6df,stroke=0xcfae76){
  const board=this.toyArt(0,0,'letter-board',w,h,true);
  const txt=this.letter(0,-1,label,Math.min(52,Math.round(w*.83/Math.max(2,label.length*.72))),'#365b45');
  const c=this.add.container(x,y,board?[board,txt]:[txt]);c.setSize(w,h);c.setInteractive({useHandCursor:true});c.setDepth(5);c.arcadeLabel=label;c.arcadeText=txt;return c
 }
});
