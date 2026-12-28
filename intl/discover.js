'use strict';
// A second lexical channel maps short natural questions to actions and requested products.
// This uses the skill catalog and concept anchors only. Never index exercises or solutions.
function discover(skills,lexicon,previous){
 const anchors={
 S01:'issue observe puzzling start matter terrain depart souci ظاهرة عالقة مشكلة',S02:'theory apply explain different context cadre ailleurs autre نظرية سياق مجال اخر',
 S03:'unexpected odd reversal surprise strange anomaly bizarre etrange غريب عكس مفاجئ',S04:'priorities worries community residents stakeholders needs habitants avis concerner تهمهم اولويات يؤرقهم مجتمع احتياجات السكان محلية',
 S05:'nothing time money no equipment feasibility limited contraintes moyens faisable موارد قليلة ميزانية قصير',
 S06:'choose between options weigh shortlist ideas possible topics pick departager pistes hesite sujets اختار افكار مفاضلة موضوعين',
 S07:'know missing gap left covered unanswered literature manque reste litterature travaux lacunes فجوة ادبيات ينقص',
 S09:'new before original unique already novelty same nouveau original inedit ادعاء جديدة اسماء اصالة جدة مختلف سبق',
 S10:'replicate worth repeat why reproduire repliquer تكرار يستحق اعادة',S11:'contribution difference value adds apporte apport contribution فائدة اضافة اسهام',
 S12:'different names keywords synonyms spellings vocabulaire synonymes appellations كلمات اسماء مصطلحات بدائل',
 S13:'boolean query strings database syntax operators equation requete recherche and or صيغ قواعد معادلة محرك بحث',
 S14:'follow references citing cited newer older bibliography citations bibliographie تتبع احالات استشهد مصادر',
 S16:'update search rerun existing surveillance veille actualiser nouvelles تحديث بحث تنبيهات جديدة',
 S17:'protocol systematic review register rules before synthesis predefine protocole enregistrement بروتوكول منهجية مسبقا تسجيل',
 S18:'screen criteria exclusion decide include eligible abstracts selection resumes trier اختيار استبعاد ملخصات معايير',
 S19:'extract spreadsheet record numbers table fields extraire donnees tableau استخراج دراسات جدول تعبئة ترميز',
 S20:'bias reliability trust credibility missing flawed selection biais fiable fiabilite خطا موثوق تحيز ثقة مصداقية',
 S21:'combine heterogeneity pool meta synthesis risk weighted mettre commun effets combiner تجميع دراسات دمج تحليل تلوي',
 S22:'synthesize themes accounts across qualitative studies synthese recits themes دمج موضوعات نوعية سرديات دراسات',
 S23:'narrow question big broad huge focused topic limiter large vaste precis واسع سؤال موضوع محدد تضييق',
 S24:'prediction prediction hypothesis expectations disprove hypotheses predire فرضيات توقعات رفض',
 S25:'target quantity define effect exactly estimate population comparison estimand mesure cible مقصود تقدير بالضبط مجتمع',
 S26:'concept meaning definition distinguish define terme definition definir notion مفهوم تعريف فرق معنى',
 S27:'design study best approach suitable experiment observational plan type devis methode choisir تصميم دراسة انسب نوع اختيار',
 S28:'recruit whom sample representative survey participants selection recruter population interroger عينة تمثيل مجتمع اختيار مشاركين',
 S29:'instrument scale validity reliability measure supposed questionnaire echelle construit mesure فعلا صلاحية صدق ثبات مقياس',
 S30:'cause due intervention difference before confounding causal attribuer lien causal اثر سببية سبب متغيرات',
 S31:'interview questions participants qualitative prompts open leading entretien guider reponses مقابلات اسئلة توجيه اجابات',
 S32:'combine interviews survey explain numbers stories integration integrer mixte ربط مقابلات استبيان كمي نوعي',
 S33:'archive credibility letter primary witness document provenance source origine temoignage تاريخ وثيقة مصدر موثوق مخطوط',
 S34:'comparison controls fair baseline comparator temoins controle groupes مقارنة ضابطة شاهد',
 S35:'randomize groups allocation assign conceal random tirage hasard affecter عشوائي توزيع مجموعات تخصيص',
 S36:'how many enough participants sample power size precision combien taille puissance عدد عينة كاف حجم اشخاص',
 S37:'two factors interaction levels combinations experimental facteurs combinaison تجربة عاملين تفاعل',
 S38:'train validation split leakage held evaluation generalization overlap test entrainement fuite تنبؤ نموذج تدريب تحقق تسرب اختبار',
 S39:'pilot continue stop decision feasibility pilot go seuil arreter استطلاعية اولية استمرار قرار',
 S40:'argument premises logic reconstruction conclusion etapes raisonnement حجة مقدمات بنية استدلال',
 S41:'another explanation rivals alternatives explain possibility competing autre explication تفسير بديل احتمالات بدائل',
 S42:'robust changes assumptions different sensitivity stability analysis stable resultats hypotheses تتغير نتائج حساسية افتراضات',
 S43:'proof theorem step counterexample demonstration preuve برهان اثبات نظرية خطوة',
 S44:'claim too strong support conclude evidence justify affirm conclusions nuancer استنتاج قوة مبالغة ادعاء',
 S45:'claim citation reference sentence support actually source evidence appuyer etayer affirmation مرجع استشهاد تدعم جملة توثيق يدعم',
 S46:'authorship first credit contributors list order signature auteur ordre مساهمة اسماء مؤلفين ترتيب',
 S47:'sensitive data consent anonymous sharing privacy storing retention confidential partage anonymiser بيانات خصوصية حفظ حساسة',
 S48:'reporting guidelines completeness checklist transparency transparence recommandations اكتمال ابلاغ معايير شفافية',
 S49:'responsible generative AI ethics risks confidentiality privacy ethique utilisation اخلاقيات ذكاء خصوصية',
 S50:'milestones backwards schedule timeline deadline plan stages calendrier planning etapes مواعيد مراحل وقت خطة',
 S51:'costs expense travel grant budget equipment postes depense cout financier تمويل تكاليف بنود ميزانية',
 S52:'recreate rerun project code folders reproducible environment scripts refaire calcul dossiers fichiers تنظيم ملفات مشروع اعادة تشغيل',
 S53:'agenda supervisor meeting next discussion directeur reunion suivi لقاء مشرف اجتماع جدول',S54:'replace leaving team handover documentation transmettre equipe depart تسليم فريق مغادرة مشروع',
 W01:'argument structure central thread order story coherence fil conducteur logique argument تسلسل حجة بناء اطروحة',
 W02:'paragraph topic sentence organized paragraph paragraphe idee phrase فقرة جملة ترتيب',
 W03:'audience public readers parents lay jargon accessible non specialists vulgariser lecteurs grand public جمهور مبسط قارئ غير متخصصين',
 W04:'draft sources evidence write paragraphs notes references rediger preuves كتابة مسودة مصادر ادلة',
 W05:'flow transition connection jump sections paragraphs link cohesion passage lien enchainement انتقال ربط فقرات ترابط',
 W06:'title catchy concise informative titre عنوان جذاب بحث',W07:'structured abstract headings objectives results methods resume structure ملخص منظم اقسام',
 W08:'abstract paragraph narrative summary unstructured resume continu ملخص سردي واحد فقرة',W09:'keywords summary plain searchable discoverable mots cles كلمات مفتاحية محركات',
 W10:'introduction motivation opening stakes importance problem accroche debut introduction مقدمة اهمية بداية',
 W11:'gap introduction missing literature lacune travaux introduction مقدمة فجوة ادبيات',
 W14:'aims objectives hypothesis wording stated goals objectifs hypotheses صياغة اهداف فرضيات',
 W15:'group literature themes chapter related work author paper list revue litterature organiser themes دراسات سابقة ترتيب موضوعات',
 W16:'conflicting contradictory reconcile results disagree contradict opposent contradictoires divergents اختلاف تعارض تناقض نتائج',
 W17:'own words cite paraphrase borrowed idea reference attribution citer reformuler emprunt باسلوبي فكرة مرجع انسب صياغة',
 W19:'describe study design methods setting participants procedure decrire protocole methodes وصف دراسة اجراءات تصميم',
 W20:'cleaning missing data preprocessing report imputation nettoyage valeurs manquantes وصف تنظيف بيانات مفقودة',
 W21:'model equation slope link variables statistical analysis specification random methods modele analyse statistique انحدار نموذج متغيرات تحليل طريقة',
 W22:'versions package hardware settings seed environment reporting logiciel version calcul بيئة برمجيات اصدار حاسوب',
 W23:'describe coding qualitative methods reflexivity interviews decrire entretiens codage مقابلات وصف منهج نوعي',
 W24:'dropouts participants excluded flow losses missing participants attrition abandon مشاركين انسحاب عدد استبعاد',
 W25:'report estimate intervals effect ratios adjusted results estimation intervalle effet نسبة فاصل نتائج تقديرات',
 W26:'null inconclusive significant difference equivalence significance absence result incertain significatif دلالة غير فرق معنوية',
 W27:'subgroups sensitivity robustness appendix analyses sous groupes groupes فرعية حساسية نتائج',
 W28:'qualitative findings themes quotations present results verbatim resultats themes مقابلات اقتباسات موضوعات نتائج',
 W29:'discussion first paragraph opening main finding debut discussion ouverture مناقشة بداية فقرة',
 W31:'limitations generalize weaknesses caveats biais limites faiblesses قيود حدود دراسة تعميم',
 W32:'implications practical recommendations practice policy implications pratique توصيات تطبيق نتائج',W33:'conclusion ending final paragraph close conclure خاتمة استنتاج نهاية',
 W34:'voice sounds style mine preserve personal tone style voix ton personnel اسلوبي صوت اسلوب نبرة',
 W35:'shorter cut reduce words word limit trim shorten raccourcir concis mots reduire اختصار تقليل كلمات طول حذف',
 W36:'terms consistency inconsistent words names terminology harmoniser terme coherent مفردات توحيد مصطلح اسماء اتساق',
 W37:'meaning original translation translate language version traduire traduction sens ترجمة معنى لغة نص',
 W38:'spelling grammar tense punctuation agreement proofread grammaire fautes orthographe temps اخطاء نحوية املاء زمن',
 W39:'compare meaning versions edits rewrite changed claim sens revision versions modifie معنى اختلف نسختين تعديل تغير',
 W40:'chart choose plot visual table graph best bars graphique tableau courbe choisir اعمدة جدول خطوط رسم تمثيل',
 W41:'legend caption figure explain axes symbols legende figure axes تسمية توضيح شرح شكل رموز',
 W42:'footnote table notes abbreviations denominator tableau note sigles جدول ملاحظة اختصارات',
 W43:'screen reader alt text blind describe accessible alternative malvoyant texte alternatif قارئ بديل صورة وصف مكفوفين يرى',
 W44:'misleading axis graph truncated integrity scale echelle trompeur axe مضلل محور مقياس',
 W45:'journal venue fit publish suitable audience revue soumettre choix مجلة نشر مناسبة',
 W46:'submission files checklist submitting missing requirements pieces soumission verifier تقديم قائمة ارسال متطلبات',
 W47:'cover letter editor journal submission lettre editeur رسالة محرر مجلة مرفقة',
 W48:'funding conflict disclosure declarations ethics statement interets financement تصريح تمويل مصالح',
 W49:'data availability statement sharing access code disponibilite acces مشاركة بيانات توافر اتاحة',
 W50:'prioritize comments conflicting reviewers requests group trier commentaires rapporteurs ترتيب تعليقات محكمين طلبات',
 W51:'reply point reviewers comments responding repondre commentaires evaluateurs رد ملاحظات محكمين نقطة',
 W52:'disagree refuse respectfully reviewer push back request defend diplomatically desaccord refuser defendre rapporteur اختلاف ارفض طلب محكم اعتراض',
 W53:'verify revisions addressed changes promised response letter verifier modifications reponses تحقق ردود تعديلات',
 W54:'resubmit revision letter editor changes resoumission revue modifications رسالة تعديلات اعادة ارسال',
 W55:'thesis chapters order outline structure plan these chapitres ترتيب فصول رسالة هيكل',W56:'proposal project grants plan write prospectus avant projet memoire proposition خطة مقترح مشروع',
 W57:'chapter literature thesis bibliographique etat art chapitre فصل دراسات سابقة',W58:'chapter thesis methods methodology methodologie chapitre فصل منهجية رسالة',
 W59:'chapters synthesis thesis integrate overall discussion synthese generale these مناقشة دمج فصول',W60:'defense slides oral questions thesis jury soutenance presentation عرض رسالة مناقشة لجنة',
 T01:'learn basics beginner concept explain simple steps debutant comprendre notion شرح بسيط مفهوم مبتدئ',
 T02:'prerequisites know already prior knowledge starting level prealables acquis يعرف مسبقا مستوى قبلي',
 T03:'analogy metaphor everyday analogy example limits analogie image تشبيه مثال الحياة',
 T04:'worked example step solution demonstration exemple resolu etapes مثال محلول خطوة',
 T05:'practice test quiz recall questions remember retrieval memoriser revoir tester اسئلة اختبار مراجعة تذكر',
 T06:'diagnose flaw sequence questions misunderstanding thinking reasoning locate error questions comprendre raisonnement erreur تفكير تشخيص اسئلة خطا',
 T07:'hint stuck clue solution without answer guide indice bloque solution تلميح عالق حل جواب',
 T08:'misconception wrong common belief correct misunderstand corriger idee fausse تصور خاطئ تصحيح',
 T09:'teach explain back peer explaining apprendre expliquer camarade اشرح زميل تعليم',
 T10:'uncertainty weigh evidence unsure confidence competing uncertain certitude doute preuves واثق ادلة يقين شك',
 T11:'learning outcomes goals measure observe end lesson objectifs apprentissage measurable اهداف تعلم نهاية قابلة',
 T12:'align assessment objectives activities learning coherence evaluation alignement مواءمة اهداف انشطة تقييم',
 T13:'syllabus weeks sequence course semester programme semestre progression مقرر اسابيع ترتيب خطة',
 T14:'accessible barriers diverse adapt students inclusive participation inclusion obstacles تنوع احتياجات مشاركة طلاب',
 T15:'course feedback evaluate changes improve survey ameliorer cours avis تحسين مقرر استبيان راي',
 T16:'interactive lecture engagement participation active large class interaction cours amphi تفاعل مشاركة محاضرة',
 T17:'slides visuals talk presentation slide diapo diapositive visuel contenu عرض شرائح محتوى بصري',
 T18:'case discussion seminar debate etude cas discussion نقاش حالة ندوة',
 T19:'practical workshop hands exercise lab atelier pratique ورشة تطبيق عملي تدريب',
 T20:'handout worksheet accessible print reading fiche support accessible ورقة توزيع عمل مقروءة',
 T21:'blueprint exam marks units balance weight topics midterm coverage repartir examen points bareme distribution اختبار توزيع درجات وحدات تغطية',
 T22:'multiple choice distractors quiz mcq qcm choix distracteurs اختيار متعدد بدائل اسئلة',
 T23:'short written answer open question exam question ouverte reponse مفتوح سؤال مقالي',
 T24:'authentic professional situation realistic task assessment reel tache authentique مهنية واقعية تقييم مهمة',
 T25:'exam fairness items difficulty quality bias examen qualite difficulte اختبار صعوبة جودة عدالة',
 T26:'rubric grade criteria levels score points grille criteres notation evaluation معايير سلم مستويات تقييم نقاط',
 T27:'graders agree consistency scoring calibration disagreement correcteurs accord notation تصحيح مصححين اختلاف توحيد',
 T28:'feedback improve student comments constructive next step retour eleve progres تعليق طالب ملاحظات راجعة',
 T29:'peers papers feedback classmates exchange review relecture pairs زملاء تبادل مراجعة',
 T30:'feedback fairness tone biased language biais retour commentaires عدل تحيز ملاحظات',
 T31:'supervisor agreement responsibilities expectations meetings roles encadrement attend cotutelle ecrit doctorant responsabilites اتفاق مسؤوليات اشراف توقعات',
 T32:'new student joining lab onboarding first weeks accueil laboratoire nouveau طالب مختبر انضمام بداية',
 T33:'team meeting agenda research group reunion ordre jour اجتماع فريق تنظيم',
 T34:'stalled delays behind stuck rescue project retard bloque projet متعثر تأخير مشروع انقاذ',
 T35:'independent supervisor reliance autonomy student autonomie encadrement اعتماد استقلالية طالب مشرف',
 T36:'thesis scope feasible narrow memoire ampleur sujet limiter موضوع رسالة نطاق واسع',
 T37:'proposal defense research plan committee projet jury soutenance خطة مقترح مناقشة',
 T38:'chapter coaching draft student supervisor chapitre doctorant accompagner فصل طالب مسودة توجيه',
 T39:'mock defense rehearse jury questions practice simulate soutenance entrainement محاكاة لجنة مناقشة تدريب',
 T40:'thesis submission finish deadlines formatting corrections checklist these deposer final corrections رسالة تسليم تصحيحات فهارس تنسيق انهاء',
 T41:'reconstruct paper claim reasoning journal article argument reconstruire ورقة حجة تحليل قراءة',
 T42:'assumptions discuss methods critique article methodes hypothese discussion نقد منهج ورقة افتراضات',
 T43:'read interpret graph chart students axes figure lire graphique تفسير قراءة رسم محور',
 T44:'debate competing interpretations evidence discussion debat preuves ادلة نقاش مناظرة',
 T45:'journal club reproduce paper replicate discussion groupe lecture reproduire نادي قراءة اعادة مناقشة',
 T46:'AI rules course permitted chatgpt assignment usage allowed consignes ia autorisation مسموح استخدام ذكاء واجب سياسة',
 T47:'AI answer hallucination wrong verify sources model verifier reponse ia تحقق اجابة ذكاء مصادر',
 T48:'teach cite attribution exercise plagiarism students citer plagiat exercice تدريب انتحال توثيق نسبة',
 T49:'process assess portfolio drafts steps evidence demarche evaluation traces suivi تقييم مسار مراحل خطوات',
 T50:'AI disclosure reflection student document use declaration ia reflexion تصريح ذكاء استخدام افصاح'
 };
 const norm=s=>s.toLowerCase().replace(/œ/g,'oe').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ئ]/g,'ي').replace(/ؤ/g,'و').normalize('NFKD').replace(/[\p{M}ـ]/gu,'');
 const stop=new Set(norm('les des une aux qui que pour sur avec dans sous sans suis est comment quoi mes mon notre cette ces dont quelles quels quel entre veux fait par avoir apres faire besoin aide dans peux point what which when there that have does can are could who one two three many should from through help please want about your our without you will need how them their your our this each time some would need my than then with why and just some make before first into get for the would use tell using know these more help working new out لكل قبل بعد لدي هذا هذه عن من الى على كيف ممكن اريد التي عند ما هي بين هل كان حتى خلال اول بعض عندي فقط نحن عند يمكن دون غير').split(' '));
 const terms=s=>[...new Set((norm(s).match(/\p{L}+/gu)||[]).filter(x=>x.length>=3&&!stop.has(x)).map(w=>{
  if(/[\u0600-\u06ff]/.test(w))return w.replace(/^(?:[وفبكل]?ال|لل)(?=...)/,'').replace(/(?:هما|هم|نا|ها|كم|ته|تي|اتي|ات|ين|ون|يه|ه|ي)$/,'');
  return w.replace(/ies$/,'y').replace(/([^s])s$/,'$1').replace(/(.{4})(?:ements?|ation|ing|eed|ee|er|ez|ed|es|e)$/,'$1')
 }).filter(w=>w.length>2))];
 const df=new Map();
 const docs=skills.map(s=>{
  const bag=new Map();
  function add(str,weight){
   for(const w of terms(str))bag.set(w,Math.max(weight,bag.get(w)||0))
  }
  add([s.name,...lexicon[s.id].slice(0,2)].join(' '),1.25);
  add(anchors[s.id]||'',1.18);add(lexicon[s.id].slice(2).join(' '),1);
  add([s.desc,s.inputs,s.tags,...s.prompts.map(t=>t.title)].join(' '),.72);
  add([s.output,s.method,s.decision].join(' '),.35);
  for(const key of bag.keys())df.set(key,(df.get(key)||0)+1);
  return {s,bag}
 });
 return function rank(q,role='Researcher',profile={},lang='en'){
  const base=previous(q,role,profile,lang);
  if(!q.trim()||base[0]?.score>=9999||/^(?:[stw]?[p]?\d{2,3}|quillratio(?:-review)?)$/i.test(q.trim()))return base;
  const tokens=terms(q.slice(0,300)),out=new Map(base.map(r=>[r.s.id,{...r,score:r.score*.8}]));
  if(tokens.length<2)return base;
  for(const {s,bag} of docs){
   const hits=tokens.filter(k=>bag.has(k));
   if(!hits.length)continue;
   const weights=hits.map(k=>bag.get(k)*Math.log(1+166/df.get(k)));
   const prev=out.get(s.id),signal=weights.reduce((a,b)=>a+b,0);
   if(!prev&&(hits.length<2||signal<6||hits.length<3&&tokens.length>8&&signal<7.7))continue;
   const bonus=signal*8+Math.max(0,hits.length-1)*15+(role==='Professor'&&s.suite==='Teach'?9:0);
   const score=(prev?.score||0)+bonus;
   out.set(s.id,{...prev,s,score,why:[...new Set([...(prev?.why||[]),...hits])].slice(0,10)})
  }
  if(tokens.length>=5){
   for(const [id,row] of out)if(row.score<100&&(row.why||[]).filter(k=>tokens.includes(k)).length<2)out.delete(id)
  }
  return [...out.values()].sort((a,b)=>b.score-a.score||a.s.id.localeCompare(b.s.id,'en'))
 }
}
if(typeof module!=='undefined')module.exports=discover;
