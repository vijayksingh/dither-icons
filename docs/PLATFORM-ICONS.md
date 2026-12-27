# Platform icon mapping

These additions belong to the standalone Dither Icons library. Earlier batches target CraftingAttention; Cognimated reader batches target its reading controls. Each records its integration boundary below.

## Platform / 01

| Library export | Actual platform need | Observed source in CraftingAttention |
| --- | --- | --- |
| `PathIcon` | Path navigation and ordered Milestones | `app/src/components/PlatformCommandPalette.tsx:157`, `app/src/routes/onboarding.tsx:731`; currently Map |
| `FlaskIcon` | Lab Unit discovery and counts | `app/src/components/PlatformCommandPalette.tsx:185`, `app/src/routes/study-plans.tsx:137`; currently FlaskConical |
| `TargetIcon` | Placement objectives and evidence goals | `app/src/routes/onboarding.tsx:786`, `:1081`, `:1272`; currently Target |
| `RetryIcon` | Restarting experiments and another attempt | `app/src/routes/onboarding.tsx:1110`, `app/src/components/study-sheets/SheetIcon.tsx`; RotateCcw has 39 TSX imports |

Source snapshot: 2026-09-09. Counts are import occurrences, not rendered instance counts. These four were chosen for useful coverage and distinct meanings. Future batches should inspect the platform again rather than assume catalog order is priority.

Rules for integration: preserve the canonical Path, Milestone, Unit, Lab Unit, Workspace, Run, and Checkpoint terminology from `CONTEXT.md`. Apply `UI-2`, `UI-4`, `COLOR-2/5`, `A11Y-2/4`, and `MOTION-1/4/6/7` from `docs/DESIGN-GUIDE.md` in CraftingAttention. Inherit semantic `currentColor`, let the native parent own the label and target size, and make compact/high-frequency controls useful without full spatial motion. The library's full gesture is optional feedback and never a Progress or Run result.

```tsx
import { FlaskIcon, RetryIcon } from '@unlocalhosted/dither-icons';

<a className="di-trigger" href={labUrl}>
  <FlaskIcon size={48} texture="dither" />
  Explore Lab Unit
</a>
<button onClick={resetExperiment}>
  <RetryIcon size={20} texture="solid" animate={false} />
  Reset experiment
</button>
```

The export remains transparent and color-inheriting. React completes an initiated gesture after departure. Standalone CSS SVG shares its tracks but cannot keep a hover animation running after hover ends.

## Platform / 02

| Library export | Actual platform need | Observed source in CraftingAttention |
| --- | --- | --- |
| `TensorIcon` | NumPy arrays and inspecting an indexed slice | `app/src/components/study-sheets/SheetHero.tsx:4–52`; the NumPy hero selects a rigid layer from a 3D array |
| `NetworkIcon` | PyTorch connected computation | `app/src/components/study-sheets/SheetHero.tsx:65–76`; input × weight → prediction, then a separate weight update |
| `CheckpointIcon` | Workspace version history and dashboard Checkpoints | `app/src/routes/workspace.tsx:70,91`; History currently labels retained versions. `app/src/routes/dashboard.tsx:309,340,575` uses GitCommitVertical |
| `HintIcon` | Progressive help in Lab Units | `app/src/components/lab/LabHintDrawer.tsx:26–53`; first hint, more specific hint, then answer approach |

Source inspected 2026-09-09. Tensor is an inspection metaphor: extracting a solid 1 × 2 × 2 block does not delete values. Network expresses connected computation, not a full autograd or training model. Checkpoint denotes the retained version; Retry remains appropriate for the separate restore/reset action. Hint belongs beside the native disclosure label and must not reveal content automatically.

Apply the same UI-2/4, COLOR-2/5, A11Y-2/4, and MOTION-1/4/6/7 integration rules above. The four are available as named exports and in the Learning filter, with their complete gestures in **Platform / 02**. Prefer still solid in compact, frequently used controls. No platform call sites are modified by this library batch.

## Platform / 03

