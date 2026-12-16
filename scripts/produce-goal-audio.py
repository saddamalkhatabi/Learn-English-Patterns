"""Build goal clips with the local Kokoro voices. Run from the project root."""
from concurrent.futures import ThreadPoolExecutor
import os
import hashlib, json, subprocess
from pathlib import Path
import numpy as np
import onnxruntime as ort
import soundfile as sf
import torch
from misaki.en import G2P
from misaki.espeak import EspeakFallback

assets = Path('.local/reference-kokoro')
cache = Path('.local/goal-clips')
cache.mkdir(exist_ok=True)
rows = json.loads(subprocess.check_output(['node','-e',"""const a=require('./public/goal-library'); console.log(JSON.stringify(a.collect([],[])))"""]))
options = ort.SessionOptions()
options.intra_op_num_threads = 1
session = ort.InferenceSession(str(assets/'kokoro-v1.0.int8.onnx'), sess_options=options, providers=['CPUExecutionProvider'])
vocab = json.loads((assets/'config.json').read_text(encoding='utf8'))['vocab']
voices = {v:torch.load(assets/(v+'.pt'),map_location='cpu',weights_only=True).numpy() for v in ['am_adam','af_bella']}
g2p = G2P(fallback=EspeakFallback(british=False))
manifest = {}
# Finish the transfer questions first. Check the cache again before each inference.
def make(job):
    i,row,phase = job
    for role,text in [('sentence',row['en']),('purpose',row['practicePurpose']['en']),('recall',row['goalRecall']['en'])]:
        if (role=='recall') != (phase==0): continue
        for voice,style in voices.items():
            key = hashlib.sha256((voice+'|'+text).encode()).hexdigest()[:20]
            dest = cache/(key+'.mp3')
            if not dest.exists():
                phonemes = g2p(text)[0]
                tokens = [vocab[p] for p in phonemes if p in vocab]
                assert 0 < len(tokens) < 510 and '❓' not in phonemes, text
                y = session.run(None,{'tokens':np.array([[0,*tokens,0]],np.int64),
                    'style':style[len(tokens)-1].reshape(1,256),'speed':np.array([.96],np.float32)})[0].reshape(-1).copy()
                assert np.isfinite(y).all() and np.max(np.abs(y))>.03, text
                y *= min(1,.95/np.max(np.abs(y)))
                y[:288] *= np.linspace(0,1,288)
                y[-288:] *= np.linspace(1,0,288)
                sf.write(cache/(key+str(os.getpid())+str(i)+'.tmp.mp3'),y,24000,compression_level=.55)
                (cache/(key+str(os.getpid())+str(i)+'.tmp.mp3')).replace(dest)
            data = dest.read_bytes()
            audio,sr = sf.read(dest)
            assert sr==24000 and .45<len(audio)/sr<20 and np.sqrt(np.mean(audio**2))>.004, text
            sha = hashlib.sha256(data).hexdigest()
            path = 'assets/audio/goals/'+sha[:20]+'.mp3'
            target = Path('public')/path
            target.parent.mkdir(exist_ok=True)
            if not target.exists(): target.write_bytes(data)
            manifest.setdefault(row['id'],{}).setdefault(role,{})['male' if voice=='am_adam' else 'female'] = dict(text=text,voice_id=voice,path=path,sha256=sha,duration_ms=round(len(audio)/24))
    print(phase,i+1,len(rows),row['id'],flush=True)
with ThreadPoolExecutor(max_workers=4) as pool:
    for phase in [0,1]:
        list(pool.map(make,[(i,row,phase) for i,row in reversed(list(enumerate(rows)))]))
Path('public/goal-audio.json').write_text(json.dumps(manifest,ensure_ascii=False,sort_keys=True,separators=(',',':'))+'\n',encoding='utf8')
