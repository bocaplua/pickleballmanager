"""Generate offline UI catalogs. Only extracted source labels are transmitted.
Cached responses and placeholder verification make interrupted runs resumable.
"""
import concurrent.futures, hashlib, json, pathlib, re, subprocess, time, sys
ROOT=pathlib.Path(__file__).resolve().parents[2]
PIVOT=json.loads((ROOT/'dist/locales/en.json').read_text())
KEYS=json.loads((ROOT/'work/i18n/source.json').read_text())
CACHE=ROOT/'work/i18n/cache';CACHE.mkdir(parents=True,exist_ok=True)
LANGS=['en','zh-Hans','zh-Hant','ja','ko','th','hi','es','fr','de','pt','it','ru','ar','id','ms','tr','nl','sv','pl','uk']
def request(target,query):
 cache=CACHE/(hashlib.sha256((target+'\0'+('vi' if target=='en' else 'en')+'\0'+query).encode()).hexdigest()+'.json')
 if cache.exists():return json.loads(cache.read_text())
 for attempt in range(4):
  result=subprocess.run(['curl','--fail','--silent','--show-error','--max-time','45','--get','https://translate.googleapis.com/translate_a/single','--data-urlencode','client=gtx','--data-urlencode','sl='+('vi' if target=='en' else 'en'),'--data-urlencode','tl='+{'zh-Hans':'zh-CN','zh-Hant':'zh-TW'}.get(target,target),'--data-urlencode','dt=t','--data-urlencode','q='+query],capture_output=True,text=True)
  try:
   data=json.loads(result.stdout);text=''.join(x[0] for x in data[0] if x[0]);cache.write_text(json.dumps(text,ensure_ascii=False));return text
  except Exception:
   if attempt==3:raise RuntimeError(f'{target}: translation request failed: {result.stderr[:120]}')
   time.sleep(2**attempt)
def protect(text):
 slots=[]
 def sub(m):slots.append(m[0]);return f'__PH{len(slots)-1}__'
 return re.sub(r'\{\d+\}|Tourney',sub,text),slots
def restore(text,slots):
 for i,slot in enumerate(slots):text=re.sub(r'__\s*PH\s*'+str(i)+r'\s*__',lambda _:slot,text,flags=re.I)
 return text.strip()
def translate_batch(target,batch):
 protected=[protect(k if target=='en' else PIVOT[k]) for k in batch];query='\n'.join(f'__I{i:04d}__ {v[0]}' for i,v in enumerate(protected));result=request(target,query)
 parts=re.split(r'__\s*I\s*(\d{4})\s*__',result,flags=re.I);out={}
 if len(parts)==len(batch)*2+1:
  for i,k in enumerate(batch):
   if int(parts[2*i+1])!=i:break
   value=restore(parts[2*i+2],protected[i][1])
   if value and sorted(re.findall(r'\{\d+\}',k))==sorted(re.findall(r'\{\d+\}',value)) and not re.search(r'__PH|__I\d',value):out[k]=value
 for k in batch:
  if k not in out:
   value,slots=protect(k if target=='en' else PIVOT[k]);value=restore(request(target,value),slots)
   if not value or sorted(re.findall(r'\{\d+\}',k))!=sorted(re.findall(r'\{\d+\}',value)):raise RuntimeError(f'Invalid placeholders {target}: {k}')
   out[k]=value
 return out
def language(target):
 path=ROOT/f'dist/locales/{target}.json';messages=json.loads(path.read_text())
 missing=[k for k in KEYS if not messages.get(k)];batches=[];batch=[];size=0
 for k in missing:
  if size+len(k)>3200 and batch:batches.append(batch);batch=[];size=0
  batch.append(k);size+=len(k)+12
 if batch:batches.append(batch)
 print(f'{target}: {len(missing)} labels, {len(batches)} batches',flush=True)
 for i,batch in enumerate(batches):
  messages.update(translate_batch(target,batch));path.write_text(json.dumps(messages,ensure_ascii=False,indent=2)+'\n')
  if (i+1)%4==0:print(f'{target}: {i+1}/{len(batches)}',flush=True)
 print(f'{target}: complete ({len(messages)})',flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 futures={pool.submit(language,l):l for l in (sys.argv[1:] or LANGS)}
 for future in concurrent.futures.as_completed(futures):future.result()
