# raw-sweep.js çıktısını crm-en.flat.json ile karşılaştırır → {new, chg}. Kullanım: python3 raw-process.py <klasör> <çıktı.json>
import json,re,glob,sys,collections
import os
IN,OUT=sys.argv[1],sys.argv[2];S=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","source")+"/"
en=json.load(open(S+"crm-en.flat.json"));tr=json.load(open(S+"crm-tr.flat.json"));ik=json.load(open(S+"instance-keys.json"))
frames={k for k in json.load(open(S+"frames.json")) if not k.startswith("_")}
have=collections.defaultdict(dict)
for k,v in en.items():
    i,_,q=k.partition("::");have[i][q]=v
shell_top={k.split(".")[0] for k in have["shell"]}
sub={}
for k in have["shell"]:
    p=k.split(".")
    for d in range(1,min(4,len(p)-1)):sub.setdefault(".".join(p[:d]),set()).add(p[d])
def pick(root,top):
    if root=="app":return "shell",""
    if "analytics-mount" in root:return "mlytics",""
    if "settings-mount" in root and "membership" in root:return "msettings",""
    best,sc=None,0
    for i,ks in ik.items():
        if i=="shell" or i in frames:continue
        s=set(ks);x=len(s&set(top))/max(len(s),len(top),1)
        if x>sc:best,sc=i,x
    if sc>=.6:return best,""
    if all(t in shell_top for t in top):return "shell",""
    b,bs=None,0
    for pre,kids in sub.items():
        x=len(set(top)&kids)/max(len(top),1)
        if x>bs:b,bs=pre,x
    return ("shell",b+".") if bs>=.8 else (None,"")
NOISE=re.compile(r"^(https?://\S+|[\w.-]+@[\w.-]+|[#\d\s.,:%/+\-()]+|[A-Z0-9_]+|[a-z0-9_.-]+)$")
norm=lambda s:re.sub(r"\s+"," ",re.sub(r"\{'(.)'\}",r"\1",s)).strip()
new,chg,unk,tot={}, {}, collections.Counter(),collections.Counter()
for f in sorted(glob.glob(os.path.join(IN,"*.json"))):
    if re.search(r"/(links|test)",f):continue
    d=json.load(open(f));i,pre=pick(d["root"],d["top"])
    if not i:unk[(d["root"][:40],",".join(d["top"][:6]),d["path"][-40:])]+=len(d["msgs"]);continue
    for k,v in d["msgs"].items():
        q=pre+k
        if not isinstance(v,str) or not v.strip() or NOISE.match(v.strip()) or not re.search(r"[A-Za-z]{2}",v):continue
        tot[i]+=1
        o=have[i].get(q)
        if o is None:new[f"{i}::{q}"]=v
        elif norm(o)!=norm(v):chg[f"{i}::{q}"]=v
print("toplam",dict(tot));print("yeni",collections.Counter(k.split("::")[0] for k in new));print("degisen",collections.Counter(k.split("::")[0] for k in chg));print("taninmayan",unk.most_common(12))
for k in list(chg)[:8]:print("~",k,"|",en[k][:70],"→",chg[k][:70])
json.dump({"new":new,"chg":chg},open(OUT,"w"),ensure_ascii=False,indent=1)
