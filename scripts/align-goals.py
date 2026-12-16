"""Align the actual MP3 segments to their displayed words using Wav2Vec2 CTC."""
import torch,torchaudio as ta,numpy as np,soundfile as sf,json,subprocess,re,unicodedata
from pathlib import Path
torch.set_num_threads(3)
device='cuda' if torch.cuda.is_available() else 'cpu'
bundle=ta.pipelines.WAV2VEC2_ASR_BASE_960H
model=ta.models.wav2vec2_model(**bundle._params)
state=torch.load('.local/regional-resume.pth',map_location='cpu',weights_only=True)
for key in ('aux.weight','aux.bias'):
    state[key]=state[key][[0]+list(range(4,32))]
model.load_state_dict(state)
model.eval().to(device)
letters=bundle.get_labels()
def align(scores,text):
    tokens=[0]
    owners=[-1]
    for i,w in enumerate(text.split()):
        chars=re.sub("[^A-Z']",'',unicodedata.normalize('NFD',w.upper().replace('’',"'")))
        if i:
            tokens.extend([1,0])
            owners.extend([-1,-1])
        for c in chars:
            tokens.extend([letters.index(c),0])
            owners.extend([i,-1])
    n=len(tokens)
    jumps=np.zeros(n,bool)
    jumps[2:]=(np.array(tokens[2:])!=0)&(np.array(tokens[2:])!=tokens[:-2])
    best=np.full(n,-np.inf)
    best[0]=0
    trace=[]
    for frame in scores:
        paths=np.stack([best,np.r_[-np.inf,best[:-1]],np.where(jumps,np.roll(best,2),-np.inf)])
        trace.append(paths.argmax(0))
        best=paths.max(0)+frame[tokens]
    j=n-2+int(best[-1]>best[-2])
    assert np.isfinite(best[j]),text
    spans=[[] for _ in text.split()]
    for k in reversed(range(len(trace))):
        if owners[j]>=0:spans[owners[j]].append(k)
        j-=trace[k][j]
    for i,v in enumerate(spans):
        if not v:spans[i]=[spans[i-1][0]+1 if i else 0]
    return [[v[-1]*20,(v[0]+1)*20] for v in spans]
plan=json.loads(subprocess.check_output(['node','scripts/goal-alignment-plan.cjs']))
existing=Path('public/goal-timing.json')
previous=json.loads(existing.read_text(encoding='utf8')) if existing.exists() else {}
output={k:previous[k] for k in plan if k in previous and previous[k][0]==plan[k][0]}
def load(key):
    path,ms=key.rsplit('@',1)
    end=plan[key][1]
    src='public/'+path
    rate=sf.info(src).samplerate
    x,_=sf.read(src,start=round(int(ms)*rate/1000),stop=round(end*rate/1000) if end else None,dtype='float32')
    if x.ndim>1:x=x.mean(1)
    return ta.functional.resample(torch.from_numpy(x),rate,16000)
keys=[k for k in plan if k not in output]
with torch.inference_mode():
    for start in range(0,len(keys),8):
        group=keys[start:start+8]
        waves=[load(k) for k in group]
        xx=torch.nn.utils.rnn.pad_sequence(waves,batch_first=True)
        pred,lens=model(xx.to(device),torch.tensor(list(map(len,waves)),device=device))
        for key,scores,length in zip(group,pred.log_softmax(-1).cpu().numpy(),lens.tolist()):
            text=plan[key][0]
            output[key]=[text,align(scores[:length],text)]
        if start%80==0:print(start,len(keys),flush=True)
Path('public/goal-timing.json').write_text(json.dumps(output,separators=(',',':')),encoding='utf8')
