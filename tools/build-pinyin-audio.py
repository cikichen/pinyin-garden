"""Build dedicated instructional Pinyin audio using explicitly licensed sources.
Run from checkout with Python 3/numpy/ffmpeg. Only the known source recordings
are fetched. Audio attribution is in ASSET_LICENSES.md; manifest tracks source.
"""
import concurrent.futures, json, pathlib, urllib.request, subprocess, zipfile, io, time, numpy as np
root=pathlib.Path(__file__).resolve().parents[1]
out=root/'audio/pinyin';out.mkdir(exist_ok=True)
manifest=json.loads(subprocess.check_output(['node',str(root/'tools/pinyin-audio-manifest.cjs')]))
tmp=pathlib.Path('/tmp/pinyin-source');tmp.mkdir(exist_ok=True)
URL='https://language.moe.gov.tw/001/Upload/files/site_content/M0001/juyin/bopomofo_materials_20170213.zip'
CMN='https://raw.githubusercontent.com/hugolpz/audio-cmn/3b48e380c5eb5d23c1d3d815d52c182a812c81c8/64k/syllabs/'
def get(url,p):
 if p.exists() and p.stat().st_size>500:return p.read_bytes()
 for i in range(3):
  try:
   with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'PinyinGarden educational asset build'}),timeout=25) as r:data=r.read()
   if len(data)<500:raise ValueError('empty')
   p.write_bytes(data);return data
  except Exception:
   if i==2:raise
   time.sleep(i+1)
z=zipfile.ZipFile(io.BytesIO(get(URL,tmp/'bopomofo.zip')))
symbols=dict(zip('b p m f d t n l g k h j q x zh ch sh r z c s'.split(),range(1,22)))
symbols.update({'y':35,'w':36})
finals={'a':22,'o':23,'e':24,'i':35,'u':36,'v':37,'ai':26,'ei':27,'ao':28,'ou':29,'er':34,'an':30,'en':31,'ang':32,'eng':33}
ortho={'ui':'wei1','iu':'you1','ie':'ye1','ve':'yue1','in':'yin1','un':'wen1','vn':'yun1','ing':'ying1','ong':'hong1'}
refs={}
def pcm(data):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i','pipe:0','-ar','24000','-ac','1','-f','f32le','pipe:1'],input=data),dtype='<f4').copy()
def voiced_start(x):
 # Only used for ong: remove the initial /x/ frication from hōng/hóng.
 # Locate first sustained periodic vowel onset (50–500 Hz, 30ms windows).
 for st in range(0,len(x)-960,120):
  y=x[st:st+960]; y=y-y.mean();pow=np.dot(y,y)
  if pow<.002:continue
  ac=np.correlate(y,y,'full')[len(y)-1:]
  if np.max(ac[48:400])/max(ac[0],1e-9)>.67:
   return st+240
 raise ValueError('ong vowel onset not identified')
def convert(key):
 typ,name=key.split('-')[1:]
 if typ=='i' or (typ=='f' and name in finals):
  n=(symbols if typ=='i' else finals)[name];f=f'F{n}.WAV';data=z.read('audio/'+f);source={'source':'MOE bopomofo symbol recording','file':f,'license':'CC BY 4.0'}
 else:
  s=name if typ=='s' else 'hong'+name[-1] if name.startswith('ong') and len(name)>3 else ortho[name]
  # Source corpus writes ü with v (verified manifest below).
  f='cmn-'+s+'.mp3';local=tmp/'audio-cmn'/'64k'/'syllabs'/f;data=local.read_bytes() if local.exists() else get(CMN+f,tmp/f);source={'source':'Audio-CMN syllable recording','file':f,'license':'CC BY-SA 4.0'}
 x=pcm(data)
 if typ=='f' and name.startswith('ong'):
  skip=voiced_start(x);x=x[skip:];source['adaptation']=f'removed onset /x/ at {skip/24000:.3f}s to isolate ong'
 hop=240;n=len(x)//hop;rms=np.sqrt(np.mean(x[:n*hop].reshape(n,hop)**2,axis=1));idx=np.where(rms>max(.0010,np.max(rms)*.016))[0]
 if not len(idx):raise ValueError(key+' no speech')
 st=max(0,idx[0]*hop-1200);en=min(len(x),(idx[-1]+1)*hop+1920);x=x[st:en]
 if len(x)<2400:raise ValueError(key+' too short')
 fade=min(120,len(x)//2);x[:fade]*=np.linspace(0,1,fade);x[-fade:]*=np.linspace(1,0,fade)
 maxamp=np.max(np.abs(x));x=x*min(4,.85/maxamp);x=np.pad(x,(720,1440))
 subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','32k',str(out/(key+'.mp3'))],input=x.astype('<f4').tobytes(),check=True)
 source['duration']=round(len(x)/24000,3);source['changes']='trim silence, peak normalize, encode MP3; initial clips are spoken pedagogical symbol names, not bare consonants'
 return key,source
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
 for key,source in pool.map(convert,manifest['keys']):refs[key]=source;print(key,source['file'],source['duration'],flush=True)
(out/'sources.json').write_text(json.dumps({'version':1,'files':refs},ensure_ascii=False,indent=2)+'\n')
subprocess.run(['node',str(root/'tools/pack-pinyin-audio.cjs')],check=True)
print('built',len(refs),'assets')
