'use strict';
const assert=require('node:assert/strict'),layout=require('./layout');
const sizes=[[375,812,80,778],[390,844,85,810],[360,640,48,616],[320,568,40,548],[768,1024,50,1000],[1024,768,48,748],[844,390,40,370]];
for(const [w,h,t,b] of sizes){
 const l=layout({windowWidth:w,windowHeight:h,safeArea:{top:t,bottom:b,left:0,right:w}},{bottom:t});
 for(const q of [l.footer,l.hear,l.restart,l.bubble,l.header.back,l.header.stars]){
  assert(q.x>=0 && q.y>=0 && q.x+q.w<=w+.1 && q.y+q.h<=b+.1 && q.h>0);
 }
 assert(l.bubble.y+l.bubble.h<=l.hear.y+.1);
 assert(Math.abs(l.footer.y+l.footer.h-(b-7))<.1);
 assert(l.h<=l.w*760/700*1.20+.1);
 console.log(w+'x'+h,'game',Math.round(l.w),Math.round(l.h),'footer',Math.round(l.footer.h));
}