| Library export | Actual platform need | Observed source in CraftingAttention |
| --- | --- | --- |
| `WorkspaceIcon` | Navigate to the Learner's growing codebase and saved state | `app/src/components/PlatformCommandPalette.tsx:113–118`; currently FolderTree for Workspace history |
| `GaugeIcon` | Dashboard overview and a calibrated difficulty cue | `app/src/components/PlatformCommandPalette.tsx:105–110`; Gauge for Dashboard. `app/src/components/home/LearningCatalogPage.tsx:175` uses Gauge beside difficulty |
| `OrbitIcon` | Explore the curriculum atlas | `app/src/components/PlatformCommandPalette.tsx:97–102`; Orbit routes to `/paths/universe` |
| `LifebuoyIcon` | Open Support | `app/src/components/PlatformCommandPalette.tsx:129–134`; currently LifeBuoy |

Source inspected 2026-09-09. Workspace depicts an organized working surface; history and restoration still belong to the platform's real Checkpoint flow. Gauge returns to its starting reading and cannot indicate increased mastery. Orbit makes one finite traversal with a stationary center; it is not a loading spinner. Lifebuoy offers support without sending a request or implying a response.

Catalog categories reflect general meaning: Workspace is Development, Gauge and Lifebuoy are Interface, and Orbit is Learning. **Platform / 03** groups all four for review. The existing UI-2/4, COLOR-2/5, A11Y-2/4, and MOTION-1/4/6/7 handoff rules remain binding; frequent navigation should generally use still compact icons. This batch does not change platform call sites.

## Platform / 04

| Library export | Actual platform need | Observed source in CraftingAttention |
| --- | --- | --- |
| `SigmaIcon` | Sum loss reduction | `app/src/lessons/primitives/r3f/LossReductionArena.tsx:385`; Sigma is the real Sum mode icon |
| `BugIcon` | Diagnose a buggy parameter-registration case | `app/src/lessons/primitives/r3f/ParameterRegistrationScanner.tsx:359`; Bug labels the buggy case |
| `SlidersIcon` | Adjust independent experiment parameters | `app/src/lessons/primitives/viz/BackpropFlow.tsx:424–440` and `app/src/lessons/primitives/nn/GradientDecayExplorer.tsx:846–878`; a proposed affordance for existing functional controls, not an existing Sliders import |
| `GraduationCapIcon` | Browse Paths | `app/src/components/PlatformCommandPalette.tsx:89–94`; GraduationCap routes to `/paths` |

Source inspected 2026-09-09. Sigma denotes reduction, not an invented numerical answer. Bug locates the fault without asserting a repair. Sliders previews one independent adjustment without changing a real parameter. Graduation Cap invites curriculum exploration without certifying completion. The category split is Learning / Development / Interface / Learning.

Apply UI-2/4, COLOR-2/5, A11Y-2/4, and MOTION-1/4/6/7. Preserve the native control's label, state and keyboard behavior; use semantic currentColor. Prefer still 24px solid for frequent actions and 48px+ dither for larger entry points. **Platform / 04** groups the four performances. This batch adds library exports and does not modify platform call sites.

## Platform / 05

| Semantic name / export | Actual platform need | Observed source in CraftingAttention |
| --- | --- | --- |
| Code Run / `CodeRunIcon` | Start a Run | `app/src/routes/lab.$slug.tsx:656`; Run code |
| Test Suite / `TestSuiteIcon` | Run tests / visible tests | `app/src/routes/lab.$slug.tsx:657`, `app/src/routes/problem.$slug.tsx:2913–2925`; `ExecutionState.tsx:71–74` uses TestTube2 |
| Milestone / `MilestoneIcon` | Capability marker in a Path | `app/src/routes/paths.universe.tsx:1661`; proposed affordance beside the existing Milestone label |
| Concept Review / `ConceptReviewIcon` | Revisit a concept in a Review View | `app/src/content/reviews/nn-review/index.ts:4–13`; proposed entry-point affordance for the real Review View |

Source inspected 2026-09-09. Preserve Run versus Submission and advisory visible tests versus authoritative server grading (ADR-0005). A Milestone flag does not claim completion. Concept Review retains context and does not reveal an answer. Apply UI-2/4, COLOR-2/5, A11Y-2/4 and MOTION-1/4/6/7. Use native labels/state and semantic currentColor; prefer still compact solid for repeated actions. **Platform / 05** groups the four exports. No platform call sites changed.

## Platform / 06

