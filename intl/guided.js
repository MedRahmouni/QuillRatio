'use strict';
// Short intent examples are hand-authored from the directory. No user queries stored.
function guided(skills,lex,prior,english){
const hints={
S01:'practical obstacle problematique constate ظاهرة',
S02:'lens framework transposer mobiliser توظيف',
S03:'backwards opposite inexplicable inattendu surprenant inverse شاذ غير متوقع',
S04:'communities pressing besoins acteurs اولويات اهالي',
S05:'shoestring affordable constraints ressources moyens امكانيات',
S06:'topic choose sujet theme موضوع اختيار',
S07:'neglected unanswered explore peu traite gap lacune فجوة ثغرة',
S08:'similar papers overlap closest voisins similaires تشابه مشابه',
S09:'novelty originality deja fait innovation originalite جديد اصالة',
S10:'repeat replication refaire replicabilite تكرار',
S11:'contribution so what valeur ajoutee apporter اضافة اسهام',
S12:'thesaurus vocabulary synonyms mots employes descripteurs مرادفات مفردات',
S13:'boolean databases pubmed AND OR parentheses requete equation documentaliste استعلام قواعد بيانات',
S14:'snowball backwards forwards cited cites boule neige remonter bibliographies من استشهد تتبع',
S15:'unpublished reports dissertations grise rapports ONG informes رمادية تقارير',
S16:'alerts rerun refresh maj actualisation alerte تحديث مستجدات',
S17:'systematic protocol prisma eligibility criteres inclusion protocole منهجية بروتوكول',
S18:'screen abstracts eligible exclude inclusion doublons tri titres exclure استبعاد فرز ملخصات',
S19:'extraction spreadsheet codebook grille depouillement extraire استخراج بيانات استمارة',
S20:'blind attrition biased appraisal biais attrition insu تحيز انسحاب',
S21:'pool heterogeneous meta weights forest regrouper heterogeneite combiner تجميع تباين تلوي',
S22:'synthesis qualitative synthese themes recurrentes توليف نوعية',
S23:'narrow broad researchable precise vaste resserrer reformuler question تضييق سؤال واسع',
S24:'hypothesis falsify prediction testable hypothese testable توقع فرضية',
S25:'estimand counterfactual quantite cible estimer effet مقدر اثر',
S26:'operationalize meaning construct concept definition definir operationnaliser تعريف اجرائي مفهوم',
S27:'design longitudinal transversal cohorte dispositif type etude تصميم مقطعية',
S28:'recruit sample representative sampling recruter echantillonnage representatif تجنيد تمثيل عينة',
S29:'reliable instrument scale survey validity questionnaire echelle validite fidelite mesure مقياس استبانة صدق ثبات',
S30:'causal confounding dag controls ajuster confusion facteurs cause سببية مربكة ضبط',
S31:'interview focus ethnography interviews terrain entretiens semi directif مقابلات ميدانية',
S32:'mix combine survey interviews quanti quali articuler croiser mixte دمج مختلط استبيان مقابلات',
S33:'archive provenance letters source primary authenticity temoignage fiabilite document تاريخي وثيقة مخطوط مصدر',
S34:'controls comparator placebo temoin comparateur ضابطة مقارنة',
S35:'randomize allocation groups assign hasard tirage repartir affecter قرعة توزيع عشوائي',
S36:'powered participants minimum size power effect taille combien puissance nombre حجم قوة عدد',
S37:'factorial interaction crossed facteurs combinaison interaction تفاعل عاملين',
S38:'leakage split folds repeated patients validation train fuite entrainement test decoupage تسرب تدريب اختبار',
S39:'pilot proceed feasibility go poursuivre pilote faisabilite استطلاعية جدوى',
S40:'premises conclusion logic raisonnement argument premisses حجة مقدمات',
S41:'rival alternative explanations concurrentes explications concurrentes تفسيرات بديلة',
S42:'sensitivity robustness assumptions outliers exclusions robustesse sensibilite hypothese متانة حساسية',
S43:'proof theorem lemma induction preuve demonstration theoreme برهان رياضي',
S44:'overclaim evidence generalize extrapoler generaliser affirme conclusions تعميم مبالغة',
S45:'fake broken citation references doi exists introuvable verifier bibliographie وهمية مراجع توثيق',
S46:'authors order credit contributions signature coauteur ordre auteurs مؤلفين ترتيب اسماء',
S47:'data management retention anonymize storage donnees conservation anonymiser stockage تخزين سرية ادارة',
S48:'reporting checklist strobe consort equator lignes directrices conformite ابلاغ معايير',
S49:'ai privacy disclose recherche ia confidentialite autorisation سرية بحث اصطناعي',
S50:'schedule deadline gantt planning calendrier echeancier جدول زمني',
S51:'cost budget grant depenses cout ميزانية تكلفة',
S52:'reproduce scripts environment rerun reproduire code resultats reproductibilite اعادة تحليل كود',
S53:'advisor supervisor progress meeting encadrant directeur reunion مشرف اجتماع',
S54:'handover successor leaving transfert passation reprise transmettre تسليم فريق',
W01:'outline sections structure plan argument fil conducteur هيكل مخطط',
W02:'topic sentences paragraph paragraphe unite فقرة',
W03:'nonexpert audience lay public vulgariser lectorat جمهور تبسيط',
W04:'source notes claims citations notes preuves مصادر ملاحظات',
W05:'transitions flow linking enchainement fluidite liaison انتقال ربط',
W06:'title catchy titre عنوان',
W07:'abstract structured headings resume structure rubriques ملخص منظم',
W08:'unstructured narrative abstract resume continu narratif ملخص سردي',
W09:'keywords discoverable indexing mots cles indexation كلمات مفتاحية',
W10:'introduction hook opening introduction accroche مقدمة افتتاح',
W11:'gap motivation manque lacune justification فجوة',
W12:'theoretical framework cadre theorique اطار نظري',
W13:'novel contribution highlight apport contribution مساهمة',
W14:'aim objectives objectifs finalite اهداف',
W15:'thematic literature review list catalogue revue litterature juxtaposition ادبيات سرد دراسات',
W16:'disagree contradict conflicting divergents contradictoires تعارض متناقضة',
W17:'paraphrase copied attribution plagiarize propres mots reformuler plagier اعادة صياغة اقتباس',
W18:'compare previous discussion travaux anterieurs comparer سابقة مقارنة',
W19:'methods design reporting decrire methode dispositif وصف تصميم',
W20:'missing cleaning missingness manquantes nettoyage مفقودة تنظيف',
W21:'statistical methods logiciels modeles statistiques analyse احصائية طرق',
W22:'computational reproducible code versions logiciel calculs كود برمجيات',
W23:'coding qualitative reflexivity codage reflexivite analyse entretiens ترميز نوعي',
W24:'attrition dropout participants flow diagramme flux perdus suivi انسحاب مشاركين',
W25:'effect estimate intervals report taille effet intervalle confiance نتائج فاصل اثر',
W26:'nonsignificant null significance absence incertain non significatif دلالة معنوي',
W27:'subgroups interaction strates sous groupes شرائح فرعية',
W28:'themes quotes verbatim citations extraits themes مقابلات اقتباسات موضوعات',
W29:'opening discussion principal findings debut discussion مناقشة بداية',
W30:'mechanism plausible mecanisme expliquer الية تفسير',
W31:'limitations weaknesses limites faiblesses biais قيود حدود',
W32:'implications practical policy retombees recommandations تطبيقات توصيات',
W33:'conclusion closing takeaways conclure خلاصة خاتمة',
W34:'voice generic tone sounds robot style voix ton اسلوبي صوتي',
W35:'shorten trim wordy concise redundancy repetition reduire raccourcir longueur mots تكرار اختصار',
W36:'terminology consistency terms coherente terminologie uniformiser مصطلحات توحيد',
W37:'translation meaning fidelity traduction sens traduire ترجمة معنى',
W38:'typos grammar spelling proofreading grammaire orthographe fautes تدقيق لغوي',
W39:'revisions drafts changed meaning diff versions modifie sens نسختين تغيير',
W40:'chart plot choose visualisation graphique choisir رسم اختيار',
W41:'caption legend figure legende توضيحي شكل',
W42:'table footnote notes tableau abreviations جدول حاشية',
W43:'alt blind accessible image reader alternatif aveugle وصف بديل',
W44:'misleading axes truncated trompeur echelle axe مضلل محور',
W45:'journal venue publish target predatory revue publier choisir مجلة نشر',
W46:'submission checklist files dossier soumettre pieces ارسال متطلبات',
W47:'cover letter editor lettre accompagnement editeur خطاب محرر',
W48:'disclosure conflicts funding interets declarations تمويل تضارب',
W49:'data availability statement disponibilite donnees acces اتاحة بيانات',
W50:'reviews triage prioritize contradictory commentaires rapporteurs classer اولويات محكمين',
W51:'response reviewers rebuttal point repondre evaluateurs revision رد محكمين',
W52:'disagree pushback refuse reviewer desaccord contester poliment اعتراض رفض',
W53:'tracked changes promised revisions corrections modifications تحقق تعديلات',
W54:'resubmit summary nouvelle soumission changements ملخص تعديلات',
W55:'dissertation chapters thesis outline chapitres these plan فصول اطروحة',
W56:'grant proposal funding bourse financement subvention منحة تمويل',
W57:'thesis literature chapter bibliographique chapitre ادبيات فصل',
W58:'methodology chapter methodologie chapitre منهجية فصل',
W59:'connect chapters repetition coherence chapitres articuler ترابط فصول',
W60:'defense viva slides soutenance jury oral مناقشة لجنة',
T01:'explain simply steps expliquer progressivement تدريجي شرح',
T02:'prerequisites background knowledge acquis prealables مكتسبات مسبقة',
T03:'analogy metaphor analogie تشبيه',
T04:'worked example exemple resolu مثال محلول',
T05:'retrieval flashcards remember memoriser rappel تذكر استرجاع',
T06:'stuck understand error blocage erreur incomprehension تعثر خطا',
T07:'hint answer indice solution تلميح حل',
T08:'misconception misconception croyance idee fausse تصور خاطئ',
T09:'peer explain camarade pair زميل شرح',
T10:'uncertainty probability incertitude احتمالات يقين',
T11:'learning objectives outcomes acquis pedagogiques objectifs اهداف تعلم',
T12:'alignment assessment aligner objectifs evaluation مواءمة تقييم',
T13:'syllabus semester cours programme semestre مقرر فصل',
T14:'inclusion diverse besoins inclusif handicap دمج تنوع',
T15:'course evaluation redesign ameliorer cours retours تحسين مقرر',
T16:'lesson engagement interactive participation cours interactif حصة تفاعلية',
T17:'slides presentation diaporama diapositives شرائح عرض',
T18:'seminar discussion facilitation seminaire نقاش ندوة',
T19:'workshop lab practical atelier tp ورشة عملي',
T20:'accessible handout support accessible اتاحة مطوية',
T21:'exam blueprint examen bareme اختبار جدول',
T22:'mcq distractors multiple qcm choix distracteurs اختيار متعدد',
T23:'essay open question ouverte مقالي مفتوح',
T24:'authentic assessment real authentique situation واقعي مهمة',
T25:'exam items validity examen difficultes فقرات اختبار',
T26:'rubric criteria grading levels grille notation criteres bareme سلم تقدير معايير',
T27:'markers consistent graders calibration correcteurs harmoniser accord مصححين اتفاق',
T28:'constructive feedback actionable retroaction commentaires retour تغذية راجعة',
T29:'peer review classmates evaluation pairs اقران تقييم',
T30:'fairness bias feedback equite biais عدالة تحيز',
T31:'supervision expectations contrat encadrement اشراف توقعات',
T32:'onboard lab welcome accueil laboratoire مختبر جديد',
T33:'group meeting reunion equipe فريق اجتماع',
T34:'stalled stuck restart relancer retard bloque متعثر مشروع',
T35:'independence autonomy autonome autonomie استقلالية',
T36:'scope thesis topic memoire limiter sujet تحديد رسالة',
T37:'proposal rehearsal projet repeter مقترح تدريب',
T38:'chapter revision feedback chapitre corriger مراجعة فصل',
T39:'mock viva jury practice soutenance blanche محاكاة مناقشة',
T40:'submission thesis final depot memoire تسليم رسالة',
T41:'critical reading article lecture critique قراءة نقدية',
T42:'methods critique methode validite نقد منهج',
T43:'interpret chart axes lire graphique قراءة رسم',
T44:'debate interpretations debat interpretations مناظرة تفسيرات',
T45:'journal club article lecture نادي مقال',
T46:'ai policy classroom syllabus regles ia etudiants consignes سياسة استخدام',
T47:'hallucination chatbot answer output verifier reponse ia هلوسة اجابة',
T48:'plagiarism practice citation exercice citer سرقة توثيق',
T49:'portfolio process drafts demarche brouillons ملف مسار',
T50:'disclose ai use declaration declarer ia افصاح اصطناعي',
'quillratio':'pvalue inconsistent numbers statistics p values incoherence chiffres statistiques chiffres ارقام احصاء',
'quillratio-review':'review manuscript referee report critique manuscrit evaluer rapport relecture تحكيم مخطوطة'};
const clean=x=>x.toLowerCase().normalize('NFKD').replace(/\p{M}|ـ/gu,'').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\d]+/gu,' ').trim().split(' ');
const stop=new Set(clean('student researcher professor please can could how why which would should help with what where when without from the for this that about like want have need make not are into your our you my un une pour mes des que les comment quel quelle quels avec sans sur dans qui entre deux faire mon par est aux pas veux peux faut je moi nous devez leur dois ses plus article paper research etude recherche كيف من في بين على هل عند ما التي اريد دون هذا هذه عن عندي لدي بحث من فضلك'));
const stem=w=>/[\u0600-\u06ff]/.test(w)?w.replace(/^(?:[وفبك]?ال|لل)(?=...)/,'').replace(/(?:تين|ات|ين|ون|ها|هم|نا|يه|ه|ي)$/,''):w.replace(/ies$/,'y').replace(/(.{3})(?:es|s)$/,'$1').replace(/(.{4})(?:ements?|ation|ing|er|ez|ed|ent|e)$/,'$1');
const idx=new Map(),del=new Map();
function variants(w){return [w,...Array.from(w,(_,i)=>w.slice(0,i)+w.slice(i+1))]}
for(const s of skills){
 const add=(str,m)=>{for(let w of clean(str)){
 if(w.length<2||stop.has(w))continue;
 w=stem(w);if(w.length<2)continue;
 if(!idx.has(w)){idx.set(w,new Map());if(w.length>=5)for(const v of variants(w)){if(!del.has(v))del.set(v,[]);del.get(v).push(w)}}
 const bin=idx.get(w);bin.set(s,Math.max(bin.get(s)||0,m));
 }};
 add(s.name+' '+lex[s.id].slice(0,2).join(' '),1.25);
 add(lex[s.id].slice(2).join(' '),1);add(hints[s.id]||'',1.4);
 add([s.desc,s.tags,...s.prompts.map(p=>p.title)].join(' '),.65);
}
return (query,role='Researcher',profile={},lang='en')=>{
 const q=query.slice(0,320),old=prior(q,role,profile,lang);
 if(!q.trim()||old[0]?.score>=9999||/^(?:[stw]?p?\d{2,3}|quillratio(?:-review)?)$/i.test(q.trim()))return old;
 const scores=new Map(),votes=new Map();
 function push(s,v,why){const x=scores.get(s)||{s,score:0,why:[],task:old.find(r=>r.s.id===s.id)?.task};x.score+=v;x.why=[...new Set([...x.why,...why])].slice(0,6);scores.set(s,x)}
 const tokens=new Set(clean(q).filter(x=>!stop.has(x)&&(x.length>=3||['ia','ai','ci'].includes(x))).map(stem));
 for(const t of tokens){
 let w=t,f=1;
 if(!idx.has(t)&&t.length>=5){
 const c=new Set(variants(t).flatMap(v=>del.get(v)||[]).filter(x=>Math.abs(t.length-x.length)<=1));
 if(c.size===1){w=[...c][0];f=.72}
 }
 const bin=idx.get(w);if(!bin)continue;
 for(const [s,k] of bin){const v=votes.get(s)||{sum:0,terms:[]};v.sum+=f*k*Math.log(167/bin.size);v.terms.push(w);votes.set(s,v)}
 }
 for(const [s,v] of votes){
 if((tokens.size>=3&&v.terms.length<2)||v.sum<5.8)continue;
 push(s,v.sum+1.6*(v.terms.length-1)+(profile.prefer?.includes(s.id)?1:0)+(role==='Professor'&&s.suite==='Teach'?1.5:0),v.terms)
 }
 for(const [i,r] of old.slice(0,12).entries())push(r.s,Math.min(12,r.score/21)+10/(1+i),r.why||[]);
 if(lang==='en')for(const [i,r] of english(q,role,profile).slice(0,4).entries())if((i===0&&r.score>=70)||scores.has(r.s))push(r.s,8/(i+1),r.why||[]);
 return [...scores.values()].sort((a,b)=>b.score-a.score||a.s.id.localeCompare(b.s.id,'en'))
}
}
if(typeof module!=='undefined')module.exports=guided;
