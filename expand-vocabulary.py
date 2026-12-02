import csv,json,re,collections
from pathlib import Path
from categorization import classify,ORDER
p=Path('ielts-word-garden')
old=json.loads((p/'data/original-60.json').read_text(encoding='utf-8'))
seen={x[0] for x in old}; candidates=[]; ranks={}
with (p/'data/ecdict.csv').open(encoding='utf-8-sig',newline='') as f:
 for r in csv.DictReader(f):
  w=r['word']; rank=int(r['bnc'] or 0)
  if w in seen:ranks[w]=rank
  if w in seen or not re.fullmatch('[a-z]+(?:-[a-z]+)?',w) or not rank or not r['phonetic'] or not re.search('[\u4e00-\u9fff]',r['translation']): continue
  if '0:' in r['exchange']: continue
  candidates.append((rank,w,r))
candidates.sort(key=lambda x:(x[0],x[1]))
extra=[]
for rank,w,r in candidates:
 if w in seen: continue
 seen.add(w)
 lines=r['translation'].replace('\\r','').replace('\\n','\n').splitlines()
 useful=[s.strip() for s in lines if s.strip() and not s.startswith(('[','【'))]
 meaning='；'.join(useful[:4]) if useful else lines[0]
 overrides={'a':'art. 一（个）；用于辅音音素开头的词前','an':'art. 一（个）；用于元音音素开头的词前','the':'art. 这；那；定冠词，表示特指','can':'modal v. 能；会；可以；n. 罐；罐头','will':'aux. 将；愿意；n. 意志；遗嘱','may':'modal v. 可能；可以','must':'modal v. 必须；一定；n. 必须做的事','shall':'aux. 将要；用于提出建议或征求意见','should':'aux. 应该；应当','could':'aux. 能；可以；can 的过去式','would':'aux. 将会；愿意；will 的过去式','do':'v. 做；进行；aux. 用于疑问、否定或强调','be':'v. 是；存在；处于；aux. 用于构成进行时和被动语态','have':'v. 有；经历；aux. 用于构成完成时'}
 meaning=overrides.get(w,meaning)
 topic='基础高频' if rank<=1000 else '常用进阶' if rank<=2000 else '高频拓展'
 extra.append([w,'/'+r['phonetic'].strip('/')+'/',meaning,topic,'','',topic])
 if len(extra)==2940: break
assert len(extra)==2940
rows=old+extra
for row in rows:
 if len(row)<7:
  rank0=ranks.get(row[0],0)
  row.append('基础高频' if 0<rank0<=1000 else '常用进阶' if 1000<rank0<=2000 else '高频拓展')
 row[3]=classify(row[0],row[2])
report={topic:[row[0] for row in rows if row[3]==topic] for topic in ORDER if any(row[3]==topic for row in rows)}
(p/'data/category-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
(p/'data/words-3000.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
js=(p/'dist/app.js').read_text(encoding='utf-8')
js='const raw = '+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n'+js[js.index('const words='):]
(p/'dist/app.js').write_text(js,encoding='utf-8')
print(json.dumps({'total':len(rows),'unique':len(seen),'new_rank_max':candidates[0][0] if not extra else rank,'groups':dict(collections.Counter(x[3] for x in rows)),'sample':extra[:5]},ensure_ascii=True))

html=(p/'dist/index.html').read_text(encoding='utf-8')
(p/'雅思单词背诵.html').write_text(html.replace('<script src="app.js"></script>','<script>\n'+js.replace('</script','<\\/script')+'\n</script>'),encoding='utf-8')