| Semantic name / export | Actual platform need | Observed source in CraftingAttention |
| --- | --- | --- |
| Learning Rhythm / `LearningRhythmIcon` | Daily learning cadence and goal | `app/src/routes/settings.tsx:184–204`; Learning rhythm, Daily goal, currently Clock3 |
| Gradient Check / `GradientCheckIcon` | Centered derivative audit | `app/src/lessons/primitives/r3f/GradientCheckMicroscope.tsx:583–593`; Centered audit, currently GitBranch |
| Experiment Compare / `ExperimentCompareIcon` | Paired optimizer views | `app/src/lessons/primitives/r3f/MomentumNesterovPhysicsLab.tsx:1167–1171`; Compare, currently GitCompare |
| Training Step / `TrainingStepIcon` | Commit one optimizer step | `app/src/lessons/primitives/r3f/MomentumNesterovPhysicsLab.tsx:1226–1231`; Step motion, currently StepForward |

Source inspected 2026-09-09. These are proposed semantic affordances for real controls, not replacements already made. Learning Rhythm does not start a timer or change the Daily goal. Gradient Check does not claim the audit passed. Comparison retains different evidence and no invented winner. Training Step illustrates one update, not guaranteed loss reduction or convergence. The actual lesson remains authoritative for state and numeric results.

Apply UI-2/4, COLOR-2/5, A11Y-2/4 and MOTION-1/4/6/7. Preserve native labels, focus, disabled states and actual control semantics. The less familiar mathematical icons especially need their labels; use solid for compact controls and 48px+ dither for entry points. **Platform / 06** contains the four named exports. No platform call sites changed.

## Selection policy — user correction, 2026-09-09

Future batches must come from **real platform interface needs**: existing controls, navigation, status affordances or actions missing from this library. Inspect the platform source first. Record the concrete call site and existing label/icon before selecting each candidate. Prefer useful reusable interface icons; do not select another set merely because its concepts appear in lesson content. Keep batches to four.

## Platform / 07 — retained concept studies

These four were already created when the user corrected the direction and explicitly requested committing them. They remain available in the library; their lesson references are semantic grounding, not evidence of missing interface icons or approval to integrate them.

| Name / export | Semantic source inspected in CraftingAttention |
| --- | --- |
| Tokenize / `TokenizeIcon` | `app/src/lessons/primitives/systems/TokenizerViz.tsx:586–609`; text input and tokenized result |
| Embedding Lookup / `EmbeddingLookupIcon` | `app/src/content/tokens-language-modeling/tiny-language-model-lab/index.ts:89–103`; token ID selects a copied table row |
| Attention Focus / `AttentionFocusIcon` | `app/src/lessons/primitives/viz/AttentionHeatmap.tsx:288–300`; query/key relations. `nn/DictionaryLookupViz.tsx:7–16` distinguishes attention from hard lookup |
| Batch Sampling / `BatchSamplingIcon` | `app/src/lessons/primitives/math/GradientBatchEstimatorViz.tsx:13–16,51–66`; full, single and mini-batch sample selection |

No call sites changed. These gestures do not perform tokenization, return numerical embeddings, compute attention or alter batch selection. Apply UI-2/4, COLOR-2/5, A11Y-2/4 and MOTION-1/4/6/7 to any later integration. Preserve native labels and real state; prefer still solid for compact controls. Dither is intended for larger labeled entry points.

## Platform / 08 — existing interface controls

| Semantic name / export | Concrete platform control | Observed source in CraftingAttention |
| --- | --- | --- |
| Save Preferences / `SavePreferencesIcon` | Save preferences, idle/pending icon | `app/src/components/ui/amicro/ActionMorph.tsx:244–251`; invoked with real persistence in `app/src/routes/settings.tsx:322–342` |
| File Explorer / `FileExplorerIcon` | Show file explorer | `app/src/routes/lab.$slug.tsx:1669–1678`; `explorerOpen`, `toggleExplorer`, PanelLeftOpen/PanelLeftClose |
| Expand View / `ExpandViewIcon` | Expand visualizer | `app/src/routes/problem.$slug.tsx:1786–1795`; `setExpanded(true)` guarded by `canExpand`, existing ExpandIcon |
| Sign Out / `SignOutIcon` | Authenticated Sign out | `app/src/routes/settings.tsx:170–179`; `originSession.signOut()`, currently ShieldCheck |

