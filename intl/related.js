'use strict';
function createNavigator(skills,lexicon,baseline,make){
 // Explicit concept families. Avoid reading a person's language from a name or role.
 const families=[
 ['S01 S23','big broad vague begin start narrow topic question investigate choose','vaste large flou commencer debut limiter sujet cerner choisir question','واسع كبير ابدا موضوع اختار سوال احدد بحث تضييق'],
 ['S07 W11','missing unanswered unknown overlooked gap nobody studies literature','reste manque lacune jamais ignore travaux litterature','ينقص فجوه ثغره بحثيه دراسات سابقه تناول'],
 ['S09 S08','unique original new done already similar novelty different nearest','original nouveau deja publie similaire difference nouveaute travaux','جديد اصيل سبق مشابهه اصاله دراسات'],
 ['S12 S13','search find keywords boolean database pubmed synonyms combinations query','trouver chercher mots cles booleens expression recherche base requete','ابحث كلمات مرادفات مفتاحيه محرك قواعد استعلام'],
 ['S17 S18','screen exclude include eligibility systematic review criteria papers','tri exclure inclure criteres revue systematique admissibles articles','اختار فرز معايير قبول ادراج استبعاد مراجعه منهجيه'],
 ['S20 T42','trust believe reliable credible bias biased evidence methods valid quality','croire fiable fiabilite biais qualite methodes credible confiance','اثق جوده تحيز مصداقيه ثقه موثوق منهج نقد'],
 ['S21','combine results across pooled combine effect sizes different studies','combiner regrouper tailles effets etudes heterogeneite meta analyse','دمج جمع نتائج اثر دراسات تحليل تلوي'],
 ['S28 S36','participants recruit enough sample need size number respondents people power survey','echantillon taille personnes recruter interroger combien participants puissance','عدد كم مشارك كافي عينه استبيان اشخاص حجم'],
 ['S29','instrument questionnaire scale measure actually validity reliability measures','mesure echelle questionnaire mesure vraiment valide fiabilite','مقياس اداه قياس يقيس فعلا صدق ثبات استبيان'],
 ['S30 S41','cause causes caused effect third factor confounding association correlation explains','cause lien correlation effet causal facteur confusion explication','سبب علاقه ارتباط سببيه عوامل اخر تاثير'],
 ['S31 W28','interviews themes codes coding transcripts conversations quotes participants','entretiens themes codes transcriptions temoignages citations verbatim','مقابلات اقوال ترميز محاور مواضيع مشاركين اقتباسات'],
 ['S32','integrate survey interviews numbers narratives mix qualitative quantitative','combiner questionnaires entretiens chiffres recits qualitatif quantitatif','دمج مقابلات استبانه استبيان ارقام نوعيه كميه'],
 ['S33','archive letter author source original witness period diary historical context document','archives lettre auteur epoque document source origine temoignage historique','رساله مخطوطه وثيقه ارشيف مصدر تاريخيه شاهد تاريخ'],
 ['S38','train testing split evaluation model leakage overlap patient data validation','entrainement test modele fuite apprentissage partage validation donnees','تدريب اختبار بيانات تحقق تسرب نموذج تقسيم'],
 ['S45','cite claim backs reference statement actually supports source evidence sentence','citation source reference vraiment affirme phrase justification preuve','مصدر مرجع كلام يدعم جمله ادعاء استشهاد دليل مراجع'],
 ['S46','credit authorship order first author list names contribution','ordre auteurs signer merite contributions premier article','ترتيب اسماء مولفين اول اسمي مساهمه'],
 ['S52 W22','reproduce code software dependencies run again machine scripts results computer','reproduire scripts logiciels calcul resultats code machine environnement','اعاده تشغيل شفره كود تكرار حاسوب نتائج برمجيات'],
 ['W07 W08','abstract summary words short summarize conference paper','resume mots court congres communication article','ملخص كلمات مؤتمر مختصر ورقه'],
 ['W16 W15','authors literature studies group themes compare contradict results disagree','travaux litterature etudes themes opposent contradiction auteurs classement','دراسات سابقه تنظيم محاور تعارض نتائج باحثين'],
 ['W25 W26','confidence interval effect uncertainty result estimate significance significant null','intervalle confiance effet resultats estimation incertitude significatif','ثقه فتره اثر عدم دلاله معنويه نتائج احصائيه'],
 ['W31','limitations weaknesses limits weakness generalize shortcomings sample acknowledge','limite faiblesses generaliser taille echantillon discussion','قيود حدود تعميم ضعف عينه مناقشه'],
 ['W34 W35','style tone voice sound rewrite shorter shorten cut words concise reduce length','style voix ton raccourcir reduire mots longueur reformuler texte','اسلوب نبره صياغه اختصار قصير كلمات نص تقليل'],
 ['W40 W43 W41','chart plot graph table visual figure axes bars lines image','figure graphique image axes courbes diagramme tableau','رسم جدول شكل محاور مخطط صوره بياني'],
 ['W45','where submit journal choose fit scope readers audience publish suitable','quelle revue soumettre publier choisir public lectorat cible','انشر نشر مجله اختار مناسبه مقال'],
 ['W51 W52','respond reviewers reviewer referee disagree reply comments revision','repondre evaluateur rapporteur remarques avis desaccord revision','رد محكم مراجع تعليقات طلب تعديل ردود'],
 ['W60 T39','defense viva rehearse committee questions mock defend thesis oral','soutenance jury simulation entrainer these oral questions','مناقشه لجنه اسيله رساله تدريب شفهي دفاع'],
 ['T01 T03 T04','explain beginner simple analogy example understand confused concept','expliquer debutant debutants simple analogie exemple comprendre notion','شرح بسيط مثال فهم مفهوم تشبيه مبتدي'],
 ['T05 T07','quiz practice hint remember test myself give answer stuck','tester quiz indice reponse bloquer entrainer souvenir','اختبرني تلميح حل جواب مساعده تدريب تذكر'],
 ['T11 T12','objectives outcomes align assessment learning assess course','objectifs apprentissage aligner evaluer acquis cours','اهداف مخرجات تعلم تقييم مقرر قياس'],
 ['T16 T18','participate discuss discussion silent active lecture class engage students','participer discuter debat silence cours etudiants actif classe','مشاركه نقاش طلاب محاضره تفاعل درس صامت'],
 ['T22 T23','exam question choices multiple answer distractors test quiz','examen questions choix multiples distracteurs reponse qcm','اختبار اسيله سوال اختيار متعدد بدائل اجابه امتحان'],
 ['T26 T27','rubric grade fairly marking criteria points graders consistent scores','grille bareme notes correcteurs coherente criteres noter points','درجات تصحيح معايير تقييم عادل مصححين سلم'],
 ['T28 T29','feedback student peer classmates improve comments draft','commentaires eleves pairs retour brouillon ameliorer camarades','تعليقات زملاء مسوده طلاب ملاحظات تحسين راجعه'],
 ['T46 T50','AI chatgpt allowed disclosure used course policy assignment permitted declare','ia chatgpt autorise regle devoir utilisation declarer cours','ذكاء اصطناعي واجب مسموح استخدام تصريح افصاح مقرر'],
 ['quillratio-review','review manuscript referee peer report weaknesses paper critique','relire article manuscrit relecture critique rapport evaluation','مراجعه ورقه مخطوطه تحكيم نقد تقييم بحث'],
 ['quillratio','verify check values match numbers inconsistent statistics results p-value','verifier correspondent incoherence chiffres statistiques valeurs resultats','تحقق قيم ارقام مطابقه احصائيه نتائج تعارض']
 ];
 const normalize=s=>s.toLowerCase().replace(/[أآإ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ئ/g,'ي').replace(/ؤ/g,'و').normalize('NFKD').replace(/[\p{M}ـ]/gu,'').replace(/[^\p{L}\d]+/gu,' ').trim();
 const stem=t=>/[\u0600-\u06ff]/.test(t)?t.replace(/^(?:[فوبكل]?ال|لل)(?=...)/,'').replace(/(?:ها|هم|ات|ه|ي)$/,''):t.replace(/(?:es|s|er|ing|ed|e)$/,'');
 const index=families.map(([ids,...keys])=>[ids.split(' '),new Set(keys.join(' ').split(' ').map(stem))]);
 const finder=make(skills,lexicon,baseline),byId=new Map(skills.map(s=>[s.id,s]));
 return (q,role='Researcher',profile={},lang='en')=>{
  const results=finder(q,role,profile,lang);
  if(!q.trim()||/^[a-z]+(?:[-_]?[a-z]+)?[\d٠-٩۰-۹]*$/i.test(q.trim())||results[0]?.score>=9999)return results;
  const tokens=normalize(q.slice(0,300)).split(' ').filter(t=>t.length>2).map(t=>[t,stem(t)]);
  const scores=new Map(results.map(r=>[r.s.id,r]));
  for(const [ids,keys] of index){
   const hits=[...new Set(tokens.filter(([,k])=>keys.has(k)).map(([t])=>t))];
   if(hits.length<2)continue;
   ids.forEach((id,i)=>{
    const r=scores.get(id)||{s:byId.get(id),score:0,why:[]};
    r.score+=Math.min(235,39*hits.length+10*(hits.length-2)**2)/(1+i*.18);
    r.why=[...new Set([...r.why,...hits])];scores.set(id,r)
   })
  }
  return [...scores.values()].sort((a,b)=>b.score-a.score||a.s.id.localeCompare(b.s.id,'en'))
 }
}
if(typeof module!=='undefined')module.exports=createNavigator;
