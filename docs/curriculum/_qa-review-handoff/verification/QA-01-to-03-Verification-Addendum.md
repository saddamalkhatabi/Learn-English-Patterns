# Learn-English-Patterns — QA-01 to QA-03 verification addendum

Date: 2026-12-06. Original review baseline: 2026.12-rc2. This is a supplementary audit, not a replacement for the three original reports or their evidence archives. No repository files were changed.

## 1. Scope and status

The three original JSON issue lists were read in full: 87 + 41 + 98 = 226 distinct issue IDs; the QA-01 report separately contains four systemic items, totaling 230 records. QA-01-Issues(1).json was identical to QA-01-Issues.json in the complete retrieved text. Preserve one canonical copy. Severity totals for the 226 issue records: High 44, Medium 174, Low 8.

All eleven current GitHub curriculum JSON files were fetched and parsed: 344 lessons, 2,769 vocabulary entries, 1,032 pattern slots, 320 grammar_en sections. Every lesson contains dialogue, reading, practice, and listening fields. This validates structural presence, not quality, recordings or answer correctness. The original PDF bytes and ZIP archives could not be copied to the working container. Current repository content was checked against recorded issue fields; the original PDF baseline is not independently re-rendered or byte-verified.

| Level | Lessons | Vocab | Pattern slots | Source blob SHA |
|---|---:|---:|---:|---|
| pre-a1 | 24 | 209 | 72 | f00fb45b744628924ba91105546bba97da3a3b73 |
| a1 | 32 | 256 | 96 | 3fe4e6d6b2e8f65810639f0f9d24436a7d950027 |
| a2 | 32 | 256 | 96 | 026cb6c1858150763e2e1e85decc6d012bd7f6f4 |
| b1-1 | 32 | 256 | 96 | 1a301a3580fa262c809d35783c87bc6d4e56d2d8 |
| b1-2 | 32 | 256 | 96 | c2868fc8a95eb0d87bd9c59d48e323a51f884ef8 |
| b2-1 | 32 | 256 | 96 | 9c83af69aaf7d3404d9a920c1ce40a5ada32d02e |
| b2-2 | 32 | 256 | 96 | e858808181a0f7c70050c917928095e7d1496560 |
| c1-1 | 32 | 256 | 96 | a62ef75c7aa33bbf8870c403d1a5b813cc5b8cf3 |
| c1-2 | 32 | 256 | 96 | fe80ce92994e3fd85236b6b18da8a0f9097d7006 |
| c2-1 | 32 | 256 | 96 | 7f447c032ac916ead1641aaa98ea92855e07dac4 |
| c2-2 | 32 | 256 | 96 | da3598bb89d8e5b7a51bb47bc9459156a8cef173 |

## 2. QA-01 — المفردات والمعاني

87/87 current English and Arabic vocabulary entries match their reported lesson IDs and slots after Unicode/whitespace/apostrophe normalization. All 87 have acceptance criteria. Counts: 14 confirmed defects, 72 enhancements, 1 requires_context_decision.

QA-01-086 — ownership, C22-32, vocab[6]: source title is Capstone: legacy and independent performance. The dialogue and reading emphasize independent work, documenting decisions, reusable work and responsibility; they do not explicitly discuss property rights. Editorial recommendation: teach `take ownership of a project` — تحمّل مسؤولية المشروع as contextual usage, and distinguish `ownership` — الملكية in legal/property contexts. Because the existing term is not explicitly used in the dialogue or reading, do not present a single sense as proven or replace globally. Add a contextual example and check the intended lesson vocabulary objective.

Systemic items remain in the original report: SYS-001 optional lexical metadata; SYS-002 actual usage vs literal occurrence (full lemma/inflection/audio/key review pending); SYS-003 sense-specific mappings; SYS-004 consistent spelling policy with valid variants accepted. These are implementation/validation requirements, not closed fixes. The 2,769 source entries were counted, not individually independently re-audited in this addendum.

## 3. QA-02 — الصور والمشاهد

41 unique issue IDs; 97 location records; no missing referenced lesson IDs. All 41 contain locations, source candidates, evidence references and acceptanceCriteriaAr. The 23 review_required items were revisited against current source dialogue/reading and prior report visual observations. The table records recommended editorial dispositions. It does not certify that the source PDFs have been visually inspected again, nor that the assets are corrected.