Source inspected 2026-09-09 before selection. Every candidate maps to an existing functional control, not a lesson topic. The Bookmark affordance was excluded from this batch because its inspected button had no action handler.

Apply UI-2/4, COLOR-2/5, A11Y-2/4 and MOTION-1/4/6/7. Retain native targets, accessible labels and state. SaveActionButton owns pending/success/error; this animation never certifies persistence. Use File Explorer for Show and preserve a truthful Hide treatment. Keep Expand's desktop eligibility and disabled explanation. Sign Out belongs only to the authenticated action; keep Sign in distinct. Prefer still solid at compact, frequently used controls; full gestures suit larger infrequent entry points. No platform call sites changed in this library batch.

## Platform / 09 — navigation and workspace

Source inspected 2026-09-10 before selection. These are additions to the separate icon library; no platform call sites changed.

| Semantic name / export | Existing platform need | Observed source |
| --- | --- | --- |
| Back / `ArrowLeftIcon` | Return from Workspace or Discussions to Dashboard | `app/src/routes/workspace.tsx:61`; `app/src/routes/discussions.$unitId.tsx:42` |
| History / `HistoryIcon` | Activity history and saved Workspace versions | `app/src/routes/dashboard.tsx:511`; `app/src/routes/workspace.tsx:91` |
| Collapse Panel / `PanelLeftCloseIcon` | Hide file explorer | `app/src/routes/lab.$slug.tsx:1669–1678`; existing conditional PanelLeftClose |
| Zoom Out / `ZoomOutIcon` | Reduce curriculum-map magnification | `app/src/routes/paths.universe.tsx:448`; `ca-map-zoom`, detail 0.86 |

Collapse Panel complements the existing File Explorer opening gesture. History does not restore a Checkpoint; Back does not mutate routing; Zoom Out does not dispatch map events. Native controls retain those effects and their actual accessible labels/state. Apply UI-2/4, COLOR-2/5, A11Y-2/4 and MOTION-1/4/6/7. Use semantic currentColor, labeled targets and still compact solid for frequently repeated actions. The detailed gestures are available at larger entry points. All four exports are introduced in 0.2.0.

## Cognimated selection / 01

Source inspected 2026-09-18 in the adjacent `web-absorb` checkout. These four exports are **unreleased**, local library additions; no platform source was modified.

| Export | Existing control | Concrete source in web-absorb |
| --- | --- | --- |
| `SimplifyIcon` | Simplify selected text | `extension/content/selection-transform-controller.js:85–89,567`; `data-mode="simplify"` calls `transform('simplify')` |
| `TightenIcon` | Make selected text more concise | `extension/content/selection-transform-controller.js:91–95,568`; `data-mode="concise"` calls `transform('concise')` |
| `VividIcon` | Make selected text more vivid | `extension/content/selection-transform-controller.js:97–101,569`; `data-mode="vivid"` calls `transform('vivid')` |
| `TransformScopeIcon` | Switch selected-passage versus whole-article transform scope | `extension/content/selection-transform-controller.js:73–83,576,904–910,1142–1144`; `.scope` toggles the host's `selection` / `article` target set |

The corrective drawings keep text and scope geometry as actors. Simplify folds subordinate branches into one readable spine; Tighten compresses eight ordered word units and their whitespace between fixed bounds; Vivid grows one expressive ink accent from a focus word's baseline; Transform Scope expands a selection lens over retained page content until it reaches the page boundary, then returns. Existing Sparkles, Close, History, ArrowRight and Send remain unchanged.

Keep the host's native labels, target sizes, selection ownership, disabled/loading state and `aria-pressed` behavior. The library does not apply rewrites, change scope, mutate article content or certify a successful result. Prefer still Solid at 16–24px; Dither is intended for larger references. Reduced motion keeps all command/scope silhouettes, and React/SVG share the same finite transform/opacity tracks. [Individual reviews and checks](motion-evidence/cognimated-selection-01/README.md).

## Cognimated reader / 01

Source inspected 2026-09-17 in the adjacent `web-absorb` checkout. These four exports are **unreleased**, local library additions; no platform source was modified.

