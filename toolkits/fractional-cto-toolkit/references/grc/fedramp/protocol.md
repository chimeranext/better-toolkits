# Skill `fedramp` — protocol SSOT

## Purpose

Prepare a cloud service offering (CSO) for FedRAMP authorization — the US
government's program for assessing and authorizing cloud services. The work
flows from NIST SP 800-53 controls and produces a package reviewed by a
3PAO and a federal agency.

Grounded in the CTO-role references (Splunk, Devox; Sushegaad GRC as benchmark
only).

## When to use

- A client sells a cloud service to US federal agencies or state customers
  that require FedRAMP.
- A client has an ATO and needs continuous-monitoring posture.
- A client wants to know which authorization path (agency, Joint
  Authorization Board/JAB, or FedRAMP Marketplace growth) fits.

## Method

1. **Determine impact level**: FIPS 199 low, moderate, or high for the
   service's confidentiality, integrity, and availability.
2. **Bound the system**: define the FedRAMP boundary, inherited vs. customer
   responsibility (the Customer Responsibility Matrix), and any
   external/legacy components.
3. **Select the control baseline** (NIST SP 800-53 per impact level) and apply
   the FedRAMP baseline tailoring and required parameters.
4. **Write the System Security Plan (SSP)**: describe the system and document
   control implementation (narrative + evidence).
5. **Engage a 3PAO** to perform the independent assessment (readiness
   assessment first, then the full assessment).
6. **Address findings**: close the POA&M items (security weaknesses) to
   acceptable levels.
7. **Package and submit**: submit SSP, assessment report, and POA&M; obtain
   the agency Authority to Operate (ATO) or a FedRAMP authorization.
8. **Continuous monitoring**: monthly/quarterly activities — scans, POA&M
   updates, and annual assessments.

## Artifact

A FedRAMP package: impact-level determination, systems boundary and customer
responsibility matrix, SSP, control implementation summary, and POA&M.

## Contract

- Control inheritance is documented, not assumed; the CRM is explicit.
- The 3PAO runs the assessment; the client provides evidence and fixes
  findings.
- Vendor-neutral and client-neutral.
- Handover: on engagement end, transfer to the Chief Compliance Officer (CCO)
  — package status, POA&M, evidence.
- Verify against the current FedRAMP baselines and 800-53 revision.
