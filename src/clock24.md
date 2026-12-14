# A 24-hour promise on every order

A single product uses dedicated inventory, assembly lanes and courier teams. Each eligible kit contains 18 qualifying roses plus greenery in the reference case. The 24-rose option assumes the same kit count and line rate, which requires a separate production trial. A kit is the stock for one order. Staff still have to assemble, inspect, wrap and dispatch the gift. These inputs are design assumptions for a simulation. They do not establish market demand, supplier availability, vase life, willingness to pay or an actual delivery guarantee.

## How the clock runs

Score every request placed Monday through Sunday. Add two ordinary days before Monday to build up work in progress and two after Sunday to finish the scored orders. The simulation keeps taking ordinary orders on those extra days. Time is local and the example week has no daylight saving change. Every request enters the denominator, even when the factory cannot fulfill it. Count a gift as successful only when the modeled delivery occurs within 1,440 minutes of placement. A customer ordering Saturday at 17:00 must receive it by Sunday at 17:00. A late drop stays late. An order still awaiting dispatch at 36 hours is canceled and counted as unserved. No request gets silently deferred outside the score.

Place orders in 10-minute batches around a fixed daytime peak. Monday to Friday use 87%, 91%, 95%, 101% and 109% of ordinary daily demand. Sunday uses the balance of six ordinary days, approximately 117%. Set Saturday to the daily amount for an ordinary week or replace it with the holiday test. The reference daily amount of 877 rounds 320,000 annual orders divided by 365. This is a deliberately concentrated stress week, not an annual forecast. Seasonal concentration and weekday demand are unverified. The fixed 24 hourly weights, starting at midnight, are 6, 4, 2, 2, 2, 4, 10, 22, 42, 65, 79, 77, 70, 68, 64, 60, 65, 70, 67, 63, 59, 50, 32, 17. Cumulative proportional allocation rounds to whole gifts.

## Inventory and workmanship

Pre-approved stock arrives once at 05:30. On normal days the model assumes perfect planning of that day's demand. Saturday receives the ordinary daily amount plus a chosen percentage of Saturday demand above that level, rounded to whole kits. At 100% holiday coverage the reference case needs an extra 4,383 kits, or 78,894 extra qualifying roses plus greens. The full Saturday shipment contains 94,680 qualifying roses. Growers or suppliers must deliver the accepted count after grading. Raw inputs and cull expense are additional. Earlier released stock is used first.

The clock allows 36 hours from release at the hub through doorstep delivery, including the full estimated route time as a conservative reserve. Discard unbuilt stock that cannot support one more 10-minute work interval and a full route. A packed gift too old to leave is discarded and the order is unserved. This limit is a proposed quality policy. It says nothing about time between harvest and hub intake. Record actual harvest dates and cold-chain conditions, and validate vase life independently.

Each line operates daily from 06:00 for the selected hours. Its rate is accepted packed bouquets per running hour, including all preparation, finishing, inspection and packing losses. The standard screen assumes 160 per hour per line. Assign available whole units of capacity every 10 minutes, oldest waiting orders first. Unused capacity disappears at the end of each interval. Finishing takes one time interval. No separate wet hold is included. The process needs a validated direct-pack design. A nominal rate does not establish achievable quality or unconstrained staffing.

## Courier routes

Orders cycle through a fixed borough mix of 40% Manhattan, 25% Brooklyn, 20% Queens, 10% Bronx and 5% Staten Island. These are synthetic territories. Each courier team takes up to 15 gifts for one borough. From 08:00 on the half-hour, routes leave if a full route can finish by 22:00. Give priority to the oldest order among ready territories. A partial route waits until the final wave or until waiting another half-hour would risk the leading order's promise or freshness limit. Route time to the first door is 23% of the chosen full-route duration. Each later stop consumes one fourteenth of the remaining 77%. Round each elapsed arrival time up to a whole minute. The same team becomes available 30 minutes after its last stop.

Team count means simultaneous route capacity. The model makes no allowance for named addresses, elevator delays, redelivery, traffic variability, load volume, parking, individual shifts or minimum courier contract charges. Check whether a driver and vehicle can protect 15 premium bouquets on the actual route. Increasing team count assumes the additional teams can be secured. Their cost must be priced separately.

## Reference results

| Variant | Timely | Late | Unserved | Total requests |
|---|---:|---:|---:|---:|
| Ordinary week, Saturday 877 | 6,139 | 0 | 0 | 6,139 |
| Saturday 5,260, two lines, 12 h, 90 teams, 120 min full route | 10,522 | 0 | 0 | 10,522 |
| Same with 80% additional stock | 10,408 | 114 | 0 | 10,522 |
| Same with no additional stock | 6,139 | 154 | 4,229 | 10,522 |
| Same with one line | 7,229 | 1,294 | 1,999 | 10,522 |
| Same with 8-hour shifts | 9,683 | 839 | 0 | 10,522 |
| Same with 45 courier teams | 10,522 | 0 | 0 | 10,522 |
| Same with 30 courier teams | 8,977 | 60 | 1,485 | 10,522 |

Each variant changes one input from the 5,260-order Saturday reference case unless stated otherwise. In the reference case 95% of delivered gifts arrive within 15 hours 24 minutes. The slowest takes 17 hours. Manhattan order 7,647 enters Saturday at 17:00, finishes Sunday at 06:10, leaves at 08:00 and reaches stop 15 at 10:00. A calendar-day volume comparison misses this carryover.

With 80% of extra kits procured, all 5,260 Saturday orders still arrive on time. Those orders draw on Sunday inventory. Of Sunday's 1,026 requests, 114 arrive late. Replenishment borrowed from later days can shift more harm beyond the observed week, so check several consecutive weeks before promising daily service. A deterministic passing scenario is evidence of arithmetic capacity under its assumptions. It cannot establish year-round reliability.

## Reading the records

Individual order timestamps are decimal hours after Monday midnight. Empty entries indicate unreached stages. Day indices start at zero on Monday. Latency percentiles use the nearest rank and cover delivered orders only. Service uses all requests, with separate counts of late and unserved. A stock or production issue describes an order still waiting to build at its deadline, depending on whether any usable kit was available. Dispatch includes a packed expiry, an order waiting for a route or a delivery arriving late. These labels describe the blocked step and do not isolate a root cause.

Inventory receipts, expired stock, discarded packs, queued stock and route activity cover all 11 operating days. Route log timestamps are in minutes relative to the same Monday. The seven-day customer counts exclude warmup and cooldown cohorts. No cancellation or spoilage should be excluded from an actual financial trial. The simulation is a separate service check, with no automatic commercial credit for passing.
