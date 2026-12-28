# Replaying the finder comparison

One isolated model author received the catalog and titles and supplied [108 new requests](held-search.csv). No exact case-insensitive request duplicates were found in the earlier trial CSVs. Authoring style, possible semantic overlap and the choice of acceptable IDs limit generalization. The author saw the catalog. This is not independent human validation. These exposed cases are now regression material only.

The original ranker A, 0.14 C and guided D saw the same requests with no preferences. Guided search weights multilingual stems, rare terms, intent examples, a single unambiguous deletion-neighborhood correction and earlier rankings. Examples are authored from titles. Scores are not probabilities. No external model is called. The exact-ID route bypasses enrichment. Development on an earlier 18-task set reduced false suggestions by requiring two signals on longer queries. No changes after the new test. The separate historical validation set was not used to select D.

[Protocol](plan.md) · [Rankings](raw.csv) · [Strata](strata.csv) · [Runtime and intervals](rank.log.txt)

First / top three / top five counts on 90 relevant requests went from 25/31/34 (A) to 61/73/73 (C) and 63/77/77 (D). Mean reciprocal rank was .320, .740 and .770. Recall within five across 16 multiple-answer requests was .271, .656 and .646. Of 18 unrelated requests the finders rejected 16, 15 and 15. Paired D minus C first-choice difference +2.2 percentage points, descriptive 95% bootstrap interval 0 to +5.6. Five thousand request-level resamples with seed 13. Marginal intervals are Wilson bounds. Short strata and common authorship make estimates uncertain.

D met the provisional guidance rule. It missed the 70% first-choice target in French, top-three and top-five targets in French and Arabic and rejection target in English. First-choice language counts are 21 English, 20 French and 22 Arabic out of 30 each. Wrong singleton or double-score leaders rose from 6 to 11 across 108 compared with C. Users explicitly select free-text suggestions, can compare C and A, or choose a directory entry. No autonomous routing. The older 30/81 and 26/72 cohorts differ in composition. They cannot be compared as paired improvements.

Five warmed Node passes on one Windows desktop gave D about 7.75 ms p95 query and 7.89 MB extra heap versus C 5.70 ms and 3.44 MB. These are hardware-specific process measurements. Startup excludes catalog generation. Open a disposable copy and run python search/replay.py for a decision-level replay. Timing varies.
