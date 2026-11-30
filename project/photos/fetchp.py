import json,os,re,sys,time,urllib.request,urllib.parse,urllib.error
UA={"User-Agent":"video-research-bot/1.0 (educational use)"}
OUT="film/public/photos"; CR="project/photos/credits.json"
cred=json.load(open(CR)) if os.path.exists(CR) else {}
def get(u,tries=12):
    u=u.replace("https://thumb.wikimedia.org/","https://upload.wikimedia.org/")
    for i in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read()
        except urllib.error.HTTPError as e:
            w=int(e.headers.get("retry-after","20"))+5; print("  429/err",e.code,"wait",w,flush=True); time.sleep(min(w,90))
    raise SystemExit("giving up "+u)
for line in open("project/photos/final.txt"):
    if "|" not in line: continue
    name,title=[x.strip() for x in line.split("|",1)]
    if os.path.exists(f"{OUT}/{name}") and name in cred: continue
    p={"action":"query","format":"json","titles":title,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":1600}
    d=json.loads(get("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(p)))
    ii=next(iter(d["query"]["pages"].values()))["imageinfo"][0]; m=ii["extmetadata"]
    lic=m.get("LicenseShortName",{}).get("value",""); art=re.sub("<[^>]+>","",m.get("Artist",{}).get("value","")).strip()
    open(f"{OUT}/{name}","wb").write(get(ii.get("thumburl") or ii["url"]))
    cred[name]={"title":title,"author":art,"license":lic,"page":ii.get("descriptionurl")}; json.dump(cred,open(CR,"w"),ensure_ascii=False,indent=1)
    print("OK",name,lic,art[:40],flush=True); time.sleep(4)
print("DONE")
