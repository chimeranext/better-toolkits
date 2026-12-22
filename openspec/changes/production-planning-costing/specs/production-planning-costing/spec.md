# production-planning-costing Specification

## Purpose

Production planning and costing skills for `manufacturing-robotics-toolkit`.
This toolkit is the SSOT for the six skills below. The logistics toolkit
(`[LOG]`) references these skills. It does not duplicate them.

## ADDED Requirements

### Requirement: Master production schedule protocol

The toolkit SHALL provide a `production-plan-master` protocol that builds a
master production schedule (MPS) from forecast, on-hand inventory, safety
stock, lot rules, and demonstrated capacity.

#### Scenario: Planner builds a feasible MPS

- **WHEN** a planner gives weekly forecast, on-hand stock, safety stock, and
  a capacity limit
- **THEN** the protocol returns MPS quantities per period, projected
  available balance, available-to-promise (ATP), and a capacity verdict per
  period

#### Scenario: Capacity uses demonstrated output

- **WHEN** nominal capacity and end-of-line output differ
- **THEN** the protocol sizes the plan with demonstrated (effective)
  capacity, not nominal capacity

### Requirement: Material requirements protocol

The toolkit SHALL provide a `production-plan-materials` protocol that
explodes the MPS through the bill of materials into planned orders, with
lead-time offset and netting against on-hand and scheduled receipts.

#### Scenario: MPS explodes to purchase and production orders

- **WHEN** an MPS, a multi-level bill of materials, lead times, and stock
  policies exist
- **THEN** the protocol returns gross and net requirements, planned order
  receipts, and planned order releases per item and period

#### Scenario: Past-due release flags a problem

- **WHEN** a planned order release date falls before the planning horizon
- **THEN** the protocol flags the release as past due instead of hiding it

### Requirement: Demand forecast protocol

The toolkit SHALL provide a `demand-forecast-plan` protocol that forecasts
demand from history, compares candidate methods by back-test error, and
delivers a forecast with an accuracy measure.

#### Scenario: Method choice follows back-test error

- **WHEN** two or more forecast methods fit the same history
- **THEN** the protocol selects the method with the lower back-test error
  (MAPE or RMSE) and states the error of the chosen method

### Requirement: Job and process costing protocol

The toolkit SHALL provide a `costing-process-orders` protocol with two
branches: job-order costing (direct material + direct labor + applied
overhead per order) and process costing (equivalent units, cost per
equivalent unit, transferred cost, ending work-in-process).

#### Scenario: Job cost sheet closes

- **WHEN** direct material, direct labor hours, and a total overhead pool
  with an allocation base exist for two or more orders
- **THEN** the sum of order costs equals the sum of the three cost
  elements, with no residual

#### Scenario: Process cost closes

- **WHEN** units started, completed units, ending work-in-process with
  percent completion, and period costs exist
- **THEN** transferred cost plus ending work-in-process cost equals total
  period cost, computed separately for materials and for conversion

### Requirement: ABC allocation protocol

The toolkit SHALL provide a `costing-allocate-abc` protocol that assigns
overhead through activities and activity drivers (including time as a
driver in purchasing), and compares the result with a single-base
traditional allocation to expose cross-subsidies.

#### Scenario: ABC exposes a subsidy

- **WHEN** two products share overhead but consume activities at different
  rates
- **THEN** the protocol shows unit cost under ABC and under the traditional
  base, and names which product subsidizes which

### Requirement: Break-even protocol

The toolkit SHALL provide a `costing-analyze-break-even` protocol that
computes break-even units and revenue from fixed cost, price, and variable
unit cost, plus margin of safety and units for a target profit.

#### Scenario: Break-even from classified costs

- **WHEN** fixed cost per period, price, and variable unit cost exist
- **THEN** the protocol returns break-even units, break-even revenue,
  profit at expected volume, and the volume for a stated target profit

### Requirement: SSOT declaration

Every protocol in this capability SHALL declare that `[LOG]` references
the skill and does not duplicate it.

#### Scenario: Logistics needs a plan or a cost

- **WHEN** a logistics task needs an MPS, an MRP explosion, a forecast, or
  a product cost
- **THEN** the answer points to the manufacturing protocol as SSOT
