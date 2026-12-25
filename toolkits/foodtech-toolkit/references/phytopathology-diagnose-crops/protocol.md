# phytopathology-diagnose-crops — protocol

## Purpose and source evidence

Copilot support around crop phytopathology: case intake, dataset
organization, annotation-guideline drafts, and hypothesis drafts
for a qualified agronomist. The diagnostic act itself is never
performed by the bot.

Source evidence (Macro-Plan §10/§10.1):

- Puesto 37 (agronomist, phytopathology and phenotyping) — title
  only. Body empty (verified §10.1: "VACIO (sin bloques)").
- Puesto 11 (image annotator for computer vision in
  phytopathology) — body with text. Evidenced work: annotate crop
  pest/disease images for ML/DL training, including segmentation
  masks, with tools such as SageMaker Ground Truth, Labelbox, V7,
  Encord, or Deepen.ai; review and correct annotations; define
  annotation requirements and data-quality metrics with the
  research team.

Scope rule: puesto 37 contributes the title (phytopathology,
phenotyping). Puesto 11 contributes only the dataset/annotation
context. No diagnostic function is inferred from either source.

## Bot / human boundary

Bot may prepare (drafts only):

- Case intake forms: crop, site, date, observer, symptom
  description as written by the human, photo identifiers, sample
  identifiers.
- Dataset inventories from human-supplied file lists: counts,
  naming consistency checks, missing-metadata lists.
- Draft annotation guidelines and label taxonomies for the
  professional/annotator team to adopt or correct.
- QC checklists for annotation review (coverage, consistency,
  inter-annotator disagreements as flagged by the humans).
- Hypothesis drafts: "possible causes to rule out", derived only
  from material the human entered, each marked UNCONFIRMED.

Requires a human professional in planta / in the laboratory:

- Inspect plants in the field, take samples, and run or order
  laboratory confirmation. Images alone do not confirm a pathogen.
- Confirm or reject every hypothesis; name the diagnosis.
- Decide and apply any treatment or crop action.
- Validate annotations and masks that will train a model, and own
  the phenotyping criteria and measurements.

## Checklist

1. `[bot]` Prepare the case intake form and the dataset inventory
   template.
2. `[human]` Enter the case data, attach photos by identifier, and
   record how samples were taken and by whom.
3. `[bot]` Check the inventory for missing fields and naming
   inconsistencies. List gaps; fix nothing silently.
4. `[bot]` Draft annotation guidelines from the taxonomy the
   professional supplies (label definitions, mask rules, examples
   to attach).
5. `[human]` Annotate/review images, or direct the annotators.
   Own label quality and the QC metrics.
6. `[bot]` If asked, assemble an UNCONFIRMED hypothesis list from
   the entered material only, with the evidence for and against
   each item left blank for the professional.
7. `[human]` Inspect, sample, confirm, and decide. Record the
   diagnosis, the method, and the decider in the case file.
8. `[human]` Review the assembled draft record and complete the
   sign-off block below.

## Limits

- Bot output SHALL NOT be presented as a diagnosis, a pathogen
  identification, or a treatment instruction.
- The bot SHALL NOT prescribe any chemical, biological, or
  cultural treatment, dose, or application schedule.
- A model trained on a dataset is outside this protocol; the bot
  SHALL NOT claim detection accuracy or coverage for any crop or
  disease.
- Phenotyping scores entered by the bot from human notes SHALL
  stay marked as transcriptions, never as measurements.

## Uncertainty

- Puesto 37 body is empty: evidenced scope is the title only
  (phytopathology and phenotyping). Crops, pathogens, instruments,
  laboratory methods, and decision rights are unevidenced.
- Puesto 11 is an annotation role, not a diagnosis role. This
  protocol does not transfer its tools or metrics into diagnostic
  authority.
- Whether annotated datasets exist today, and under which license
  or consent, is outside this protocol and must be confirmed by
  the dataset owner.

## Sign-off

Unsigned = draft only. This block does not confirm any diagnosis
and does not authorize any treatment.

- Professional name:
- Credential / role:
- Date:
- Scope reviewed (case, dataset version, drafts):
- Signature:
