// Раскадровка по фразам (B1): граница = пауза ≥0.25 с или конец предложения; <1.4 с склеиваем; >5.2 с делим.
module.exports=function(words){
 const P=[];let cur=[];
 const endS=w=>/[.?!…]["”']?$/.test(w.word);
 const flush=()=>{if(cur.length){P.push(cur);cur=[];}};
 words.forEach((w,i)=>{
  if(cur.length){const prev=words[i-1];const gap=w.start-prev.end;
   if(gap>=.25||endS(prev))flush();}
  cur.push(i);});
 flush();
 const span=p=>words[p[p.length-1]].end-words[p[0]].start;
 // склейка коротких
 let out=[];
 for(const p of P){const last=out[out.length-1];
  if(last&&span(last)<1.4&&span(last)+span(p)<4.6&&!endS(words[last[last.length-1]])||last&&span(p)<.9&&span(last)+span(p)<4.4)out[out.length-1]=last.concat(p);else out.push(p);}
 // деление длинных (рекурсивно до ≤3.9 с): по паузе, запятой или союзу, ближе к середине
 const CONJ=/^(and|but|then|because|so|when|while|who|which|that|as|until|if|or|where|with|from|by)$/i;
 const res=[];
 const split=p=>{if(span(p)<=3.9||p.length<6){res.push(p);return;}
  let best=-1,bg=-1e9;for(let k=2;k<p.length-1;k++){const a=words[p[k-1]],b=words[p[k]];
   const left=words[p[k-1]].end-words[p[0]].start,right=words[p[p.length-1]].end-b.start;if(left<1.3||right<1.3)continue;
   const g=b.start-a.end+(/[,;:—-]$/.test(a.word)?.2:0)+(CONJ.test(b.word.replace(/[^a-z]/gi,''))?.1:0);
   const sc=g*4-Math.abs(left-right)*.35;if(sc>bg){bg=sc;best=k;}}
  if(best<0){res.push(p);return;}split(p.slice(0,best));split(p.slice(best));};
 for(const p of out)split(p);
 return res.map(p=>({w:p[0],i0:p[0],i1:p[p.length-1],t0:words[p[0]].start,t1:words[p[p.length-1]].end,text:p.map(i=>words[i].word).join(' ')}));
};
