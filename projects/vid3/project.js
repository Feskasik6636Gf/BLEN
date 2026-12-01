// Ролик «What if everyone could see your reputation number» — IYA2D
// Раскадровка собирается из shots.js (по фразам озвучки) + cast.js (герои и сцены).
const words=require('./words.json').words;
const P=require('./phrases.js')(words);
const {CH,SC}=require('./cast.js');const nc=()=>'#ffd24a';
const O=require('./shots.js');

const d=p=>p.t1-p.t0;
const NOABS=new Set([119,260]);
const ABS_NEXT=new Set();P.forEach((p,k)=>{if(k<P.length-1&&!NOABS.has(k)&&d(p)<1.15&&d(P[k+1])<=3.6&&!ABS_NEXT.has(k-1))ABS_NEXT.add(k);});
const ABS_PREV=new Set();
const SPLIT={};
const RANGES=[[0,2,'park'],[3,6,'piano'],[7,18,'home'],[19,22,'kitchen'],[23,23,'piano'],[24,26,'office'],[27,38,'home'],[39,40,'street'],[41,61,'park'],[62,68,'piano'],[69,69,'office'],[70,70,'beach'],[71,71,'office'],[72,73,'kitchen'],[74,75,'office'],[76,76,'gym'],[77,77,'kitchen'],[78,83,'office'],[84,95,'library'],[96,105,'park'],[106,109,'dance'],[110,121,'park'],[122,135,'street'],[136,144,'home'],[145,148,'harbor'],[149,160,'library'],[161,169,'desert'],[170,170,'bed'],[171,174,'home'],[175,184,'desert'],[185,190,'kitchen'],[191,194,'home'],[195,207,'bed'],[208,260,'kitchen'],[261,268,'home'],[269,273,'class'],[274,274,'home'],[275,292,'hosp'],[293,294,'piano'],[295,295,'hosp'],[296,301,'park']];
const sceneOf=k=>(RANGES.find(r=>k>=r[0]&&k<=r[1])||[0,0,'park'])[2];
// сквозной объект: счётчик навыков героя (неон над головой)
const BAL=[[0,null],[158,'1'],[182,'5'],[196,'12'],[207,'25'],[210,'42'],[693,'42'],[701,'20'],[705,'8'],[728,'1']];
const bal=t=>{let v=null;for(const [ts,vs] of BAL)if(t>=ts)v=vs;return v;};
const balCol=v=>+v>=20?'#ffd24a':'#46e08a';

// ---------- единицы раскадровки ----------
const units=[];let pend=null;
P.forEach((p,k)=>{
 if(ABS_NEXT.has(k)){pend=p.i0;return;}
 if(ABS_PREV.has(k))return;
 const w0=pend!=null?pend:p.i0;pend=null;
 if(SPLIT[k]){units.push({k,key:String(k),w:w0});units.push({k,key:k+'b',w:p.i0+SPLIT[k]});}
 else units.push({k,key:String(k),w:w0});
});
units.forEach((u,i)=>{
 const next=units[i+1];
 u.t0=i?words[u.w].start-2/30:0;
 u.t1=next?words[next.w].start-2/30:words[words.length-1].end+.6;
 u.dur=u.t1-u.t0;
});

