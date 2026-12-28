# Teach 0.6 • evaluation notes

## Design comparison

Two reference points were [AI Teaching Skills](https://github.com/bstellato/ai-teaching-skills) for learner-led reasoning and [Mr. Ranedeer](https://github.com/JushBJJ/Mr.-Ranedeer-AI-Tutor) for personalized tutoring. Teach combines role and format controls with a standalone planner, classroom handouts, research supervision, follow-up tasks, and offline alternatives. This is a design choice, not a measured advantage over either project.

## Checks performed

- Format checks for 50 folders and catalog checks for 150 base prompts. Three roles yield 450 selections, not 450 independently written prompts.
- Headless Chrome exercised role selection across all prompts, search, deep linking, export, narrow viewport, session format, activity ordering, over-budget rejection and separate handouts. No HTTP requests were observed in that test.
- One independent assistant explicitly applied three selected skills to synthetic requests. T07 responded with one question about an algebra attempt and paused. T27 distinguished matching totals from criterion disagreement. T42 treated patient overlap as unresolved without evidence of actual split membership. The staff-only instruction was clarified after this check.
- Explicit selection does not validate routing. The calibration and methods cases were close to examples. No broad user trial, validated grading system, learning-effect estimate or superiority claim follows.

## How to compare teaching quality

Compare Teach, a plain prompt and a relevant competing skill using the same model, context, time and assistance rules. Randomize new tasks and blind evaluators to tool names. Freeze the comparison before running it. Avoid reusing examples from the library. Separate live tutoring, material preparation and grading support.

For tutoring, evaluate an unaided transfer task after a delay and record premature answers, excessive hinting, accessibility barriers and learner effort. For teaching materials, have subject experts score correctness, alignment, answer leakage and editing time. For supervision, check traceability, fairness and independent learner decisions. Report sample size, missing outcomes, run versions and disagreements. Keep repeated responses from a learner together. Obtain relevant permissions before involving students and keep course grades independent of a pilot.
