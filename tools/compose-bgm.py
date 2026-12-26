"""Three original, instrumental loop scores for Pinyin Garden.
No samples, recordings or existing melodies are used. Ships short stereo MP3s.
Designed for low-volume playback away from explicit pronunciation/recording.
"""
import math,subprocess,pathlib,numpy as np
SR=32000
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'bgm';OUT.mkdir(exist_ok=True)
rng=np.random.default_rng(3172026)
def freq(m):return 440*2**((m-69)/12)
def tune(seq): # note/rest rows: (relative beat, midi, length)
 return seq
# Each of these phrases is newly composed for this game.
GARDEN=[
 [(0,76,.7),(1,79,.65),(1.75,81,.85),(3,79,.7)],
 [(0,74,.8),(1.25,77,.65),(2,79,.85),(3.25,76,.6)],
 [(0,72,.75),(1,76,.65),(2,79,1.1)],
 [(0,74,.8),(1.5,71,.65),(2.5,74,.8),(3.5,76,.35)],
 [(0,77,.75),(1,81,.8),(2.5,84,.7),(3.5,81,.35)],
 [(0,79,1),(1.5,76,.75),(2.5,74,1.05)],
 [(0,76,.8),(1,74,.65),(2,72,.9),(3.25,74,.55)],
 [(0,76,.9),(1.5,79,.65),(2.5,72,1.15)],
 [(0,79,.7),(1,76,.7),(1.75,74,.7),(3,76,.7)],
 [(0,77,.8),(1.5,81,.7),(2.5,79,.85)],
 [(0,76,.75),(1,72,.75),(2.25,74,1.25)],
 [(0,71,.7),(1.5,74,.7),(2.5,76,.7),(3.5,77,.35)],
 [(0,81,.85),(1.5,79,.7),(2.5,76,1)],
 [(0,77,.7),(1.25,74,.65),(2,72,.85)],
 [(0,74,.75),(1,77,.75),(2.5,79,.9)],
 [(0,76,.7),(1,74,.65),(2,72,1.25)],
]
ADVENTURE=[
 [(0,78,.45),(.75,81,.45),(1.5,83,.45),(2.5,81,.5),(3.25,78,.45)],
 [(0,76,.5),(.75,79,.45),(1.5,81,.5),(2.5,79,.55)],
 [(0,77,.5),(1,81,.45),(1.75,84,.75),(3,81,.65)],
 [(0,76,.5),(.75,74,.5),(1.5,73,.55),(2.5,76,.5),(3.25,78,.4)],
 [(0,81,.55),(.75,83,.45),(1.5,85,.75),(2.75,81,.6)],
 [(0,79,.5),(1,76,.5),(1.75,74,.7),(3,76,.65)],
 [(0,78,.6),(.75,81,.5),(1.75,78,.5),(2.5,76,.5),(3.3,74,.4)],
 [(0,73,.5),(1,76,.6),(2,74,1.2)],
 [(0,74,.45),(.75,78,.45),(1.5,81,.65),(2.5,83,.75)],
 [(0,79,.55),(1,76,.5),(1.75,79,.7),(3,81,.5)],
 [(0,78,.6),(1,81,.6),(2.25,85,.65),(3.25,83,.5)],
 [(0,81,.6),(.9,78,.55),(1.75,76,.55),(2.75,73,.65)],
 [(0,79,.55),(1,83,.5),(1.75,86,.65),(3,83,.6)],
 [(0,81,.55),(1,78,.5),(1.75,74,.55),(3,76,.6)],
 [(0,79,.6),(1.5,76,.5),(2.25,73,.55),(3.25,76,.45)],
 [(0,78,.6),(1,76,.5),(2,74,1.2)],
]
REWARD=[
 [(0,77,.65),(.9,81,.65),(1.8,84,1.1),(3.25,81,.55)],
 [(0,82,.8),(1.25,79,.7),(2.25,77,1.1)],
 [(0,76,.7),(1,79,.7),(2,84,.85),(3.25,79,.55)],
 [(0,81,.9),(1.5,77,.75),(2.75,74,.9)],
 [(0,79,.8),(1,82,.65),(2,86,1),(3.25,82,.45)],
 [(0,81,.8),(1.25,77,.7),(2.5,76,1)],
 [(0,79,.7),(1.25,82,.65),(2.5,84,.8)],
 [(0,81,.85),(1.5,79,.7),(2.5,77,1.3)]
]
CH={
 'garden':[(48,60,64,67),(55,59,62,65),(57,60,64,67),(55,59,62,65),(53,60,65,69),(48,60,64,67),(50,57,62,65),(55,59,62,67),(48,60,64,67),(53,60,65,69),(57,60,64,67),(55,59,62,67),(53,60,65,69),(50,57,62,65),(55,59,62,65),(48,60,64,67)],
 'adventure':[(50,62,66,69),(55,59,62,67),(53,57,60,65),(57,61,64,67),(59,62,66,69),(55,62,67,71),(50,62,66,69),(57,61,64,69),(50,62,66,69),(55,59,62,67),(54,61,66,69),(57,61,64,69),(55,62,67,71),(50,62,66,69),(57,61,64,67),(50,62,66,69)],
 'reward':[(53,60,65,69),(58,62,65,70),(48,60,64,67),(50,57,62,65),(55,62,67,70),(53,60,65,69),(48,60,64,70),(53,60,65,69)]
}
def envelope(t,d,a,r):return np.minimum(1,t/a)*np.clip((d-t)/r,0,1)
def instrument(m,d,kind):
 t=np.arange(max(1,int(d*SR)))/SR;f=freq(m);ph=2*np.pi*f*t
 if kind=='marimba':
  sig=(np.sin(ph)+.27*np.sin(4*ph+.15)*np.exp(-t*7)+.09*np.sin(9.1*ph)*np.exp(-t*19))*np.exp(-t*2.5)
  sig*=envelope(t,d,.012,.10)
 elif kind=='pluck':
  sig=(np.sin(ph+.54*np.exp(-t*8)*np.sin(2*ph))+.2*np.sin(2*ph+.2)+.05*np.sin(3*ph))*np.exp(-t*4.3)*envelope(t,d,.009,.06)
 elif kind=='bell':
  sig=(np.sin(ph)+.16*np.sin(2.01*ph)*np.exp(-t*4)+.06*np.sin(3.99*ph)*np.exp(-t*8))*np.exp(-t*2.0)*envelope(t,d,.009,.13)
 elif kind=='pad':
  sig=(np.sin(ph)+.13*np.sin(2*ph)+.07*np.sin(ph*1.003))*envelope(t,d,.22,.32)*(.92+.08*np.sin(2*np.pi*.7*t))
 else:
  sig=(np.sin(ph)+.14*np.sin(2*ph)+.04*np.sin(3*ph))*np.exp(-t*1.4)*envelope(t,d,.024,.12)
 return sig