// ---------- помощники ----------
const FALLBACK={hero:[-1.2,5.3],bar:[1.5,6.3],guy:[3,6],yoga:[-3.2,6.1],dentist:[1.7,6],landlord:[1.4,5.8],cop:[3,6.6],yeller:[-3,6.8],boy:[.9,7.2],mom:[2.2,5.8],jonah:[1.2,5.5],graham:[1.4,8.6],ruiz:[1.3,5.8],odette:[.4,9],boss:[1.3,5.9],farmer:[2.6,5.9],teller:[1.5,6.4],wom1:[2.2,5.4],man1:[-2.4,5.6],oldlady:[1.5,5.6],emp:[1.7,5.8]};
const ROLE_MOOD={hero:'worry',bar:'worry',guy:'tired',yoga:'angry',dentist:'joy',landlord:'joy',cop:'smug',yeller:'angry',boy:'joy',mom:'worry',jonah:'worry',graham:'smug',ruiz:'tired',odette:'joy',boss:'smug',farmer:'joy',teller:'tired',wom1:'worry',man1:'worry',oldlady:'joy',emp:'worry'};
const HERO_MOODS=['worry','shock','wow','smug','worry','sad'];
const HERO_GEST=['pocket','think','crossed','shrug','hips'];
const MV={w:['pull','push','panR','pull','panL','push','track'],m:['push','push','panL','pull','push','panR','track','push'],c:['push','push','pull','push','punch','push','hold','push','push','pull'],o:['push','pull']};
const cnt={w:0,m:0,c:0,o:0};
const strip=s=>s.replace(/^[^A-Za-z0-9$]+|[^A-Za-z0-9.?!']+$/g,'');
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
let uid=0;

function actorSpec(sc,id,ov,u,D,pl,focus){
 const base=(ov.at&&ov.at[id])||sc.at[id]||FALLBACK[id]||[0,6];
 const a={id,char:CH[id],at:[base[0],base[1]]};
 if(sc.flip&&sc.flip[id]&&!(ov.noflip&&ov.noflip.includes(id)))a.flip=true;
 const mv=ov.mv&&ov.mv[id];
 if(mv)a.moves=[{t0:.15,t1:Math.max(.8,D*.82),to:mv}];
 else if(pl==='w'&&id==='hero'&&!(ov.mv)){const dx=(uid%2?-1:1)*.7;const nx=Math.max(-3.2,Math.min(3.2,base[0]+dx));a.moves=[{t0:.2,t1:D*.85,to:[nx,base[1]]}];}
 let m=ov.m&&ov.m[id];
 if(m==null){m=id==='hero'?HERO_MOODS[uid%HERO_MOODS.length]:ROLE_MOOD[id]||'worry';}
 if(m==='calm')m='worry';
 a.moods=Array.isArray(m)?m:[[0,m]];
 let g=ov.g&&ov.g[id];
 if(g==null&&id===focus&&id==='hero'&&!(ov.th))g=HERO_GEST[uid%HERO_GEST.length];
 if(g)a.gestures=Array.isArray(g)?g:[[.1,g]];
 const r=ov.r&&ov.r[id];if(r)a.reacts=r;
 const pr=ov.prop&&ov.prop[id];if(pr)a.prop=pr;
 const ps=ov.pose&&ov.pose[id];if(ps)a.pose=ps;
 return a;
}

function build(u,idx){
 const k=u.k,ov=O[u.key]||{};uid=idx;
 const sc=SC[ov.s||u.scene]||SC.cafe,D=u.dur;
 const shot={w:idx?u.w:undefined};
 if(!idx)delete shot.w;
 if(ov.tr)shot.transIn=ov.tr;
 // вставка
 if(ov.ins){
  shot.insert=ov.ins;shot.camera={move:ov.cam||'push'};
  return shot;
 }
 const pl=ov.pl||(['m','c','w'][idx%3]);
 const f=ov.f||(ov.u&&ov.u[0])||'hero';
 const ids=ov.u||(pl==='c'?[f]:[...new Set([f,...sc.def])]);
 const bubbles=[],talk={};
 for(const bd of ov.b||[]){
  const [who,a,b,txt,kk]=bd;const base=P[kk??k].i0;
  const wa=words[base+a],wb=words[base+b];
  const t0=Math.max(0,wa.start-u.t0-.05),t1=Math.min(D-.05,wb.end-u.t0+.35);
  const text=txt||cap(words.slice(base+a,base+b+1).map(x=>strip(x.word)).join(' '));
  bubbles.push([t0,t1,'bubble',text,{actor:who}]);
  (talk[who]=talk[who]||[]).push([t0+.05,Math.max(t0+.4,t1-.3)]);
 }
 const sceneName=ov.s||u.scene;
 const actors=ids.map(id=>{
  const a=actorSpec(SC[sceneName],id,ov,u,D,pl,f);
  if(talk[id])a.talk=talk[id];
  return a;
 });
 shot.set=sc.set;
 shot.actors=actors;
 // камера
 cnt[pl]=(cnt[pl]||0);
 const mvs=MV[pl]||MV.m;let mv=ov.cam&&ov.cam!=='pan'&&!(ov.cam==='push'&&idx%3===0)?ov.cam:ov.cam==='pan'?'panR':mvs[cnt[pl]++%mvs.length];
 let cam;
 const fa=actors.find(a=>a.id===f)||actors[0];
 const boost=Math.max(1,Math.min(1.45,(fa.at[1]/5.4)));
 if(pl==='w'){cam={move:mv,zoom:mv==='pull'?[1.12,1.0]:(mv==='panL'||mv==='panR'||mv==='track')?[1.14,1.14]:mv==='hold'?[1.03,1.03]:[1,1.08]};}
 else if(pl==='m'){const z=1.32*boost;cam={move:mv,follow:fa.id,zoom:mv==='pull'?[z*1.22,z*.96]:mv==='hold'?[z,z]:[z,z*1.15],bgBlur:1};}
 else if(pl==='o'){cam={move:mv,follow:fa.id,zoom:[1.45,1.65],bgBlur:2};shot.fgHeads=[[-3,2.6],[2.7,2.8,true]];shot.fgBlur=12;}
 else {const z=1.85*boost;cam={move:mv,follow:fa.id,zoom:mv==='pull'?[z*1.18,z*.98]:mv==='hold'?[z,z]:mv==='punch'?[z,z*1.22]:[z,z*1.12],bgBlur:3};}
 if(mv==='panL'||mv==='panR')cam.pan=mv==='panL'?[[70,0],[-70,0]]:[[-70,0],[70,0]];
 shot.camera=ov.camera||cam;
 if(ov.cr){const hall=sc.set==='assembly';shot.crowd=hall?{x:[-5,5],z:[7.5,14],n:ov.cr,blurFar:8}:{x:[-5,5],z:[8,12],n:ov.cr,blurFar:10};}
 if(ov.fg)shot.fgHeads=ov.fg;
 if(ov.fx)shot.fx=ov.fx;
 // тексты: сквозной неон-номер над головой
 const texts=[...bubbles];
 const nn=ov.n||{};
 const hasHero=ids.includes('hero');
 if(hasHero&&nn.hero!==false&&nn.hero==null){const v=bal(u.t0);if(v)texts.push([.15,D-.1,'neon',v,{actor:'hero',color:balCol(v)}]);}
 for(const id of Object.keys(nn)){
  if(nn[id]===false||!ids.includes(id))continue;
  const val=nn[id];
  if(Array.isArray(val))for(const [a,b,t] of val)texts.push([a,Math.min(b,D-.05),'neon',t,{actor:id,color:nc(t)}]);
  else texts.push([.15,D-.1,'neon',val,{actor:id,color:nc(val)}]);
 }
 if(ov.th){texts.push([.35,Math.max(1,D-.3),'thought',ov.th[0],{actor:ov.th[1]}]);}
 if(ov.tag){const [t,who,dx,dy]=ov.tag;if(ids.includes(who))texts.push([.5,Math.min(D-.1,2.6),'tag',t,{actor:who,dx,dy}]);}
 if(ov.ti)texts.push([.15,Math.min(2.2,D-.1),'title',ov.ti,{y:200,color:'#ffd24a'}]);
 shot.texts=texts;
 return shot;
}

units.forEach(u=>{u.scene=sceneOf(u.k);});
const shots=units.map(build);

module.exports={
 title:'vid3',fps:30,
 voice:'voice.mp3',
 words,
 cta:{name:'WHAT IF',at:[130,-18]},
 music:[[130,160,'sad'],[282,320,'romantic'],[565,605,'tense'],[740,795,'sad']],
 shots
};
