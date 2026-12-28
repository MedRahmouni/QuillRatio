# What the curriculum checks actually establish

[Open the printable learner sheet directory](learners.html) · [Pilot plan](PILOT.md)

Use one skill for one decision. Try the task without a model first. Preserve a source location, a limitation and the condition that would change the answer. Stop if the applicable course or data rules prohibit help. Never give an assistant confidential records without authorization.

## What was checked

This is a model-assisted curriculum inspection with deterministic source tests. It can establish whether decision checks, routes and examples are present and consistent. It cannot establish that all instructions are methodologically correct for every discipline, that a model will obey them or that learners improve. No teachers, participants, professional translators or independent subject specialists supplied ratings. No held-out scientific or search cases were used to design these revisions.

From the complete source tree, run `node quality13/audit.js --check`, `node quality13/learners.js --check` and `python projects/test.py`. For an intentional source revision, regenerate the two Node outputs without `--check`, compare the changed rows with the prior release and have a reviewer explain each change. Keep all historical values intact. File hashes in the tables use UTF-8 text, line endings normalized to LF and edge whitespace trimmed. Task hashes use the exact assembled prompt. These hashes complement the archive manifest.

Evidence | What a reviewer receives | What still needs judgment
---|---|---
[166 skills](skills.csv) | Stable ID, source, inputs, expected product, decision condition and critical question. The two checking tools have separate source constraints. | Supply a contrasting case. Check applicability, terminology, missing alternatives, assumptions and source reliability.
[485 prompt variants](tasks.csv) | Opening operation, sibling and cross-skill overlap, length, source locator cue, review action and challenge. Method, input, output and permission clauses checked for every variant. | Compare one output with the authorized record. Inspect uncertainty, quantities, attribution and voice. Confirm that a missing premise stays missing.
[36 fields](fields.csv) | Fictional packet fingerprint, deliverable, field-specific evidence question and transfer condition. | The short multilingual exercise and the English packet can involve different records. Keep their populations, numbers and conclusions separate.
[108 routes](workflows.csv) | Five distinct skill IDs per route. Each handoff combines the role-specific action and a skill question. Each of the 108 sequences is unique. | Unique sequences can share steps. Verify that the materials support the requested handoff. A request for additional data counts as an open decision, never as acquired evidence.
[Six onboarding cases](onboarding.csv) | Three options, feedback for each, a transfer question and a separate check. Nine teaching slides have a title, content and facilitation notes. | Vary the fictional example before asking for independent transfer. Familiarity with a worked example can mimic learning.

### Repetition and coverage

All 485 opening operations differ in wording. For each base prompt, the audit lowercases English letter and digit tokens of length at least three and compares unique-token sets using intersection over union. It computes separate maxima within and outside the skill. The median nearest sibling similarity is 0.713 and the median nearest different-skill similarity is 0.481. No cross-skill maximum reaches 0.60. Thresholds are editorial flags, not psychometric cutoffs or evidence of semantic independence. The measure differs from earlier tokenizers.

Ten prompts form five sibling pairs at or above 0.80. Each pair now has two different supporting questions in English, French and Arabic. T05 separates recall from scheduling. T22 separates distractor construction from ambiguity review. T30 separates a single letter from cross-case consistency. T39 separates the opening defense question from testing a weak premise. T46 separates interpreting policy from designing an alternative assignment. Preserve the shared permission language and show a single variant at a time.

The 166 skill IDs map to 49 reusable critical questions. Ten task-specific alternatives override the group default. These are optional review questions and may be inapplicable. For example, comparisons need not use the same sample. State the design and population that justify a comparison. Do not force every inquiry into a two-explanation framework. The broad locator heuristic did not find a locator cue in 191 prompts. A match can also be incidental. The research prompt supplement asks for a location or an unresolved status. A locator alone cannot verify a citation. Check the identifier and version, obtain the text, read it in context and retain the exact passage privately where permitted.

### Instructor review of the six fictional projects

Use the [standalone files](learners.html) for practice. The full application has changeable roles and solutions. The directory has no scripts. Its generator checks each selected file for questions, materials and transfer work and excludes exact instructor passages and linked resources. The sheets include a local print handler. These tests do not prove semantic secrecy. Replace the cases entirely for restricted assessments.

Case | Reproduction and teaching risk | Further independent task
---|---|---
Q01 | Pooled shares are 27% and 73%. A constant equal mix gives 55% and 45%. A threshold share cannot recover mean waiting time. | With the same 25% north mix in both periods, calculate 37.5% and 27.5%. Name the population behind each answer.
Q02 | M3 supports both language control and a navigation barrier. M4 says nothing conclusive about ability. A four-person voluntary sample leaves prevalence open. | Code prior help separately from independence on the current visit. Accept multiple codes when a quotation warrants them.
Q03 | Familiar-device prediction scores 4/4. Holding out C and D gives 2/4. Each contributes two linked visits. | Holding out one device at a time yields eight misses. Explain why the training composition changes the fallback.
Q04 | Averaging within panels gives paired differences of +2, +1, −1 and +2 W. Four independent allocations determine the comparison. | Add a −4 W pair. The average becomes zero. Keep the setting and small number of pairs explicit.
Q05 | The group difference is 60 percentage points. Accounts differ in both time of visit and completion status. One story cannot identify the cause. | E2 belongs to the existing numerator. Add the account without counting a new completion.
Q06 | B and C share a reading and a transmission chain. The note does not resolve intent. | A notebook with both forms supports familiarity. Preserve uncertainty about the preferred wording.

### Method references and boundaries

Effect measures and repeated observations require an explicit unit of analysis. [Cochrane Handbook, chapter 6](https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current/chapter-06)

Preprocessing choices must respect the training split. [scikit-learn documentation](https://scikit-learn.org/stable/common_pitfalls.html)

Interview reporting questions can support a reflexivity review. Their scope is interviews and focus groups. [COREQ scope and primary reference](https://equator-network.org/reporting-guidelines/coreq/)

Historical interpretation depends on a traceable source record and acknowledgment of competing evidence. [American Historical Association](https://www.historians.org/resource/statement-on-standards-of-professional-conduct/)

Preserve equivalent access to the reasoning task without disclosing the answer in the text alternative. [W3C guidance on non-text content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html)
