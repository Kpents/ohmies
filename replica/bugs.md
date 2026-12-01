# Reproduced release issues

All issues below are fixed in this release; regression evidence is recorded in `TEST-RESULTS.md`.

- **B01 · S3 · Typed experiment values:** open the Ohm experiment, fill the resistance number field and open tutoring before its change handler commits. The old value can be used. Fix: valid input updates the solver immediately; blur validates/reverts invalid input. Unit interaction regression plus real-browser R=6 Ω → 1 A / 6 W.
- **B02 · S3 · Dark information-page text:** open Privacy with a dark OS preference. Background switches but inherited root text remains dark. Fix: body explicitly resolves its local ink token. Final phone screenshot verified.
- **B03 · S2 · No local recovery:** export learning records, open a different device and find no import path. Fix: validated, confirmed learning-record restore in Profile. Exported materials/conversations remain reference-only and are clearly disclosed as excluded from learning import.
- **B04 · S2 · Unscoped cache deletion:** activate the previous worker in an origin containing another project’s cache. Cleanup selects every cache other than the current one. Fix: only `ohmies-` cache names are eligible. Worker regression verifies unrelated cache preservation.

To check before full launch: production two-user isolation, real AI quality, complete account deletion, offline device walkthrough, screen readers and slow-network behavior. These are launch gates, not represented as reproduced product defects.
