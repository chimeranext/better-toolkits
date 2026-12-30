# aws-estimate-costs — protocol (stub)

Status: stub scaffold. Fill this protocol from the sources below before treating it as a procedure.

## Scope (to fill)

- Provider: AWS
- Verb: estimate (retail pricing)
- Boundary: read-only assessment. No workload mutation.

## Procedure outline (to fill)

1. Identify service, region, SKU or size, and instance count from IaC or config. Record a source per input (observed vs assumed).
2. Query retail prices: AWS Price List Query API (describe-services, get-attribute-values, get-products in the us-east-1 endpoint) or bulk S3 offer files per service.
3. Price scenarios: unit price times instances times hours (730h default month). Label every assumption.
4. Missing SKU, region, or instance count means scenario ranges plus a NOT VERIFIABLE verdict for any exact total.
5. Report the table with sources. Never present an estimate as a bill.

## Fill sources

- AWS Price List Query API (describe-services, get-attribute-values, get-products): https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/using-price-list-query-api.html
- AWS bulk price list files (S3 offer files per service and region, index.json entry point)
- AWS agent-toolkit-for-aws `aws-well-architected-review` (Apache-2.0) — pattern reference only
- AWS agent-toolkit-for-aws `aws-billing-and-cost-management` and `estimating-aws-workload-costs` — pattern reference only

## Guardrails

- Label every input observed, assumed, or NOT VERIFIABLE. An exact total with unknown SKU, instances, or usage is a failed run.
- Read-only by default. Issue creation and any mutation need explicit approval.
- Evidence per claim: command, output excerpt, and source path or API response.
- Reference repos are pattern sources only. Protocol text here stays original.
