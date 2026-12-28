// Original draft checkpoints. Each question names an uncertainty to resolve, never a model answer.
// SPDX-License-Identifier: Apache-2.0
// Embedded teaching text offered separately under CC BY 4.0 where rights apply.
const qrChecks=(()=>{
const rows={}
function add(ids,strings){for(const key of ids.split(' ')){if(rows[key]) throw Error(key);rows[key]=strings.split('|')}}
add("S01 S04 S05 S06","Whose experience would reverse the priority?|Quel point de vue changerait la priorité ?|من قد تغيّر تجربته ترتيب الأولويات؟")
add("S02 S11 W12","Which assumption may fail in the new setting?|Quelle hypothèse risque de céder dans le nouveau contexte ?|أي افتراض قد لا يصح في السياق الجديد؟")
add("S03 S24 S41 W30","What observation separates the two explanations?|Quelle observation départagerait les deux explications ?|ما الملاحظة التي تميّز بين التفسيرين؟")
add("S07 S09 W11 W13","Which search boundary limits the novelty claim?|Quelle limite de la recherche nuance la nouveauté annoncée ?|ما حدود البحث التي تقيّد ادعاء الجدة؟")
add("S08 W16 W18","Are the comparisons on the same scale and sample?|Les comparaisons portent-elles sur la même échelle et le même échantillon ?|هل المقارنات على المقياس والعينة نفسيهما؟")
add("S10 S42","What discrepancy would matter, and why?|Quel écart aurait une conséquence, et pourquoi ?|أي فرق له أثر ولماذا؟")
add("S12 S13 S16","Can the search retrieve a known record with a different label?|La recherche retrouve-t-elle une référence connue sous un autre terme ?|هل يسترجع البحث مرجعًا معروفًا بمصطلح مختلف؟")
add("S14 S15 S33","Could two accounts depend on one source?|Deux récits pourraient-ils dépendre d’une même source ?|هل تستند روايتان إلى مصدر واحد؟")
add("S17 S18","Which rule distinguishes exclusion from insufficient information?|Quelle règle distingue exclusion et information insuffisante ?|ما القاعدة التي تميّز الاستبعاد عن نقص المعلومات؟")
add("S19 W24","Can every count be traced to its original denominator?|Peut-on retrouver le dénominateur initial de chaque effectif ?|هل يمكن تتبع كل عدد إلى مقامه الأصلي؟")
add("S20 S48 W19","Which procedure was unreported and which was demonstrably omitted?|Quelle procédure est sans description et laquelle a été omise de façon démontrable ?|أي إجراء لم يوصف وأي إجراء ثبت أنه لم ينفذ؟")
add("S21 S36","How many independent units contribute information?|Combien d’unités indépendantes apportent de l’information ?|كم وحدة مستقلة توفر المعلومات؟")
add("S22 S31 W23 W28","Which passage resists the proposed interpretation?|Quel passage résiste à l’interprétation proposée ?|أي مقطع يعارض التفسير المقترح؟")
add("S23 S25 S28","Who disappears when the analysis population is defined?|Qui disparaît quand on définit la population analysée ?|من يُستبعد عند تحديد مجتمع التحليل؟")
add("S26 S29 W36","What else could this measure capture?|Quel autre phénomène cette mesure pourrait-elle saisir ?|ما الظاهرة الأخرى التي قد يقيسها هذا المؤشر؟")
add("S27 S30","Could the outcome have preceded exposure?|Le résultat a-t-il pu précéder l’exposition ?|هل يمكن أن تكون النتيجة قد سبقت التعرض؟")
add("S32","Which evidence streams can be linked at individual level?|Quelles données peut-on relier à l’échelle individuelle ?|أي بيانات يمكن ربطها على مستوى الفرد؟")
add("S34 S35 S37","What else changed with the assigned condition?|Qu’est-ce qui a aussi varié avec la condition attribuée ?|ما الذي تغيّر أيضًا مع الحالة المخصصة؟")
add("S38 W20","Which observations informed preprocessing choices?|Quelles observations ont guidé le prétraitement ?|أي مشاهدات أثّرت في قرارات المعالجة المسبقة؟")
add("S39","Which feasibility threshold was set before outcomes were seen?|Quel seuil de faisabilité était fixé avant les résultats ?|ما حد الجدوى المحدد قبل الاطلاع على النتائج؟")
add("S40 S43 S44 W01","Which premise carries the most fragile inference?|Quelle prémisse soutient l’inférence la plus fragile ?|ما المقدمة التي يستند إليها أضعف استدلال؟")
add("S45 W04 W17","Where exactly does the cited version support the wording?|Où la version citée justifie-t-elle précisément cette formulation ?|أين في النسخة المستشهد بها ما يسند هذه الصياغة تحديدًا؟")
add("S46 S47 S49 W48 W49","Who can authorize this statement or release?|Qui peut autoriser cette déclaration ou diffusion ?|من يملك صلاحية الموافقة على هذا التصريح أو النشر؟")
add("S50 S51 S53 W56","What fallback is possible if approval is delayed?|Quel repli est possible si l’autorisation tarde ?|ما البديل إذا تأخرت الموافقة؟")
add("S52 S54 W22","Which exact input revision produced the reported result?|Quelle version des entrées a produit le résultat annoncé ?|أي نسخة من المدخلات أنتجت النتيجة المذكورة؟")
add("W02 W05 W10","What justifies the transition to the next claim?|Qu’est-ce qui justifie le passage à l’affirmation suivante ?|ما الذي يبرر الانتقال إلى الادعاء التالي؟")
add("W03 W06 W07 W08 W09","Which scope restriction must survive compression?|Quelle limite de portée doit rester après réduction ?|ما قيد النطاق الذي يجب أن يبقى بعد الاختصار؟")
add("W14 W29","Which question was specified before inspecting the results?|Quelle question était fixée avant l’examen des résultats ?|أي سؤال حُدد قبل فحص النتائج؟")
add("W15 W57","Which source complicates the proposed grouping?|Quelle source remet en cause le regroupement proposé ?|أي مصدر يتحدى التصنيف المقترح؟")
add("W21 W25","Which reference group and units define the estimate?|Quel groupe de référence et quelles unités définissent l’estimation ?|ما المجموعة المرجعية ووحدات التقدير؟")
add("W26 W27","Which contrast and uncertainty interval answer the question?|Quel contraste et quel intervalle d’incertitude répondent à la question ?|ما المقارنة ومجال عدم اليقين اللذان يجيبان عن السؤال؟")
add("W31 W32 W33","Which decision goes beyond the measured outcome?|Quelle décision dépasse ce que permet le résultat mesuré ?|أي قرار يتجاوز ما تتيحه النتيجة المقاسة؟")
add("W34 W35 W37 W38 W39","Whose voice, level of certainty or agency changed?|La voix, le degré de certitude ou l’acteur ont-ils changé ?|هل تغيّر صوت الكاتب أو درجة اليقين أو الفاعل؟")
add("W40 W41 W42 W43 W44","Which scale, denominator or interval could be misread?|Quelle échelle, quel dénominateur ou quel intervalle prête à confusion ?|أي مقياس أو مقام أو مجال قد يُفهم خطأ؟")
add("W45 W46 W47","Which requirement is traceable to current venue instructions?|Quelle exigence figure dans les consignes actuelles de la revue ?|أي شرط ورد في تعليمات المجلة الحالية؟")
add("W50 W51 W52 W53 W54","Where can a reader verify each claimed change?|Où vérifier chaque modification annoncée ?|أين يمكن التحقق من كل تعديل معلن؟")
add("W55 W58 W59 W60","Which chapter supplies the missing link in this defense?|Quel chapitre apporte le lien manquant dans cette défense ?|أي فصل يوفّر الحلقة المفقودة في هذا الدفاع؟")
add("quillratio","Do statistic, test family and p-value belong to one unadjusted outcome?|La statistique, la famille de tests et la valeur p concernent-elles un même résultat non ajusté ?|هل تنتمي الإحصائية وعائلة الاختبار وقيمة p إلى نتيجة واحدة غير معدلة؟")
add("quillratio-review","Which criticism would disappear if missing evidence were supplied?|Quelle critique disparaîtrait si la preuve manquante était fournie ?|أي نقد يزول إذا قُدم الدليل الناقص؟")
add("T01 T02 T03 T04 T05","Can the learner transfer the rule to a counterexample?|L’élève peut-il appliquer la règle à un contre-exemple ?|هل يستطيع المتعلم تطبيق القاعدة على مثال مضاد؟")
add("T06 T07 T08 T09 T10","What one question diagnoses the error without revealing the answer?|Quelle question révèle l’erreur sans livrer la réponse ?|ما السؤال الذي يكشف الخطأ دون كشف الجواب؟")
add("T11 T12 T13 T14 T15","What observable action would demonstrate this outcome?|Quelle action observable démontrerait cet acquis ?|ما الفعل القابل للملاحظة الذي يدل على تحقق الهدف؟")
add("T16 T17 T18 T19 T20","What equivalent route is available without the visual or device?|Quel parcours équivalent existe sans le visuel ou l’appareil ?|ما المسار المكافئ دون الصورة أو الجهاز؟")
add("T21 T22 T23 T24 T25","What unintended cue could reward guessing?|Quel indice involontaire favoriserait la devinette ?|ما التلميح غير المقصود الذي قد يكافئ التخمين؟")
add("T26 T27 T28 T29 T30","What evidence would make two assessors agree?|Quelle preuve permettrait à deux évaluateurs de s’accorder ?|ما الدليل الذي قد يحقق اتفاق المقيمين؟")
add("T31 T32 T33 T34 T35","Which decision remains with the learner?|Quelle décision reste à la charge de l’apprenant ?|أي قرار يبقى بيد المتعلم؟")
add("T36 T37 T38 T39 T40","What can the candidate defend independently?|Que peut défendre la personne candidate sans aide ?|عمّ يستطيع المرشح الدفاع دون مساعدة؟")
add("T41 T42 T43 T44 T45","Which source detail could overturn this reading?|Quel détail de la source pourrait renverser cette lecture ?|ما التفصيل في المصدر الذي قد يقلب هذه القراءة؟")
add("T46 T47 T48 T49 T50","What evidence documents permitted help and independent work?|Quelle trace distingue aide autorisée et travail autonome ?|ما السجل الذي يميز المساعدة المسموحة عن العمل المستقل؟")
return rows
})()
const qrDistinct={
 TP013:'Can one answer be recalled without seeing the explanation?|Peut-on retrouver une réponse sans voir son explication ?|هل يمكن استرجاع إجابة دون رؤية الشرح؟',
 TP014:'When should a missed item be tried again?|Quand reprendre un élément oublié ?|متى يُعاد اختبار العنصر المنسي؟',
 TP064:'Which misconception makes one distractor attractive?|Quelle erreur rend un distracteur plausible ?|أي تصور خاطئ يجعل أحد البدائل المغلوطة معقولًا؟',
 TP065:'Which unstated assumption could make two options defensible?|Quelle hypothèse implicite permettrait de défendre deux options ?|أي افتراض ضمني يجعل خيارين قابلين للدفاع؟',
 TP088:'What observable action could replace a personality label?|Quel acte observable peut remplacer un jugement sur la personne ?|ما الفعل الملحوظ الذي يمكن أن يحل محل وصف الشخصية؟',
 TP089:'Would exchanging the authors’ names change the feedback?|Le retour changerait-il en permutant les noms ?|هل يتغير التعليق إذا تبادل الكاتبان الاسمين؟',
 TP115:'Which opening question leaves all later probes for after the answer?|Quelle question initiale laisse les relances pour après la réponse ?|ما السؤال الافتتاحي الذي يؤجل المتابعة إلى ما بعد الإجابة؟',
 TP116:'Which observation could refute the weakest premise?|Quelle observation réfuterait la prémisse la plus faible ?|ما الملاحظة التي قد تدحض أضعف مقدمة؟',
 TP136:'Which exact policy clause applies to this action?|Quelle clause précise du règlement couvre cette action ?|أي بند محدد من السياسة يسري على هذا الإجراء؟',
 TP137:'Can someone demonstrate the same skill without an AI account?|Peut-on démontrer le même acquis sans compte d’IA ?|هل يمكن إظهار المهارة نفسها دون حساب ذكاء اصطناعي؟'
}
function qualitySkill(id,lang,role,taskID=''){
const n={en:0,fr:1,ar:2}[lang]??0
const q=qrDistinct[taskID]?.split('|')[n]||qrChecks[id]?.[n]
if(!q)return ''
const mode=role==='Student'?['Only when allowed, ask one question and wait.','Si autorisé, poser une seule question puis attendre.','عند السماح فقط، اطرح سؤالًا واحدًا وانتظر.']:role==='Professor'?['Instructor copy only. Ask for one observable reason.','Fiche enseignant seulement. Demander une justification observable.','لنسخة المدرّس فقط. اطلب تبريرًا قابلًا للملاحظة.']:['Resolve from a source location or mark unresolved.','Justifier par un passage précis ou laisser en suspens.','استند إلى موضع محدد في المصدر أو اترك المسألة معلقة.']
return mode[n]+' '+q
}
const qrRouteTopics={
medicine:'Visits or people?|Visites ou personnes ?|زيارات أم أشخاص؟',
'nursing-allied-health':'Duplicate forms?|Formulaires en double ?|استمارات مكررة؟',
'public-health':'Who can cross the bridge?|Qui peut traverser le pont ?|من يستطيع عبور الجسر؟',
'biology-ecology':'Comparable survey effort?|Effort de prospection comparable ?|هل جهود المسح متقاربة؟',
neuroscience:'When was the region chosen?|Quand la région a-t-elle été choisie ?|متى حُددت المنطقة؟',
'nutrition-food-science':'Purchase or consumption?|Achat ou consommation ?|شراء أم استهلاك؟',
mathematics:'All or some integers?|Tous les entiers ou certains ?|كل الأعداد الصحيحة أم بعضها؟',
statistics:'Can the missing score change the sign?|La note manquante peut-elle inverser le signe ?|هل تقلب الدرجة المفقودة الإشارة؟',
physics:'How precise is the clock?|Quelle précision pour le chronomètre ?|ما دقة المؤقت؟',
chemistry:'Which peaks are beyond the scan?|Quels pics dépassent la plage mesurée ?|ما القمم خارج نطاق المسح؟',
'earth-ocean-sciences':'Matching tidal states?|Marées comparables ?|هل حالتا المد متماثلتان؟',
astronomy:'Is the period close to the sampling interval?|Période proche du pas de mesure ?|هل تقترب الدورة من فاصل الرصد؟',
'computer-science-ai':'Unseen records or unseen people?|Nouveaux dossiers ou nouvelles personnes ?|سجلات جديدة أم أشخاص جدد؟',
'data-information-science':'Which language informed tuning?|Quelle langue a servi au réglage ?|أي لغة استُخدمت في الضبط؟',
'electrical-engineering':'What short events disappear?|Quels événements brefs disparaissent ?|ما الأحداث القصيرة التي تختفي؟',
'mechanical-engineering':'Which loads informed calibration?|Quelles charges ont servi à l’étalonnage ?|ما الأحمال المستخدمة للمعايرة؟',
'civil-engineering':'When did the roadworks end?|Quand le chantier a-t-il pris fin ?|متى انتهت أشغال الطريق؟',
'architecture-urban-planning':'Same time of day?|Même heure de la journée ?|هل ساعة الرصد واحدة؟',
psychology:'Same meaning across versions?|Même sens entre les versions ?|هل المعنى واحد عبر النسخ؟',
education:'Who took the final test?|Qui a passé le test final ?|من أدى الاختبار النهائي؟',
'sociology-social-work':'Who could enter the library?|Qui pouvait entrer à la bibliothèque ?|من استطاع دخول المكتبة؟',
'anthropology-archaeology':'Which testimony is restricted?|Quel témoignage est restreint ?|ما الشهادة المقيدة؟',
'political-science-policy':'Announcement or implementation?|Annonce ou mise en œuvre ?|إعلان أم تنفيذ؟',
law:'Which statutory text applied?|Quelle version du texte était applicable ?|أي صيغة للنص كانت سارية؟',
history:'Which records are independent?|Quelles archives sont indépendantes ?|ما الوثائق المستقلة؟',
'philosophy-religion':'What connects equal treatment to fairness?|Quel lien entre égalité de traitement et équité ?|ما صلة تساوي المعاملة بالإنصاف؟',
'literature-languages':'Whose judgment is translated?|De qui traduit-on le jugement ?|حُكم من نترجم؟',
linguistics:'Which tokens belong to one speaker?|Quels mots viennent du même locuteur ?|ما الكلمات الصادرة عن متحدث واحد؟',
'media-communication':'How many independent sources?|Combien de sources indépendantes ?|كم مصدرًا مستقلًا؟',
'arts-music-design':'Where was each visitor standing?|Où se tenait chaque personne ?|أين وقف كل زائر؟',
economics:'Nominal or inflation-adjusted fare?|Tarif nominal ou corrigé de l’inflation ?|تعرفة اسمية أم معدلة للتضخم؟',
'business-management':'Equal follow-up time?|Même durée de suivi ?|هل مدة المتابعة واحدة؟',
'finance-accounting':'Which expense is excluded?|Quelle charge est exclue ?|أي نفقة مستبعدة؟',
'environment-climate':'Same month and land use?|Même mois et même usage du sol ?|هل الشهر واستخدام الأرض متماثلان؟',
'agriculture-veterinary-science':'Weight farms or plots?|Pondérer les fermes ou les parcelles ?|الترجيح بالمزارع أم بالقطع؟',
'interdisciplinary-research':'Which trips leave no trace?|Quels trajets ne laissent aucune trace ?|أي رحلات لا تترك أثرًا؟'
}
const qrSteps={
 Researcher:['Record the target and unit.|Préciser la cible et l’unité.|حدّد الهدف والوحدة.','Carry one source reference forward.|Transmettre une référence précise.|انقل مرجعًا محددًا.','Test one rival reading.|Tester une autre lecture.|اختبر قراءة بديلة.','Draft a bounded claim.|Rédiger une conclusion délimitée.|صغ استنتاجًا محدد النطاق.','Record what would change it.|Indiquer ce qui la modifierait.|سجّل ما قد يغيره.'],
 Professor:['Name an observable outcome.|Nommer un acquis observable.|حدّد هدفًا ملحوظًا.','Set a short independent task.|Prévoir un exercice individuel bref.|صمم مهمة فردية قصيرة.','Collect two plausible readings.|Recueillir deux lectures plausibles.|اجمع قراءتين محتملتين.','Write an evidence criterion.|Rédiger un critère de preuve.|اكتب معيارًا للدليل.','Set a revision request.|Demander une révision précise.|اطلب تعديلًا محددًا.'],
 Student:['State what you already know.|Indique tes acquis.|اذكر ما تعرفه.','Locate one relevant detail.|Repère un détail pertinent.|حدّد تفصيلًا ذا صلة.','Record your own attempt.|Note ton propre essai.|سجّل محاولتك.','Name what remains uncertain.|Nomme ce qui reste incertain.|حدّد ما يبقى مجهولًا.','Explain your reasoning unaided.|Explique ta démarche sans aide.|اشرح استدلالك دون مساعدة.']
}
function qualityRoute(key,lang,role,index){
 const n={en:0,fr:1,ar:2}[lang]??0
 const source=['Full English packet only. Keep the short case separate.','Dossier anglais uniquement. Traiter le cas court à part.','للملف الإنجليزي الكامل فقط. أبقِ الحالة القصيرة منفصلة.'][n]
 return [qrSteps[role]?.[index]?.split('|')[n],index===0?source:'',index===0?qrRouteTopics[key]?.split('|')[n]:''].filter(Boolean).join(' ')
}
if(typeof module==='object'&&module.exports)module.exports={qualitySkill,qualityRoute,qrChecks,qrRouteTopics}
