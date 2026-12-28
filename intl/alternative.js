'use strict';
// Experimental reranking. No learned weights, no extra network or data.
function alternative(items,lex,base){
 const words=s=>s.toLowerCase().normalize('NFKD').replace(/\p{M}|ـ/gu,'').replace(/ة/g,'ه').split(/[^\p{L}\d]+/gu).map(w=>w.replace(/^(?:وال|ال)(?=...)/,'').replace(/s$/,'')).filter(w=>w.length>=3);
 const index=new Map(),freq=new Map();
 for(const s of items){
  const bag=new Set(words([s.name,s.desc,...lex[s.id],...s.prompts.map(p=>p.title)].join(' ')));
  index.set(s.id,bag);
  for(const w of bag)freq.set(w,(freq.get(w)||0)+1)
 }
 return (q,...args)=>{
  const out=base(q,...args);
  if(out.length<2||out[0].score>=9999||/^\w*\d+$/i.test(q.trim()))return out;
  const bag=[...new Set(words(q.slice(0,320)))];
  return out.map(r=>{
   const hits=bag.filter(w=>index.get(r.s.id).has(w)&&freq.get(w)<13);
   const bonus=hits.length>=2?Math.min(9,hits.reduce((v,w)=>v+Math.log(13/freq.get(w)),0)):0;
   return {...r,score:r.score+bonus}
  }).sort((x,y)=>y.score-x.score);
 }
}
if(typeof module==='object')module.exports=alternative;
