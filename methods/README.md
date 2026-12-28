# Reviewing a result without silently accepting it

**Use the original analysis as the reference.** Choose one unadjusted two-sided Student t result. Record the outcome and exact location, then inspect each field. For example, the fictional statement `Unadjusted two-sided t(23) = 1.04, p = 0.3091.` fits the narrow input grammar. A compatible pair says only that its displayed precision could be consistent with that calculation. It cannot establish the right design, assumption checks, provenance or validity of the interpretation.

## Three distinct operations

- The report scanner can flag a suspicious passage. It is provisional. It cannot establish that a printed probability belongs to the same outcome. See the [exploratory comparison](competition.md).
- Selected comparison prefill in the workspace adds a narrow explicit English Student t-test form to the controlled grammar. See [current limitations](../LIMITS.md). Preserve the entire excerpt including surrounding qualifiers, significance bounds and signs. A person must check one original analysis and its assumptions. A populated field is never evidence of correct interpretation.
- Manual assignment requires the same three signed source tokens with their labels, explicit adjustment and sidedness, a contiguous block and separate confirmation. If the layout fails, verify outside the app. Never delete qualifiers, combine rows or rewrite an unsupported result to get a pass. Do not use the calculator for Welch, corrected, resampled or directional tests. Numeric prose outside English and different null distributions are unsupported.

## Evidence and decisions

[Protocol](PLAN.md) · [Results and paired intervals](results.md) · [Numerical proposals](selections.csv) · [Edit-level cues](edits.csv) · [Template labels](stat.json) · [Edit labels](edit.json)

A separate model session drafted these fictional inputs with no access to project files or previous conversations. These are internal software checks with model-authored labels. Unknown human accuracy, transfer to journal prose, usability and effects on grades prevent general claims. Test materials are now exposed. The implementer's validation file became development material after an early reporting verb failure. The new test had no exact template or pair repeats against the six listed prior sets, but some benign and changed edits share a starting sentence. Intervals are descriptive, not proof of generalization.

1. **No extension to automatic prose prefill.** Neither rule proposed all values on any of the 20 fresh supported templates. Absence of an alert is uninformative. Many reports name the outcome in natural language outside the grammar. Most omit adjustment, which requires source confirmation. The new proposal route remains experimental and inactive.
2. **Manual safety has a high cost.** Under perfect source transcription, the previous manual route would accept 67 of 94 supported historical formats and one of 20 new ones. The restricted candidate accepted none of either set. It also blocked all four historical unsupported formats which previously could pass on false confirmation. A subsequent developer challenge split t for a score from p for a mean within one sentence. Even the candidate label rule allowed this misuse. The [additional guard](bound.js) now rejects prose between and after fields and requires explicit unadjusted wording. This is a post-test safety correction, without a further independent test. Replaying [deployment controls](deployment.js) checked 1,008 structured combinations, 6,048 unsupported modifications and 5,040 reassigned fields, plus the scope regression. These counts arise from combinations of the same rules. They measure syntax coverage only.
3. **Editorial triage.** Selected cues reached 25/30 changed pairs with 4/30 benign alerts against 22/30 and 6/30 previously. Both point targets passed on this small set. Intervals remain wide. Five missed examples include age boundaries, shifted student cohorts, care settings and changes to long-form units or their denominators. Equivalent causal phrasing and abbreviations produced false alarms. Check both drafts and the literal report in full. A locked phrase checks spelling and counts, never correct attribution or location. The priority vocabulary is English. Do not extrapolate to translation.
4. The arithmetic check matched SciPy within a maximum absolute probability discrepancy of 1.79 × 10⁻¹⁴ on 108 points. It uses 2 times the [Student t survival probability](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.t.html) evaluated at the magnitude of t. Printed p and t can both be rounded. The calculation screens that compatibility, not evidential strength.

## Replay

Run in a disposable copy from the source root with Node 22.20, Python 3.14 and SciPy 1.18.1. The frozen study requires earlier fixture files listed in [the manifest](freeze.json). Preserve LF source bytes. If an input is missing or inconsistent, stop. Never regenerate the lock to bypass a mismatch.

```sh
node methods/validation.js
python methods/score.py
node methods/deployment.js
python methods/contrast.py
```

The optional external rerun uses additional packages listed in the [comparison](competition.md). No assistant, private paper or participant contributed observations to that software comparison.
