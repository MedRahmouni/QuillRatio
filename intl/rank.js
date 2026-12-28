'use strict';
function createGlobalFinder(skills,lexicon,baseline,mode='hybrid'){
 const stop=new Set(('a in is of on et ou au aux avec pour ce cet son genre leurs entre une un me les des du de dans la le pas je il elle moi mon cette ma mes notre nos sans plus comment peut peux faire besoin dois ai quoi que par sur qui dont quelle quel quelles quels vous se suis quand trop afin aider voudrais un dans est en que une ne the what who how are can could do and for we should which my our that as from i want about a have me this work help it to some understand you would need into i m an best use write give make please al في من مع الى الي علي ان لي كيف اريد لدي ما التي الذي عن هذه هذا هل بين عند بعد قبل و كان او هي هو لا اعداد مساعدتي يمكن يمكنني دون بطريقة عند خلال عندي ممكن اي اشرح فقط ').split(' '));
 function normalize(s){
  return s.toLowerCase().replace(/œ/g,'oe').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[أإآٱ]/g,'ا').replace(/[ؤ]/g,'و').replace(/ئ/g,'ي').normalize('NFKD').replace(/[\p{M}ـ]/gu,'').replace(/[٠-٩۰-۹]/g,d=>String(d.codePointAt(0)%16)).replace(/[^\p{L}\d]+/gu,' ').trim()
 }
 function root(s){
  if(/[\u0600-\u06ff]/.test(s)){
   if(s.length>=5)s=s.replace(/^(?:[فوبكل]?ال|لل)/,'');
   if(s.length>=5)s=s.replace(/(?:ات|ين|ون|ها|هم|يه|ته|ه)$/,'');
   if(s.length>=4)s=s.replace(/ه$/,'');
   return s;
  }
  return s.replace(/ies$/,'y').replace(/([^s])s$/,'$1').replace(/^(.{4,}?)(?:ing|ed|ement|er|ez|ee)$/,'$1')
 }
 function words(s){return [...new Set(normalize(s).split(' ').filter(w=>w.length>1&&!stop.has(w)).map(root))]}
 for(const term of [...stop])stop.add(normalize(term));
 const df=new Map(), aliases=new Map();
 const docs=skills.map(s=>{
  const [fr,ar,f,a,e]=lexicon[s.id], titles=[s.name,fr,ar].map(normalize);
  const labels=words(titles.join(' ')), tags=words([s.tags,f,a,e].join(' '));
  const bag=new Map(tags.map(k=>[k,1]));for(const k of labels)bag.set(k,1.2);
  for(const k of bag.keys())df.set(k,1+(df.get(k)||0));
  for(const q of [s.id,...s.prompts.map(p=>p.id)])aliases.set(normalize(q),s.id);
  return {s,titles,bag}
 });
 const vocab=[...df.keys()];
 function near(a,b){
  if(Math.abs(a.length-b.length)>1)return false;
  if(a.length<b.length)return near(b,a);
  let i=0;while(i<b.length&&a[i]===b[i])i++;
  return a.slice(i+1)===b.slice(i+(a.length===b.length?1:0))||(a.length===b.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
 }
 return (query,role='Researcher',profile={},lang='en')=>{
  const q=normalize(query.slice(0,300)),exact=aliases.get(q);
  if(!q||exact)return baseline(exact?query.trim().toLowerCase().replace(/[٠-٩۰-۹]/g,d=>String(d.codePointAt(0)%16)):'',role,profile);
  const terms=words(q).slice(0,30);
  const hints=terms.map(w=>df.has(w)?[w]:w.length<4?[]:vocab.filter(v=>v.length>=4&&near(w,v)));
  const base=mode==='hybrid'&&/[a-z]/.test(q)?baseline(query,role,profile):[];
  const old=new Map(base.map(x=>[x.s.id,x]));
  const intent=mode==='hybrid'?[
   ['S16',/(?:search|review|literature).*(?:since|update|last year|new studies|again)|(?:حديث|جديد|تحديث).*(?:بحث|مراجع)|(?:actualis|jour).*(?:recherche|revue)/],
   ['W16',/disagree|contradict|desaccord|oppos.{0,24}(?:resultats|conclusion)|(?:دراسات|نتايج).*(?:اختلف|تعارض|تناقض|متضارب)/],
   ['S45',/(?:reference|citation|source).*(?:support|justify|really|etay|confirm|affirmation)|(?:مراجع|مصدر|مرجع).*(?:تدعم|يسند|اثبات)/],
   ['T46',/(?:ai|chatgpt|ia|اصطناعي).*(?:policy|allowed|rules|permis|autorise|regle|مسموح|ممنوع)/],
   ['S38',/(?:train|split|test).*(?:leak|same patient|same person|overlap)|(?:entrainement|تدريب).*(?:fuite|تسرب|اختبار)/],
   ['W60',/(?:defen[sc]e|viva|soutenance|مناقشه).*(?:questions|jury|لجنه|اسيله)/],
   ['T26',/(?:score|grade|assess|noter|evaluer|تقييم).*(?:criter|levels|consistently|معايير|مستويات)/],
   ['W26',/(?:not|non|غير).*(?:significant|significatif|دال)/],
   ['S36',/(?:how many|combien|كم).*(?:participant|patient|people|sample|responses|personnes|مشارك|عينه)/],
   ['S23',/(?:question|sujet|topic|موضوع|سوال).*(?:too broad|narrow|vaste|large|vaste|واسع|تضييق)/],
   ['W51',/(?:reply|answer|respond|repon|الرد).*(?:reviewer|referee|rapporteur|evaluateur|محكم)/]
  ].filter(([,re])=>re.test(q)).map(([id])=>id):[];
  const ranks=[];
  for(const {s,titles,bag} of docs){
   const prev=old.get(s.id),why=[];let raw=0,exactHits=0;
   hints.forEach((opts,i)=>{
    let best=0,word;
    for(const w of opts)if(bag.has(w)){
     const weight=bag.get(w)*Math.log(1+166/df.get(w))*(terms[i]===w?1:.66);
     if(weight>best){word=w;best=weight}
    }
    if(word){raw+=best;exactHits+=Number(word===terms[i]);why.push(word)}
   });
   const full=titles.includes(q)||s.prompts.some(p=>p.title.toLowerCase()===query.trim().toLowerCase());
   const prior=prev?Math.min(prev.score,255):0;
   let score=raw*11+why.length**2*5+prior*(lang==='en'?.84:.16);
   if(intent.includes(s.id)){score+=155;why.push(s.id)}
   if(!score&&!full)continue;
   if(why.length>=2&&s.suite==='Teach'&&role==='Professor')score+=9;
   if(profile.prefer?.includes(s.id))score+=12;
   if(full||prev?.score>=9999)score+=10000;
   if(!full&&!prev&&why.length===1&&terms.length>3&&raw<3.9)continue;
   ranks.push({s,score,task:prev?.task,why:why.length?why:prev?.why||[s.id],exactHits});
  }
  ranks.sort((a,b)=>b.score-a.score||a.s.id.localeCompare(b.s.id,'en'));
  if(!ranks.length)return [];
  const lead=ranks[0];
  if(lead.score<24&&terms.length>1||lead.score<84&&terms.length>=4&&lead.why.length<2)return [];
  return ranks.filter(x=>x.score>=Math.min(46,lead.score*.15))
 }
}
if(typeof module!=='undefined')module.exports=createGlobalFinder;
