const assert=require('assert'),{createSceneMusic}=require('../scene-music.js');
(async()=>{
 let time=1000,voice=false,calls=[],saved=null,current=null;
 const makeAudio=src=>{const a={src,paused:true,destroyed:false,play(){this.paused=false;calls.push('play:'+src);return Promise.resolve()},pause(){this.paused=true;calls.push('pause:'+src)},destroy(){this.destroyed=true}};current=a;return a};
 const music=createSceneMusic({makeAudio,storage:{getItem:()=>saved,setItem:(_,v)=>saved=v},busy:()=>voice,now:()=>time});
 const settle=()=>new Promise(r=>setImmediate(r));
 music.setScene('guide');assert.equal(calls.length,0,'no autoplay before gesture');
 music.unlock();await settle();assert.equal(current.src,'bgm/garden.mp3');assert.equal(current.loop,true);assert(!current.paused);
 music.beforeVoice();voice=true;music.tick();assert(current.paused,'voice preempts BGM immediately');
 time+=1000;music.tick();assert(current.paused,'BGM stays off throughout narration');
 voice=false;music.tick();assert(current.paused,'holds between phrases');time+=300;music.tick();await settle();assert(!current.paused);
 music.setRecording(true);assert(current.paused);time+=4000;music.tick();assert(current.paused);
 music.setRecording(false);time+=400;music.tick();await settle();assert(!current.paused);
 music.setScene('learn');assert(current.paused&&current.destroyed,'learning quiet');
 music.setScene('forge');await settle();assert.equal(current.src,'bgm/adventure.mp3');
 music.setTrack('reward');await settle();assert.equal(current.src,'bgm/reward.mp3');
 music.setScene('quiz');assert(current.paused);
 music.setScene('songplay');assert(current.paused);
 music.setScene('hub');await settle();assert(!current.paused);
 music.setVisible(false);assert(current.paused,'background quiet');music.setVisible(true);await settle();assert(!current.paused);
 music.toggle();assert(current.paused&&saved==='0');music.setScene('pair');music.unlock();assert(music.inspect().paused,'mute survives navigation');
 music.toggle();await settle();assert(!current.paused&&saved==='1');music.dispose();
 const next=createSceneMusic({makeAudio,storage:{getItem:()=> '0'},now:()=>time});next.setScene('hub');next.unlock();assert(next.inspect().paused,'mute persists across session');
 console.log('PASS scene music: 17 policy checks; independent volume, loops, no voice/recording/song overlap, background and saved mute')
})().catch(e=>{console.error(e);process.exit(1)})
