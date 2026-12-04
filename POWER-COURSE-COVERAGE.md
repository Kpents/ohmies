# Power System Analysis course coverage

The Power System Analysis adventure contains **33 original missions in nine chapters**, with 66 independent numerical assessment checks. Each mission follows the shared predict, experiment, worked-example, assessment and reflection flow, with saved progress, practice stars, chapter badges and course-specific Spark Sprints. Every chapter also offers a four-check practice checkpoint assembled from its authored assessments; a cleared mark records that all four were solved, with hints/retries permitted, without certifying mastery or completing the full missions.

## Supplied sources

The three supplied archives contain 32 distinct PDF files totalling 496 pages. Lecture text and tutorial/assessment inventories were inspected locally. Representative network-matrix, sequence-fault and protection pages were rendered and visually checked. One economic-operation tutorial has almost no extractable text; other diagram-heavy pages also require detailed visual reconciliation. The two differently numbered balanced-fault decks overlap in topic but are not identical text extractions.

Original source PDFs, marking schemes, rendered source pages and extracted text remain outside the public repository. The app publishes original explanations, examples, checks and model diagrams; it does not redistribute lecture slides or reproduce the supplied examination questions and keys. This is topic alignment, not a page-by-page transcription or an instructor-approved replacement.

## Chapters

| Chapter | Missions | Source alignment |
| --- | ---: | --- |
| Read the grid | 4 | Lecture 4; balanced three-phase and per-unit tutorials |
| Connect the buses | 3 | Lecture 5; network matrices tutorials |
| Find the operating point | 5 | Lectures 7–8; power-flow tutorials |
| Keep the balance | 6 | Lecture 9; Lecture 10 Controls Part 2; controls tutorials |
| Share the generation | 3 | Lecture 11; economic-operation tutorials |
| Meet a balanced fault | 3 | Lectures 10/12 Fault Analysis Part 1; fault tutorials Part 1 |
| See the three sequences | 3 | Lecture 13, pages 2–18; fault tutorials Part 2 |
| Solve unbalanced faults | 3 | Lecture 13, pages 19–36; fault tutorials Part 2 |
| Detect and clear | 3 | Lecture 14 |

## Calculations and scope

Nineteen new deterministic calculators are implemented separately in JavaScript and Python. A twentieth model used by this course is the existing single-phase unity power-factor correction experiment. All units and sign conventions are stated in each experiment. Model-topology diagrams are explanatory summaries rather than a general circuit editor.

- Three-phase bases and impedance base conversion use total three-phase MVA and line-to-line RMS kV.
- The Ybus/Zbus experiment is a fixed three-bus reciprocal, reactive network with a declared reference branch and one switchable line. It verifies the inverse product and branch stamping. It does not form arbitrary transformer-tap networks.
- The power-angle/Jacobian experiment is a lossless two-bus relation. Gauss and Newton experiments independently iterate one PQ bus connected to a slack by a series R+jX branch. Their iteration curves show maximum P/Q mismatch; unconverged results are labelled provisional and unsupported Newton steps are rejected. Large multi-bus and full PV-to-PQ switching solutions are not implemented; the PV model checks the voltage target and required Q before explaining the necessary conversion.
- Frequency response is a linear unsaturated two-generator primary steady-state balance, with declared damping and half-loaded headroom. It is not an inertia, turbine, AGC, or inter-area dynamic simulation. Reserve arithmetic is not a reliability probability or a statement about actual Ghanaian grid conditions.
- Machine excitation uses a lossless cylindrical-rotor steady model. The voltage-support lesson compares a small-drop approximation with a converged PQ solution. The capacitor experiment is explicitly single-phase; equipment-bank connections and switching are not modelled.
- Lossless dispatch is the constrained optimum of two committed convex quadratic-cost units with zero lower bounds. The separate loss model evaluates a chosen B-coefficient scenario and penalty factor; it does not optimise a full lossy system or perform unit commitment.
- Balanced fault current is symmetrical RMS from a prefault Thevenin source. The machine envelope is AC RMS with ordered subtransient/transient reactances, without DC offset or equipment duty certification.
- Sequence transformation uses the abc convention and verifies phase reconstruction. SLG, LL and DLG faults use a positive-sequence prefault source, declared reactive sequence equivalents and no prefault load. Neutral impedance contributes 3Zn once. DLG fault resistance is a shared ground-return resistance; LL resistance is between phases. General transformer zero-sequence connectivity must be reduced before using these equivalents.
- CTs are ideal and inverse-time relay timing is illustrative. Relay plus breaker time and an extra grading margin do not constitute a complete coordination study. No equipment selection, operational settings or field procedure is approved by these calculations.

## Review still needed

Instructor review of all authored teaching and assessment material remains pending. A detailed reconciliation of every source figure and marking-scheme solution remains pending, including the near-empty economic tutorial. Wider multi-bus studies, equipment capability curves, dynamic controls and complete protection coordination require additional models and validated data. No real provider tutoring-quality review of the new topics has been claimed.
