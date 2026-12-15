# transport-plan-routes — protocol

Tags: [TRN·RTE]

## Purpose

Plan delivery routes with spreadsheet data and a plotted path. The
skill sequences stops, checks vehicle capacity, and flags costly
route shapes before a driver runs them. A human drives the route.

## Use when

- A user asks how to plan delivery routes in Excel.
- A user asks for a route sheet for one vehicle and one day.
- A user asks why a route costs too much already planned.
- A user asks how load volume limits a route.

## Inputs

Ask for the data below. Do not invent missing values.

- Stop list with address, demand units, and time window if known.
- Vehicle list with weight and volume capacity per unit.
- Depot or start point for each route.
- Date and working hours for the route plan.
- Fuel or per-kilometre cost input, if cost checks are in scope.

## Method

1. Frame the work as route programming with Excel data. The source
   course builds the method on spreadsheet inputs (`CGELh2yXKzA`
   3:11, 3:53).
2. Define one route as an ordered stop sequence. State the start
   point and every stop in order.
3. Assign demand to stops. Keep load per route in units, weight,
   and volume. Volume use matters: load cubication is a capacity
   variable in the transport source (`fotRYY5cPvM` 60:57, §11).
4. Plot the route before costing or assignment. Plotting is an
   explicit method step in the source (`CGELh2yXKzA` 30:04).
5. Check capacity per leg. Stop and re-split the route when weight
   or volume exceeds the assigned vehicle.
6. Sanity-check cost shape early. A poor route can turn costly
   fast (`CGELh2yXKzA` 14:00).
7. Hand the route sheet to a human dispatcher. The dispatcher
   assigns driver and vehicle. The agent never drives.
8. Treat dynamic re-planning as an extension. The source names
   dynamic route modelling at 45:07 (`CGELh2yXKzA` 45:07). Use it
   only when stop data changes during the day.

## Outputs

- Route sheet: stop order, load, capacity check, start time.
- Plotted path note or map link per route, if the user provides it.
- Exception list: overweight, over-volume, or late-window stops.
- Change note for dynamic re-plans after dispatch.

## Guardrails

- A human drives every route. This skill plans. It does not claim
  to execute transport by software alone.
- Verify addresses and time windows with the user. Never invent a
  stop address, quantity, or window.
- Excel here is a working model. Do not promise an optimal route
  without solver evidence and user data.

## Sources

| Video | Timestamp | Paraphrased insight |
|---|---|---|
| `CGELh2yXKzA` | 3:11 | Route programming runs on Excel data. |
| `CGELh2yXKzA` | 14:00 | A bad route shape can turn costly. |
| `CGELh2yXKzA` | 30:04 | Plotting the route is an explicit step. |
| `CGELh2yXKzA` | 45:07 | Dynamic route modelling extends the base method. |
| `fotRYY5cPvM` | 60:57 | Load cubication limits usable vehicle capacity. |

## Cross-references

- `freight-calculate-costs` for per-kilometre route costing.
- `fleet-monitor-kpis` for vehicle readiness before dispatch.
- `transport-measure-kpis` for route performance ratios.
