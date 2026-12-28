// Short independent activities. Always retain access to the complete English originals.
const companion={
 packetLabel:['Route evidence · English packet only','Parcours · dossier anglais uniquement','أدلة المسار · الملف الإنجليزي فقط'],
 ownCase:['Exit route and use my own material','Quitter le parcours et utiliser mon document','غادر المسار لاستخدام مادتي'],
 focusAction:['Do the opening task first. Use only the supporting checks relevant to it. Keep optional examples separate.','Commencez par la consigne principale. Retenez les vérifications pertinentes. Gardez les exemples facultatifs à part.','ابدأ بالمهمة الأساسية وطبّق الفحوص ذات الصلة فقط. أبقِ الأمثلة الاختيارية منفصلة.'],
 routes:['Choose a starting point','Choisir un point de départ','اختر نقطة بداية'],
 routeHelp:['Compare the options below. Switch to the directory if none fits.','Comparez les pistes ci-dessous. Si aucune ne convient, consultez le répertoire.','قارن الخيارات أدناه. إذا لم يناسبك أي منها فارجع إلى الدليل.'],
 evidence:['Give a location for each source claim or mark it unresolved. State one limitation and a check that could change the decision.','Indiquez où vérifier chaque affirmation ou marquez-la comme non vérifiée. Précisez une limite et une vérification qui pourrait modifier la décision.','حدّد موضع كل ادعاء في المصدر أو صنّفه غير متحقق منه. اذكر قيدًا وفحصًا قد يغيّر القرار.'],
 brief:['Use the short task only','Utiliser uniquement la consigne courte','استخدم المهمة الموجزة فقط'],
 compact:['Short task · adapted for practice','Consigne courte adaptée pour la pratique','مهمة موجزة مُعدّة للتدريب'],
 limit:['The short task is an adaptation. Consult the full English instructions for technical details.','La consigne courte est une adaptation. Consultez la version anglaise complète pour les précisions techniques.','المهمة الموجزة صياغة مختصرة للتدريب. راجع النص الإنجليزي الكامل للتفاصيل التقنية.'],
 unsupported:['This excerpt or mapping cannot be checked. Keep qualifiers intact. Verify the original analysis independently.','Extrait ou correspondance hors périmètre. Conservez les réserves. Vérifiez vous-même l’analyse originale.','يتعذّر فحص المقطع أو إسناد القيم. احتفظ بالقيود وراجع التحليل الأصلي بصورة مستقلة.'],
 deferFile:['Save an unresolved check','Enregistrer une vérification en attente','احفظ فحصًا لم يُحسم'],
 outstanding:['Unverified · no statistical conclusion. Record the source, outcome, test, adjustment and sidedness for independent review.','Non vérifié. Aucune conclusion statistique. Notez la source, le critère, le test, l’ajustement et le caractère uni- ou bilatéral pour une vérification indépendante.','لم يُتحقق من النتيجة ولا يمكن استنتاج حكم إحصائي. دوّن المصدر والنتيجة والاختبار والتعديل وما إذا كان الاختبار أحادي الطرف أو ثنائيه للمراجعة المستقلة.'],
 limits:['In one synthetic trial, 43 of 90 relevant requests had a suitable first suggestion. Check the task before copying.','Dans un essai simulé, la première suggestion convenait à 43 des 90 demandes pertinentes. Vérifiez la tâche avant de copier.','في تجربة اصطناعية ناسب الاقتراح الأول 43 طلبًا من أصل 90 طلبًا ذا صلة. راجع المهمة قبل النسخ.'],
 details:['Why check the wording?','Pourquoi vérifier le sens ?','لماذا نراجع المعنى؟'],
 words:['Only 17 of 30 substantive English edits raised priority alerts in a fresh synthetic trial. Check who, when, where, units, exceptions and attribution line by line. For translations, use a bilingual reader.','Dans un nouvel essai simulé en anglais, seules 17 modifications de fond sur 30 ont déclenché une alerte prioritaire. Vérifiez les personnes, dates, lieux, unités, exceptions et attributions ligne par ligne. Faites relire la traduction par une personne bilingue.','في اختبار اصطناعي جديد بالإنجليزية ظهرت تنبيهات ذات أولوية في 17 تغييرًا جوهريًا فقط من أصل 30. راجع الأشخاص والتوقيت والمكان والوحدات والاستثناءات ونسبة الأقوال سطرًا بسطر. اطلب مراجعة الترجمة من قارئ ثنائي اللغة.'],
 format:['The automatic reader recognized 0 of 24 new prose examples. Use only a single contiguous English result. Never edit a passage to force acceptance.','La lecture automatique n’a reconnu aucun des 24 nouveaux exemples en prose. Utilisez un seul résultat continu en anglais. Ne modifiez jamais un passage pour le faire accepter.','لم يتعرّف القارئ التلقائي على أي من الأمثلة النثرية الجديدة وعددها 24. استخدم نتيجة واحدة متصلة بالإنجليزية ولا تعدّل النص لفرض قبوله.']
};
const pathsPlus=[
 ['S23 S07 S24 S27 S36','Plan a study','Préparer une étude','خطّط لدراسة'],
 ['S13 S17 S18 S19 S20','Review literature','Examiner la littérature','راجع الأدبيات'],
 ['W01 W07 W26 W17 W04','Write a paper','Rédiger un article','اكتب بحثًا'],
 ['quillratio-review S44 S45 S48 S52','Review a draft','Évaluer un texte','راجع مسودة'],
 ['T11 T18 T26 T28 T46','Teach a class','Préparer un cours','حضّر درسًا']
];