| Export | Existing control | Concrete source in web-absorb |
| --- | --- | --- |
| `ReadingFocusIcon` | Start guided reading / Reading timer | `extension/content/reading-focus-timer.js:1020`; `.guide-toggle`, `_toggleGuide()` at line 1242 |
| `StartAtTextIcon` | Choose guided reading starting word | `extension/content/reading-focus-timer.js:1032`; `.start-picker`, `_toggleStartPicker()` at line 1243 |
| `ListenIcon` | Listen reading mode | `extension/content/reading-focus-timer.js:1047`; `data-reading-mode="listen"`, mode change listener at line 1252 |
| `ReadAloudIcon` | Read aloud reading mode | `extension/content/reading-focus-timer.js:1048`; `data-reading-mode="read"`, mode change listener at line 1252 |

Reading Focus advances a margin marker inside a soft-square reading timer, distinct from Learning Rhythm's weighted metronome and Gauge's calibrated needle. Start at Text places a caret beside a sentence and identifies its first word. Listen sends sound out of a rounded page, distinct from Volume's loudspeaker. Read Aloud centers microphone intake above a responding transcript; it never shares Listen's outward wave story. These bespoke drawings share only their contour/text/response stroke hierarchy (1.5/1.25/1 units), not another icon's artwork or performance.

Keep native labels, pressed/disabled state, tap targets, and keyboard behavior. Still solid is appropriate at 16–24px; dither is intended for 48px and above. The host remains authoritative for elapsed reading time, selected start, synthesized speech, microphone permission, STT availability and recognized reading progress. These finite gestures cannot certify a recognized word or grant progress; no success ticks or completed-state morphs appear. Reduced motion and `animate={false}` retain all identifying parts at rest. React finishes an initiated gesture after departure and ignores overlapping triggers. Standalone SVG exports carry identical tracks, but CSS hover playback ends on pointer departure; use a focusable parent `.di-trigger` for keyboard activation.

Outline now opens a transparent core in the primary 1.5-unit contours, leaving 0.5-unit boundary rails; prose stays single-line at 0.9 and responses use 0.75. Solid and dither are unchanged. Raster tests distinguish all four at 16/24/48px, but human recognition and contrast at compact sizes remain unapproved; fine Outline detail needs user review before toolbar integration.

Compare the **Cognimated reader** studio family, [composition revision](motion-evidence/cognimated-reader-refinement/README.md) and [Outline checks](motion-evidence/cognimated-reader-outline/README.md) before future call-site integration. User visual approval is still required.

## Cognimated reader / 02

Source inspected 2026-09-17 in the adjacent `web-absorb` checkout. Exactly four library additions; no platform source modified, package version change or publication.

| Export | Actual control | Observed source in web-absorb |
| --- | --- | --- |
| `DragHandleIcon` | Move or collapse reading controls; drag grip | `extension/content/reading-focus-timer.js:1016`, `GRIP_ICON` at line 319 |
| `SkipBlockIcon` | Skip current block | `extension/content/reading-focus-timer.js:1035`, `SKIP_ICON` at line 326 |
| `CollapseRailIcon` | Collapse reading controls | `pwa/src/ReadingListView.tsx:127`; extension `.drag-handle` also toggles the rail |
| `HeadphonesIcon` | Headphone/audio output; existing Download MP3 affordance | `pwa/src/ReadingListView.tsx:124`, currently Lucide Headphones |

Drag Handle is a ribbed movable grip rather than menu dots. Skip Block retains both chunks and bypasses the current block in the gutter, rather than moving to another page. Collapse Rail retracts a detached vertical right rail into a retained tab, distinct from Panel Left Close's workspace drawer. Headphones is the output device, distinct from Volume's speaker and Listen's speaking page.

The **Cognimated reader controls** studio set opens for feedback. User screenshot corrections center the first two compositions, join the skip-arrow contour, mask overlapping Outline joints and lighten Solid strokes. All four have independent [review records and checks](motion-evidence/cognimated-reader-02/README.md); corrected visual acceptance is pending.

Retain native labels, focus, disabled state, `aria-expanded`, target sizes and truthful host actions. The library does not implement dragging, block selection, rail state or audio/download success. Prefer still compact Solid for repeated actions; dither suits larger previews. Reduced motion retains all static meaning. React completes triggered playback after departure; standalone CSS hover cannot. Integration remains a separate task.