| Issue | Recommended disposition for Codex | Acceptance / implementation |
|---|---|---|
| QA-02-010 | Improve visual distinction, not translation | Desk in study/work context; table in general use. No shape-only rule. |
| QA-02-011 | Add relationship cue | Family tree with reference speaker; do not teach kinship by size/gender alone. |
| QA-02-012 | Improve agent/recipient roles | Two people; contrast asking for help with offering help. |
| QA-02-015 | Keep both numbers; label source | A1-04 dialogue page 12; reading page 10. Label cue for dialogue. |
| QA-02-016 | Keep generic cards only with clear label | A1-06 reading requires blue bag Sara, black phone Omar; if representing reading, match colors/owners. |
| QA-02-020 | Separate contexts | A1-24 4:00 is absent from dialogue/reading; remove or label as new exercise. A1-30 dialogue room 204 floor 2; reading 305 floor 3 and breakfast 7:00–9:00; preserve both. |
| QA-02-021 | Replace unsupported times with sequence cues | A2-02 reading supports 8:00 only; use Next/Then/Later or label independent task. |
| QA-02-023 | Expand complete question/answer | Do you mind if I sit here? — No, of course not. (Go ahead.) Contrast Can I sit here? — Yes, of course. |
| QA-02-025 | Complete procedural map or label summary | Include select assignment and save confirmation if full procedure. |
| QA-02-026 | Separate time examples | Reading 2024 and six months; dialogue two years and last summer. Use fixed explicit reference dates if combining since/for. |
| QA-02-027 | Dialogue-specific visual or labeled additional example | Workshop notice, registration closing Thursday, ID and notebook. |
| QA-02-028 | Dialogue-specific visual or labeled additional example | Lost presentation file and backup. |
| QA-02-029 | Dialogue-specific visual or labeled additional example | Printer, restart, alternative cable, successful print. |
| QA-02-030 | Dialogue-specific visual or labeled additional example | Invitation list and three failed messages. |
| QA-02-031 | Dialogue-specific visual or labeled additional example | Sampling completers vs non-completers. |
| QA-02-032 | Dialogue-specific visual or labeled additional example | Subsidy, attendance and seasonal alternative explanation, no certainty. |
| QA-02-033 | Dialogue-specific visual or labeled additional example | Iterative testing in engineering and learning; human agency limits analogy. |
| QA-02-034 | Dialogue-specific visual or labeled additional example | Asking to sit and moving a bag, not opening a window. |
| QA-02-035 | Dialogue-specific visual or labeled additional example | ID required, notebook optional. |
| QA-02-036 | Dialogue-specific visual or labeled additional example | Distinguish visits from new users across reports. |
| QA-02-037 | Dialogue-specific visual or labeled additional example | Community event and finding enough chairs. |
| QA-02-038 | Retain suitable bus visual with clear cue | Dialogue missed class; reading museum/library. Do not replace solely because independent texts differ. |
| QA-02-040 | Label unit-level roadmap explicitly | Distinguish Unit roadmap / خريطة الوحدة from current lesson-specific pattern diagram. |

Decision rule: all images actually placed under Model conversation should represent the named dialogue; otherwise explicitly place and label as Additional example. Verify actual rendered placement and evidence before deciding whether replacement or relabeling is sufficient. Preserve the original 14 confirmed + 23 review_required + 4 enhancement status counts in the original report; this addendum supplies proposed decisions, not silently rewritten statuses.

## 4. QA-03 — القواعد والأنماط

98 distinct records: 90 book issues, 8 archive issues. 79 book issues reference a pattern slot: 78 exact normalized template matches; QA-03-090 differs only in whitespace after X- (`X- ing` in PDF extraction vs `X-ing` in source). Remaining 11 grammar_en/grammar_ar/contrast records match current English grammar text and contrast after normalization; Arabic source wording read directly (do not edit using distorted PDF bidi extraction). Eight archive entries are 6, 85, 87, 253, 278, 502, 818, 1034; their recorded text can be checked against the attached pattern archive. Do not equate exact example matches with semantic coverage. All 98 issue records have acceptance criteria.

Pending: semantic mapping of all 1,032 slots to the archive, review of affected answer keys/audio, and post-build checks. The archive inventory's `archive_semantic_mapping=unverified` is not resolved by this addendum. Preserve the original issue IDs and map each correction to the source field before editing.

## 5. Gate for the next phase

The original three review reports and full issue registers have been located and their counts verified; source-linked checks are sufficient to preserve the previous audit without rerunning it wholesale. Do not mark all issues fixed or QA fully accepted. Keep QA-04 independent. If exact 2026.12-rc2 PDFs are required for independent visual verification, retrieve the original archive `كتب تعلم اللغة الانجليزية الجديده.zip` or upload it directly. Preserve this addendum next to the original QA-01, QA-02, QA-03 packages and include it in the eventual Codex handoff. Before final sign-off, verify all remaining scope gaps and post-correction outputs.