def compose(label,bpm,mel):
 beat=60/bpm;bars=len(mel);N=round(bars*4*beat*SR);buf=np.zeros((N,2),dtype=np.float64)
 def add(start,sig,amp,pan):
  st=round(start*SR);idx=(st+np.arange(len(sig)))%N;p=(pan+1)*np.pi/4
  buf[idx,0]+=sig*amp*np.cos(p);buf[idx,1]+=sig*amp*np.sin(p)
 for bar,(phrase,notes) in enumerate(zip(mel,CH[label])):
  time=bar*4*beat;root,*triad=notes
  for off,m,d in phrase:
   ins='bell' if label=='reward' else 'marimba' if label=='garden' else 'pluck'
   add(time+off*beat,instrument(m,d*beat,ins),.22,-.14)
   if label=='reward' and off in (0,2,2.5):add(time+(off+.06)*beat,instrument(m+12,d*beat*.7,'bell'),.045,.45)
  for off in (0,2) if label!='adventure' else (0,1.5,3):
   add(time+off*beat,instrument(root,beat*.9,'bass'),.13,-.1)
  patterns=[0,1.5,2.5] if label!='adventure' else [.5,1,2,2.5,3.5]
  for j,off in enumerate(patterns):
   m=triad[(j+bar)%3];add(time+off*beat,instrument(m,beat*.52,'pluck'),.088,.38)
  for j,m in enumerate(triad):add(time,instrument(m,beat*3.94,'pad'),.028,(-.35+j*.35))
  # Very soft brushed shaker, only on adventure. No hard transient or busy drums.
  if label=='adventure':
   for off in (.5,1.5,2.5,3.5):
    t=np.arange(round(.085*SR))/SR;white=rng.normal(0,1,len(t));sh=np.diff(np.r_[0,white]);sh=sh/np.max(np.abs(sh))*np.exp(-t*44)*envelope(t,.085,.005,.018);add(time+off*beat,sh,.026,.35)
 # Circular stereo ambience means no sudden reverb cut at loop boundary.
 dry=buf.copy()
 for delay,vol in [(.042,.10),(.079,.07),(.125,.04),(.193,.026)]:
  buf+=np.roll(dry[:,::-1],round(delay*SR),axis=0)*vol
 # Quiet source level regardless of mobile HTML volume support.
 rms=np.sqrt(np.mean(buf**2));buf*=.047/max(rms,1e-12)
 peak=np.max(np.abs(buf));buf*=min(1,.40/peak)
 out=OUT/(label+'.mp3')
 subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0','-c:a','libmp3lame','-b:a','56k','-metadata','title='+{'garden':'晨光花径','adventure':'小兔探险','reward':'星星收获'}[label],str(out)],input=buf.astype('<f4').tobytes(),check=True)
 print(label,round(N/SR,3),out.stat().st_size, 'rms',round(20*math.log10(np.sqrt(np.mean(buf**2))),1),'peak',round(20*math.log10(np.max(np.abs(buf))),1))
compose('garden',96,GARDEN);compose('adventure',112,ADVENTURE);compose('reward',104,REWARD)