## Cognimated reader / 03

Source inspected 2026-09-17 in the adjacent `web-absorb` checkout. Exactly four local additions. No platform edits, package version change, publication or deployment.

| Export | Actual control | Observed source in web-absorb |
| --- | --- | --- |
| `ReadingPaceIcon` | Reading pace / WPM panel and range | `extension/content/reading-focus-timer.js:1033,1059–1060`; `.speed-toggle` and `.speed-range`; handlers at 1248–1250, `setWpm` at 1223 |
| `ReaderPathIcon` | Main path switch; skip captions, references, symbols and asides | `extension/content/reading-focus-timer.js:1034,1247,2083–2088`; `guided-word-reader.js:19,101–107,302–310,413–423` |
| `PreviousWordIcon` | Seek toward the preceding readable word | `extension/content/reading-focus-timer.js:1064,1244,2072,2107`; `.step-prev`; **one word only in Paced mode, five in Listen/Read** |
| `NextWordIcon` | Seek toward the next readable word | `extension/content/reading-focus-timer.js:1066,1245,2073,2108`; `.step-next`; **one word only in Paced mode, five in Listen/Read** |

Reading Pace uses a detented horizontal rate control under fixed words, not Gauge's calibrated needle or Learning Rhythm's pendulum. Reader Path uses a hinged route tongue and retained prose/aside, not CraftingAttention Path's sequence of milestone nodes. Previous/Next Word retain a three-word strip and fixed direction arrow while their selection shoe steps exactly one interval. They are not renamed ArrowLeft/ArrowRight performances.

### Integration boundary discovered in the actual controls

The requested one-word Listen/Read semantics do **not** match current behavior: click handlers use `mode === 'paced' ? 1 : 5`, and the accessibility labels explicitly become “Back five words” / “Forward five words.” These new icons implement the requested **single-word affordance** for future integration; do not claim that Listen/Read now seeks one word, or relabel the existing five-word buttons without changing behavior in a separately authorized platform task. `seekToIndex` also skips excluded word kinds in the chosen direction when Main path is on; one step means the adjacent readable word, not necessarily raw index ±1.

The speed range is hidden/disabled in Read-aloud mode (`reading-focus-timer.js:2101–2103`); its parent button also opens mode/options. Keep the actual parent label truthful. Reader Path is an option glyph, not the checked-state indicator: retain the native `role="switch"`, `aria-checked`, on/off labels and visible host state. The preview never removes article content or grants recognized reading progress.

Keep disabled boundaries, focus, native targets and real seek state. Prefer still Solid for repeated 16–24px actions; Dither suits larger previews. Reduced motion preserves complete static meaning. The shared React engine completes a gesture and ignores overlapping triggers; CSS-only SVG hover ends on departure and uses a focusable `.di-trigger` parent for keyboard activation. [Reviews and verification](motion-evidence/cognimated-reader-03/README.md). User visual approval remains pending.

## Kit sets — dithered.dev, 2026-12-27

Source inspected in this repository. The scene editor and the site drew these by hand or had no icon. No call sites changed.

| Library export | Existing control | Source |
| --- | --- | --- |
| `ChartLineIcon`, `ChartDonutIcon`, `ChartScatterIcon`, `ChartRadarIcon` | Chart types on the Charts page | `demo/content/charts.ts` |
| `UndoIcon`, `RedoIcon` | Undo and Redo in the scene editor | `demo/studio/Studio.tsx`, `studio-history` |
| `ShuffleIcon` | Shuffle in the scene editor and on demos | `demo/studio/Studio.tsx`, `demo/ui.tsx` |
| `CropIcon` | Format in the scene editor | `demo/studio/Studio.tsx`, `tool('format')` |
| `PaletteIcon`, `PresetsIcon` | Palette and Presets in the scene editor | `demo/studio/Studio.tsx`, `demo/PaletteMenu.tsx` |
| `ImageIcon` | Picture input on the Components page | `demo/pages/ComponentsPage.tsx` |
| `FilterIcon` | Category filter over the icon gallery | `demo/CategoryFilter.tsx` |
