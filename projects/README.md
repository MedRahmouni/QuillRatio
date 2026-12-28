# Worked projects · Multilingual pilot

Open the [gallery](index.html) in an extracted copy. Choose English, Français or العربية. In a project, select a second language to compare the question, task, method and interpretation. The reading pane preserves the original English for fictional quotations and adds a gloss where appropriate. Counts, IDs and units come from a single [source packet](sources.json). All records, witnesses and replies are invented for teaching. They supply no evidence about actual people, events or research findings.

**Translations are drafts.** All 157 project keys have English, French and Arabic text. No subject specialist or independent native speaker has signed off. This coverage applies to the six projects only. Language changes retain the selected project and notes. Unsupported language requests, including Persian, display an English fallback notice. No external fonts, scripts, account or model are needed.

## What to give each participant

- **Researcher.** Reconstruct the question from the four rows. Document the design choice and intermediate results. Open the worked reasoning only after trying. Challenge the flawed draft against its source and revise it. Test what survives the changed condition.
- **Professor.** Distribute only the single HTML learner sheet from the desired language. It includes all records for that task and can be printed independently. The complete application includes public keys. Never use these cases as secret exams. Use the 3, 7, 5 and 5 minute prompts for discussion and accept supported alternatives. Each sheet and each instructor key has two A4 pages at the tested settings. Keep both pages together. The key repeats the evidence and questions for instructor use.
- **Student.** Check the rules first and stop if help is prohibited. Enter your own reasoning. Each stage shows your preceding note and the original evidence. Download your notes before leaving. Ask for feedback through an authorized course channel. The student interface has no model solution or key link. The full application contains answers and allows role switching, so it cannot protect an assessment.

The evidence log is separate for each role and project and held in page memory. Reloading clears it. Text exports contain the source record, flawed draft, transfer prompt and your own notes. Avoid private text. Downloads persist outside the page. Use a fresh session between participants.

## Six complete cases

| ID | Research decision | Reproducible handoff | Learner sheets | Instructor keys |
|---|---|---|---|---|
| [Q01](index.html#Q01) | Quantitative · Which archive service mix matters? | Four counts → aggregate and standardized rates → correct a causal claim → change weights | [EN](sheets/Q01-en.html) · [FR](sheets/Q01-fr.html) · [AR](sheets/Q01-ar.html) | [EN](keys/Q01-en.html) · [FR](keys/Q01-fr.html) · [AR](keys/Q01-ar.html) |
| [Q02](index.html#Q02) | Qualitative · Independence at a museum kiosk | Four replies → clause codes and conflicting meanings → reinterpret a preference → distinguish earlier from current help | [EN](sheets/Q02-en.html) · [FR](sheets/Q02-fr.html) · [AR](sheets/Q02-ar.html) | [EN](keys/Q02-en.html) · [FR](keys/Q02-fr.html) · [AR](keys/Q02-ar.html) |
| [Q03](index.html#Q03) | Computational · A detector that remembers IDs | Eight labels → lookup and majority fallback → report test units → leave one device out | [EN](sheets/Q03-en.html) · [FR](sheets/Q03-fr.html) · [AR](sheets/Q03-ar.html) | [EN](keys/Q03-en.html) · [FR](keys/Q03-fr.html) · [AR](keys/Q03-ar.html) |
| [Q04](index.html#Q04) | Experimental · A film on a solar panel | Sixteen readings → eight panel means → four randomized contrasts → add an adverse pair | [EN](sheets/Q04-en.html) · [FR](sheets/Q04-fr.html) · [AR](sheets/Q04-ar.html) | [EN](keys/Q04-en.html) · [FR](keys/Q04-fr.html) · [AR](keys/Q04-ar.html) |
| [Q05](index.html#Q05) | Mixed methods · Evening access | Two service logs and two interviews → joint display → bound the mechanism → account for informal help | [EN](sheets/Q05-en.html) · [FR](sheets/Q05-fr.html) · [AR](sheets/Q05-ar.html) | [EN](keys/Q05-en.html) · [FR](keys/Q05-fr.html) · [AR](keys/Q05-ar.html) |
| [Q06](index.html#Q06) | Humanities · One word on the stage | Four dated objects → dependence and interpretation → qualify authorial intent → consider an earlier notebook | [EN](sheets/Q06-en.html) · [FR](sheets/Q06-fr.html) · [AR](sheets/Q06-ar.html) | [EN](keys/Q06-en.html) · [FR](keys/Q06-fr.html) · [AR](keys/Q06-ar.html) |

## Maintenance and checks

Use a link such as `projects/index.html?lang=ar&role=Student#Q04`. Canonical role codes are Student, Professor and Researcher. Query and hash values are checked against available options. The workspace link retains locale and role.

Run from the extracted release root. The builder and static checks need only Python 3.10 or newer. Browser tests require Python Playwright and the installed browser channels.

~~~sh
python projects/build.py
python projects/test.py
python projects/browser.py chrome
python projects/browser.py msedge
~~~

Each row in [interface.psv](interface.psv), [lessons.psv](lessons.psv) and [more.psv](more.psv) holds a stable ID, English source, French draft and Arabic draft in that order. The build fails on empty translations, duplicate IDs, changed numeric tokens, unrecognized project keys, mismatched source quotations and missing skill references. [Translation source hashes](translation-source.json) flag English changes. After reconciling translations, run `python projects/build.py --mark-drafted` to update the draft basis. This operation confers no review approval. [The generated manifest](manifest.json) records normalized source-file hashes, localized value hashes, missing keys and review status. Arabic presentation uses directional isolation for numeric text. Preserve source punctuation and quotes when revising translations.

The static test reconstructs weighted rates, prediction folds, paired estimates and completion gaps. It checks which quoted evidence can be traced to the qualitative and historical packets, without treating one reading as uniquely correct. It inspects all 18 learner and 18 key files for separation. Browser controls exercise all 54 case, language and role paths through four stages, keyboard access, note transfer, local reset and narrow screens on Chrome and Edge. Chrome additionally checks 54 local text exports and A4 pagination on all 36 print files. No observed human use or learning outcome is available.
