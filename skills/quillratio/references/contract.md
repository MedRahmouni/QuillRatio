# Local input

Use UTF-8 text files containing one short English result sentence per version, up to 500 characters. Use one unquoted CSV row with this exact header and no embedded commas.

    source,setting,patients,images,testPatients,auroc,lower,upper
    Study A v1 Methods and T2 row 1,internal,240,960,,0.84,0.78,0.90

The source label must name a version and location. Setting is internal, external or unknown. Counts are positive integers. Patients and images are full cohort totals. Test patients must be a subset. Empty numeric fields are unknown. AUROC and optional paired bounds use 0–1 decimals. The author chooses one row for both drafts. If the row changed, start a fresh run and manually reconcile prior IDs.

Supported forms include "internal validation", "240 cohort patients", "70 test patients", "960 total images" and "AUROC of 0.84". Unqualified counts are uncertain unless they exceed the cohort. Output uses zero-based UTF-16 offsets in trimmed text and field names within row 2. A conflict denotes a literal discrepancy pending human assessment. A missing field in a revision cannot prove a correction. No automatic interval, percentage, causal, split, leakage, external source or cross-study checks.

## Separate multi-metric path
For verify.js supply the exact header source,metric,value,level,low,high. Use one row per metric per selected analysis. For example V1 Table 3,dice,0.8,95%,.71,.89. Omit the bounds together for an estimate only. A header alone permits internal t checks. With one explicitly two-sided unadjusted context use integer degrees of freedom from 1 through 2000, a decimal or scientific-notation p and an equals sign or inequality. Require manual adjudication for very small tails, adjusted results, alternative distributions, ambiguous direction, heterogeneous contexts or a rounded statistic spanning the threshold. Compatibility is not a validation of test assumptions.

Prefer one comparison per run. For example, “Unadjusted two-sided t test. t(1) = 1.00, p = .500” and “Unadjusted two-sided t test. t = 1.00, df = 1, p = .500” are supported. A single reference p cannot resolve several reported p values. Match the outcome, analysis, time and correction method against the source before judging the numbers.

Count expected comparisons before running. Check that each appears in the output with the intended quotation. Treat any missing comparison as unchecked. Directly adjacent prose and labeled fields are supported in selected orders. Missing degrees of freedom, unusual symbols and separated rows can escape parsing. Some trigger a coverage warning, others give no t finding. Preserve the original wording and verify those cases manually.

Internal fraction checks accept “3 of 8 (37.5%)” with ungrouped nonnegative integer counts and percentages. The printed percentage is compared with the raw ratio allowing half a final printed unit. Confirm weighting and denominator interpretation separately.
