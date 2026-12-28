# Using the Universal Research Library

Open [Library.html](Library.html) in your browser. It runs offline. Search by term or ID, select a role, then choose a task. The preview combines the role with the task. Copy it into an authorized assistant, replace the bracketed fields and attach only permitted material. The library itself never sends prompts to a model. The standalone page includes all exercises and instructor notes, so distribute [Exercises.md](Exercises.md) alone for a closed exercise.

**Example** — Select [P094](Library.html#P094), Professor. Specify “Undergraduate history, 20 minutes, focus on provenance.” Supply two permitted excerpts with edition and date. Ask students to mark which assertions rest on a shared witness. Compare the chronology and missing voices before resolving discrepancies.

## Suggested paths

| Project | Start with | Next | Final check |
|---|---|---|---|
| Humanities or legal history | S26 Concept clarification | S33 Primary source criticism | S41 Rival explanations |
| Mathematics and logic | S40 Argument reconstruction | S43 Proof critique | S44 Claim calibration |
| Education and social science | S23 Question refinement | S31 Qualitative inquiry | S32 Mixed methods only if both strands exist |
| Business and economics | S25 Estimand definition | S30 Causal identification | S42 Robustness audit |
| Natural sciences and engineering | S34 Controls and comparators | S37 Factorial design | S52 Reproducible workspace |
| Clinical prediction or AI | S28 Sampling strategy | S38 Evaluation splits | S48 Transparent reporting |
| Policy or literature synthesis | S17 Review protocol | S18 Eligibility screening | S19 Evidence extraction, then S21 or S22 |
| First research project | S01 Problem discovery | S05 Constraint driven ideas | S50 Milestone planning |

Search S01–S54 to open any skill. For Markdown use the [full index](README.md). For agents, copy the entire chosen folder under skills/ into your host's supported skill directory. Include prompts.md alongside SKILL.md. Alternatively supply the Markdown as instructions. Select only relevant skills to avoid competing instructions. The library does not install itself. Actual activation depends on the host.

## Use in a seminar

1. Assign one of the [54 exercises](Exercises.md). Ask for an unaided first answer with a claim, evidence and an unresolved question.
2. In Student mode, request one hint. Record what changed and why. If course rules prohibit AI, have a peer ask the question instead.
3. In Professor mode, ask for the strongest alternative interpretation. Compare with the [instructor notes](Instructor-notes.md) and accept defensible alternatives.
4. Score evidence traceability, method fit, handling of uncertainty and justified next action separately. For each use 0 for absent or contradicted, 1 for plausible but incomplete and 2 for explicit and defensible. This is an illustrative rubric, not a validated grading scale.

## Evidence and privacy

Use original sources and identify their versions. A generated reference is a lead until the underlying work is inspected. Mark simulated examples, unrun queries and estimated budgets. Confirm calculations independently and preserve null or conflicting results. Do not upload identifiable, confidential, restricted or unpublished material without appropriate authorization. Check applicable ethics, authorship, disclosure and assessment rules. For clinical, legal or other professional decisions obtain qualified review.

## Scope and maintenance

The library offers adaptable research methods, not exhaustive disciplinary standards. Verify any current specialist requirements against applicable primary guidance. The teaching examples are fictional. The 54 tasks have structural checks and practice cases. Only a small subset has received independent AI trials. Neither educational effectiveness nor superiority over competitors has been established.

Run python library/build.py followed by python library/validate.py from the project root. These use the Python standard library. The optional browser test requires Playwright and Chrome. Edit source.txt, tasks.txt and practice.txt in matching order and rebuild. Preserve stable IDs for published references. Use catalog.json for structured integrations and prompts.csv for the base prompts without role prefixes.
