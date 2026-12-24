'use strict';
const m=require('../bloom-motion'),assert=require('assert');
assert(m.flower(0).sy<.2);assert(m.flower(500).sy>.9);
assert(Math.abs(m.flower(1400).angle)>1);
assert(Math.abs(m.flower(2100,2000).angle)>Math.abs(m.flower(2100).angle));
assert(m.rabbit(320).lift>30);assert.equal(m.rabbit(320).frame,'hop');
assert.equal(m.rabbit(730).frame,'land');assert.equal(m.rabbit(1600).frame,'ready');
assert(m.rabbit(4400,4100).lift>25);
assert.equal(m.flower(250,0,true).angle,0);assert.equal(m.rabbit(250,0,true).lift,0);
for(let t=0;t<12000;t+=33){
 const f=m.flower(t,900),r=m.rabbit(t,900);
 assert(f.sx>0&&f.sy>0&&Math.abs(f.angle)<=15);
 assert(r.lift>=0&&r.lift<=38&&r.sx>.8&&r.sy>.8);
}
console.log('PASS flower growth, idle and tap sway, rabbit hop/land, repeat, motion bounds and reduced-motion poses');
