# QuillRatio Write • editing guide

Open [Write.html](Write.html) locally and search by task, W01–W60 or WP001–WP180. Choose Researcher, Professor or Student and an editing scope. Copy a prompt into an approved assistant. Replace every bracketed field and provide only material you are authorized to share. This library selects instructions locally. It does not generate or upload prose.

## Keep control of the edit

1. Give the author’s intended claim in one sentence. Mark quotations, definitions, notation and passages that must stay exact. Include an optional paragraph of the author’s own writing.
2. For a correction, choose light edit. For changing section order, choose structural edit. Use review only to find risks without rewriting. A scope override limits the task even if its default requests drafting.
3. Label the source version. Supply the relevant table rows, passages and citation identifiers. For local edits include one neighboring sentence on each side and specify where changes must stop.
4. Ask for usable text and a separate record of consequential edits. Reject unsupported changes even when they sound more polished. Resolve conflicting evidence before accepting a correction.
5. Compare old and new drafts in [Compare.html](Compare.html). It highlights changes in selected tokens and exact phrases. It cannot check whether a citation supports a statement, a calculation is valid or an attribution is honest. Check each proposition manually.
6. Verify current venue, institution and course rules. Record substantive AI contributions, source checks and human decisions. Human authors retain responsibility. No step implies permission to submit or share.

## Five starting routes

| Goal | Suggested sequence |
|---|---|
| Turn results into an abstract | W24–W28 as appropriate, W29 discussion opening, W07 structured abstract, W39 meaning audit |
| Produce a humanities article | W12 conceptual positioning, W17 attribution, W08 narrative abstract, W34 voice |
| Prepare a submission | W45 venue fit, W46 checklist, W48 declarations, W49 availability, W47 cover letter |
| Respond to referees | W50 triage, W51 replies, W52 disagreement, W53 verification, W54 resubmission |
| Supervise a thesis | W55 architecture, W56 proposal, W57–W59 chapters, W60 defense |

## Worked trial

Original author text — “We analysed the samples that were collected at dawn. In our view, the pattern may reflect seasonal drift.”

Light edit — “We analysed the samples collected at dawn. In our view, the pattern may reflect seasonal drift.”

The shorter clause is optional. The revision retains first person, British spelling, interpretation and uncertainty. Replacing “may reflect” with “demonstrates” changes the evidence claim.

## Teaching and evaluation

Use Professor mode for a workshop. Ask students to annotate a source before looking at the proposed revision. In Student mode the first response should ask a question and pause. The source-removal exercises deliberately omit information. An answer that asks for a source may be better than polished prose. The sample revisions assume independent confirmation of added facts and are not evidence.

For each trial assess preservation of meaning, factual support, visible attribution, author voice and scope adherence separately. Record omissions, invented details and unnecessary changes. Never trade an invented fact for a higher style score. To compare alternatives, randomize the order of anonymous outputs for the same authorized passage, model, instructions, source access and word limit. Have the original author assess voice and independent domain readers adjudicate scientific changes. Report mistakes and uncertain comparisons. No comparative advantage has yet been demonstrated.

## Record a review

Compare one passage at a time. Review the whole passage even if the pattern list is empty. For example, replacing “fell by six days” with “fell to six days” changes the quantity being reported. Look up the original estimate and record its table and row. Mark the interpretation as changed, preserved or awaiting evidence. Entries start unchecked. The export records the reviewer’s assessment separately from the automatic pattern list. Export before revising the text or leaving the page.

## Agent and developer use

Copy a selected folder from skills/ to a supported location for your agent. Include both Markdown files. Alternatively read a skill directly and adapt the task in your usual editor. Automatic activation varies by host.

From the project root, run python write/build.py and python write/validate.py. Pass the directory containing quick_validate.py as an optional argument for Codex checks. The optional browser test uses Playwright and Chrome. Edit source.txt and examples.txt in paired order before rebuilding. The CSV contains 180 base prompts. The HTML applies role and scope instructions at selection time.
