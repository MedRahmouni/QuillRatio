# QuillRatio Teach • start here

Open [Teach.html](Teach.html) locally after extracting the ZIP. Search for a skill ID such as T07, a task like “Audit ambiguous items” or a prompt ID such as TP019. Select a role, choose a session format, and copy the prompt. Replace the bracketed context before sharing it with an authorized assistant. The page does not run a model, track students or send data. AI services have their own data policies.

## Three ways to start

The lesson builder offers guided, independent and advanced practice. The selection changes the learner instructions. To rehearse feedback, open “Plan feedback before class” and choose a response pattern. A correct answer without reasoning calls for a justification. A recurring error calls for a contrasting case. The instructor export includes all five response branches and the skill-specific decision checks. The learner file omits those branches, checks and example answers. Review the exported text before distribution and keep the full app private for closed exercises.

- **Professor** — [TP046](Teach.html#TP046). Enter “20 minutes, introductory sociology, 30 learners. Distinguish observation from causal interpretation using a fictional attendance example.” Ask for a worked example, time budget and a different exit question. Check the key and do a timed rehearsal.
- **Student** — [TP019](Teach.html#TP019). Paste your last independent step and the permitted assistance. State what you tried. The first response should be a single question. Answer before requesting a hint. Reattempt an analogous problem unaided.
- **Researcher** — [TP124](Teach.html#TP124). Use an authorized methods passage. Record what is actually specified, what you infer and what would change your judgment. No full text means no claim that a procedure was omitted.

## Run a class without AI

Select a skill and add its transfer task. Choose several topics, move tasks into order, set each duration and reserve a wrap-up. Exports are disabled when over budget. The session title is included verbatim in both files, so keep it neutral. The handout contains only the selected tasks, response spaces and an exit question. The instructor plan adds suggested reasoning and facilitation. Export before closing the tab. Plans are temporary.

The full page, catalog, prompts and skills include teaching answers or clues. For an independent exercise, distribute only the exported learner file or [Exercises.md](Exercises.md). Screen collapses are not a security boundary. These are practice materials. Do not use public examples as confidential exam items.

Try [the 30-minute seminar](seminar/Instructor.md) with its [student worksheet](seminar/Learner.md). It uses a fictional student-support program and can run entirely on paper.

## Routes through the library

| Context | Sequence | Independent evidence |
|---|---|---|
| Mathematics or statistics | T02, T04, T07, T08 | A new solution with a defended choice of method |
| Humanities or languages | T03, T09, T18, T44 | A source-based reading and a plausible rival |
| Engineering or computing | T12, T19, T24, T45 | A design choice, rejected alternative and replay record |
| Health and empirical science | T41, T42, T43, T45 | One finding traced to an inspected table, with uncertainty |
| Education or social science | T11, T14, T15, T28 | A common outcome checked through two routes |
| Business, law or policy | T10, T18, T23, T44 | A decision memo that separates facts, authority and values |
| Graduate supervision | T31, T33, T35, T36, T39 | A learner-owned decision, evidence and defense |
| Responsible AI | T46, T47, T48, T49, T50 | An unaided attempt, documented checks and a reasoned revision |

## Quality and boundaries

Adapt language, reading level, cultural context, accessibility and difficulty without substituting easier evidence for the intended outcome. Give learners a non-AI route. Never upload identifiable student records, confidential drafts or restricted exams without authorization. Check official local rules and accommodations. Retain human review of consequential assessment, misconduct and progression decisions. Rubrics and model responses are illustrative. Validate facts, citations, accessible formats, scoring and timing before teaching.

## Agent use

Each skills/qr-teach-* directory contains a SKILL.md and prompts.md. Copy a selected folder intact to a supported agent skills directory or explicitly supply its instructions. Avoid loading all skills at once. Student mode is a behavioral instruction, not an enforced lock on answers.

## Rebuild and evaluate

Run python teach/build.py followed by python teach/validate.py from the project root. Supply the directory containing quick_validate.py as the optional validator argument to check Codex format. The optional browser test requires Playwright and Chrome. The structured catalog and CSV carry T01–T50 and TP001–TP150 identifiers. Preserve order when editing source.txt. The [evaluation guide](Evaluation.md) distinguishes functioning materials from measured learning outcomes.
