// English intent lexicon. Alternatives are regular expressions over normalized words.
// Keep the concept ID independent of interface language and of profile values.
const qrConcepts=String.raw`
S01 real world problem|investigable|problem statement|research problem
S02 theor(y|ies|etical).*(pick|choose|apply|transfer|adapt)|apply.*theory|theoretical framework
S03 anomal|outlier|unexpected|sudden|abrupt|odd (result|finding)|revers.*(trend|direction)
S04 (resident|communit|stakeholder).*(matter|need|priorit)|matter most.*(people|resident)|community input
S05 (budget|limited|afford|cheap|resources).*(idea|project)|(idea|project).*(tiny|limited|afford|constraint)
S06 (choose|pick|select|prioriti[sz]e|rank|between).*(research topic|ideas|topics|projects)
S07 research gap|gap.*(evidence|literature|research|field)|missing.*literature|understudied|not been (studied|explored)
S08 closest published|prior art|similar.*project|how.*differs|closest (study|paper|work)|most similar|nearest (paper|work)
S09 novelty|already been done|actually new|originality
S10 replicat.*(worth|reason|rationale)|replicate.*(study|experiment)
S11 contribution.*(field|knowledge)|what.*add.*literature
S12 search terms|synonym|controlled vocabulary|terminology.*search|mesh terms
S13 search.*(query|string|terms)|literature search|search (string|query|strategy)|boolean|pubmed|database search|search.*database
S14 forward cit|backward cit|snowball|built on|cited by|who cit|follow.*reference
S15 gr[ae]y literature|unpublished (report|stud)|outside.*journal
S16 update.*search|search alert|search log
S17 systematic review|review protocol|scoping review|prisma
S18 (include|exclude|reject|eligib).*abstract|shortlist.*papers|screen.*(paper|abstract|article|stud)|inclusion|exclusion criteria|eligib|abstracts.*(keep|qualify|include)
S19 compar.*(papers|articles).*table|extract.*(data|evidence|stud)|extraction|notes.*(articles|paper)|evidence (table|matrix)
S20 research strong enough|bias.*(stud|paper|survey|trial|article)|risk of bias|apprais
S21 meta ?analy|pool.*(estimate|stud|effect|result)|forest plot|heterogeneity
S22 qualitative synthesis|synthesi.*(theme|qualitative)|meta ethnograph
S23 research question|narrow.*(idea|project|question)|answerable|testable question|too broad
S24 hypothes(is|es)|falsifia|testable prediction
S25 estimand|target (contrast|effect)|treatment effect.*defin
S26 operationali[sz]|working definition|defin.*(concept|construct)
S27 (choos|between|which|compar|select).*(study design|designs|ethnograph|cross sectional|longitudinal|cohort)|study design
S28 (obtain|select|choose).*sample|sampl(ing|e frame)|draw.*sample|representative sample|recruitment|who.*recruit|underrepresent
S29 consisten.*(cod|observer)|agreement.*(cod|rater)|(reliab|valid|measure).*(scale|instrument|questionnaire|construct)|measurement|raters|code.*consisten|interrater|something.*measure|validity
S30 causal|confound|causation|cause and effect|reverse caus|caus.*observational|correlation.*cause
S31 interview (guide|question|prompt)|focus group|thematic analysis|code.*transcript|open ended interview|qualitative (research|interview|coding)
S32 mixed method|combin.*(interview|survey|qualitative)|integrat.*quantitative
S33 (historical|original).*document|primary sourc|archive|diaries|historical (letter|record|source)|source (critici|trust)|provenance
S34 control group|comparator|positive control|negative control|baseline.*compar
S35 randomi[sz]|allocat|assign.*(arm|group|condition)|divide.*(group|condition)
S36 detect.*difference|smallest.*detect|how large.*sample|power analys|statistical power|sample size|how many.*(need|recruit|participants|responses)|margin of error
S37 factorial|two factors|interaction.*experiment
S38 train.*(test|valid)|cross valid|holdout|held out|leakage|data split
S39 feasi.*stud|go ahead.*trial|proceed.*trial|stop.*trial|pilot (stud|trial|decision)|feasibility study|go no go
S40 premise|unstated assumption|reconstruct.*argument
S41 rival|alternative explanation|else.*explain|competing explanation
S42 robust|sensitivity analys|specification curve
S43 proof\b|theorem|counterexample|induction step|mathematical argument
S44 overclaim|overstat|too strong|claim.*(support|warrant|justify|evidence)
S45 (citation|reference|sourc).*(fake|verify|support|trace|real|accurate|exist|invent)|check (my |these )?(citations|references)|fabricated (reference|citation)
S46 author(ship| order| credit)|first author|listed as author|contribut.*credit
S47 data (management|privacy|storage|protection|retention)|de ?identif|anonymi|consent.*shar|sensitive data
S48 reporting (guideline|standard|checklist)|consort|strobe|arrive guideline
S49 (ai|chatgpt).*(research ethic|research workflow|responsibl)|permitted.*ai
S50 timeline|milestone|gantt|project plan
S51 budget|project cost|unit cost
S52 reproduc.*(analysis|environment|workspace|code|result)|run.*another computer|rerun|dependenc|folder structure
S53 (supervis|advis).*(meeting|agenda)|meet.*(supervisor|advisor)
S54 hand ?over|hand off|take over.*project|leaving.*lab
W01 argument structure|logical order|outline.*(essay|paper|article)
W02 topic sentence|paragraph (structure|coherence)
W03 plain language|lay audience|non specialist|general public
W04 draft.*(evidence|notes)|notes.*(paragraph|draft)
W05 transition|flow.*(paragraph|section)|paragraph.*flow|cohesion
W06 (paper|article|study|thesis|catchy|better) title|title for|improve.*title
W07 summary.*(conference|journal)|abstract
W08 (unstructured|narrative) abstract
W09 keywords|highlights|plain language summary
W10 (begin|start|open).*(essay|article|paper|dissertation)|motivate.*study|introduction|opening paragraph|hook.*reader
W11 (state|articulat|write|phrasing).*gap
W12 theoretical (position|lens)|position.*theor
W13 contribution statement|write.*contribution
W14 aim.*objective|write.*(hypoth|objective)
W15 literature review|related work|synthesi.*(literature|paper|articles|source)
W16 contradict.*(stud|paper|finding)|conflicting (finding|results|studies)
W17 patchwriting|avoid.*copying|paraphras|plagiari|own words|quot.*accur|quote.*original
W18 compar.*prior work
W19 describ.*study design|report.*design
W20 report.*(cleaning|preprocess)|write.*preprocess
W21 statistical methods|analysis section|report.*regression
W22 computational methods|report.*(software|version|hyperparameter)
W23 report.*interview|qualitative methods
W24 (considered|recruited|excluded).*(excluded|analy[zs]ed)|lost to follow|attrition|participant flow|flow diagram|dropout
W25 report.{0,30}(effect|odds ratio|confidence interval|estimate|risk ratio)|effect size
W26 cross.*(null|zero)|statistical significance|null result|not significant|no significant|non ?signific|p ?value.*(large|above)|includes zero|crosses (zero|one)
W27 subgroup|report.*sensitivity
W28 interview.*theme|report.*(quotes|themes)|qualitative findings
W29 discussion (section|opening)|start.*discussion
W30 mechanis.*(explain|interpret)|explain.*mechanism
W31 limits of|generalizab|caveats|limitation|limitations|weaknesses.*discussion
W32 policy recommendation|practical implication
W33 conclusion|closing paragraph
W34 my voice|author voice|sound like me|writing style
W35 concise|shorten|word count|wordy|trim|cut.*words
W36 consistent term|terminology consistency|acronyms
W37 translat|bilingual edit
W38 grammar|proofread|sentence clarity
W39 compare drafts|meaning.*chang|chang.*meaning|meaning drift
W40 (which|choose|best).*(plot|chart|graph|visuali)|visuali[sz]e
W41 legend.*plot|caption.*chart|(plot|figure|image|graph) (caption|legend)|caption.*figure
W42 table (note|footnote|caption)
W43 alt text|alternative text|screen reader.*(graph|chart|figure)
W44 misleading|truncated axis|distort.*(graph|plot|figure)
W45 shortlist.*journal|journal.*(scope|audience|readership)|target journal|(journal|venue).*(fit|choose|submit)|where.*publish|choose.*journal
W46 before.*submit|submission checklist
W47 cover letter|letter to.*editor
W48 conflict of interest|funding statement|declaration|competing interest
W49 availability statement|data sharing statement
W50 reviewers.*(conflict|oppos|contradict)|prioriti.*comments
W51 response letter|referee report|(respond|reply|response|answer|letter).*reviewer|reviewer.*(reply|response)|rebuttal
W52 disagree.*reviewer|push back.*reviewer|reviewer.*disagree
W53 check.*revision|track.*reviewer
W54 resubmi|revision summary
W55 (thesis|dissertation).*chapters|chapters.*(thesis|dissertation)|thesis structure|chapter order|organize.*(dissertation|thesis)
W56 grant|funding application|specific aims|research proposal
W57 literature chapter
W58 methods chapter
W59 integrat.*chapters
W60 defending|viva|thesis defen|defend.*(thesis|dissertation)|prepare.*defen
T01 explain.*(beginner|simple|concept|new to)|simplify.*concept
T02 prerequisit|prior knowledge|before.*learn
T03 analogy|analogies|metaphor
T04 walk.*example|worked example|step by step example
T05 study schedule|memorise|recall.*exam|how to study|revision plan|retrieval|memorize|quiz me|flashcard|spaced|study.*exam
T06 diagnose.*(confusion|understand)|probe.*understand
T07 hints?\b|stuck.*(problem|solve)|without.*answer
T08 misconception|common mistake|misunderstand
T09 teach back|explain.*novice
T10 calibrate.*confidence|uncertainty.*class
T11 what.*learners.*able|learning (outcome|goal|objective)
T12 exam.*syllabus|align.*(assignment|objective|assessment|outcome)
T13 syllabus|course outline|weekly schedule
T14 accommodat|inclusive|accessible.*(course|class|assessment)
T15 course feedback|improve.*course
T16 teach.*(class|lecture).*minute|lesson plan|interactive lecture|plan.*lesson|engaging lecture
T17 lecture slides|slide deck|slides for
T18 classroom discussion|seminar discussion|case discussion
T19 workshop|hands on|practical class
T20 handout|worksheet
T21 exam blueprint|assessment plan
T22 wrong answer|multiple choice|distractor|mcq|quiz question
T23 open ended question|essay question
T24 authentic assessment|real world assignment
T25 item analysis|bad exam|test quality
T26 rubric|marking (scheme|criteria)|grading criteria
T27 same mark|graders|markers|grading consistency|calibrat.*grad
T28 (comment|feedback).*student|mark.*draft|constructive feedback|feedback.*(essay|draft|student|assignment)
T29 self assessment|peer feedback|peer assessment
T30 biased (feedback|grading)|grading bias
T31 mentoring agreement|supervis.*expectation
T32 on ?board|new lab member
T33 lab meeting|group meeting
T34 project.*(stalled|stuck|behind)
T35 mentor.*indepen
T36 (dissertation|thesis).*(scope|topic|narrow|semester)|narrow.*thesis
T37 (mock|practice|pitch|present).*proposal|proposal.*(panel|pitch|present)|proposal defen
T38 chapter feedback
T39 mock (defen|viva)|simulate.*defen
T40 finish.*(thesis|dissertation)
T41 read\b.*(paper|article)|critical reading
T42 critiqu.*method|compar.*(strength|weakness)
T43 interpret.*(plot|chart|graph)
T44 debate|competing interpretation
T45 journal club
T46 (course|assignment|class|students).*\b(ai|chatgpt)\b|generative ai.*rule|ai policy|ai\b.*(class|course|assignment rules)
T47 hallucination|ai\b.*(fact check|accuracy)|check.*ai answer
T48 (teach|practice).*cit|citation style|how.*cite
T49 portfolio|process assessment
T50 disclos.*ai|ai.*reflection
quillratio p values?\b|verify.*(statistic|number|metric|result)|check.*(statistic|p value|number|auroc)|t test.*consisten
quillratio-review (review|critique|assess|referee).*(manuscript|my paper|submission)|manuscript review|peer review.*paper
`.trim().split("\n").map(row=>{const i=row.indexOf(" ");return [row.slice(0,i),new RegExp("\\b(?:"+row.slice(i+1)+")","i")]});
if(typeof module!=="undefined")module.exports=qrConcepts;
