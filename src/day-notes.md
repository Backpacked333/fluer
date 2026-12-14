# Operating day • from farm lot to doorstep

This is a deterministic scenario model for promised gifts in New York City. Each simulated gift has its own assembly and dispatch history. The order IDs, routes and sensor times are synthetic. A passing run establishes arithmetic feasibility under the inputs. Field trials, route data and supplier acceptance tests remain essential.

## Clock and service target

All timestamps are elapsed local minutes from 00:00 on the operating date. 420 is 07:00 and 1,320 is 22:00. Values above 1,440 extend past midnight. The first collected farm lot becomes ready two hours before the selected hub start. Later lots follow at fixed intervals of 72% of the hub shift divided by the wave count. Changing the hub start moves those farm releases as well.

The shift lasts the selected hours and covers assembly and packing. Couriers can leave every half hour from 08:00 through the first half hour boundary at least 30 minutes after shift end. If the shift ends before 08:00, only the opening departure is available. Delivery at the selected cutoff counts as on time. The simulation includes late arrivals after cutoff and stops after the final modeled delivery or later outstanding receipt or wet release. Drivers may still be returning. Doorstep time represents a modeled successful delivery attempt.

## How to read the presets

| Scenario | Gifts | On time | Late | Unserved | Dominant issue |
|---|---:|---:|---:|---:|---|
| Normal | 877 | 877 | 0 | 0 | Base case |
| Holiday | 5,260 | 978 | 0 | 4,282 | Too little crop stock |
| Surge crew | 5,260 | 5,260 | 0 | 0 | Four lines and separate space study required |
| Long day | 5,260 | 5,138 | 122 | 0 | Doorstep cutoff |
| Late truck | 5,260 | 4,262 | 486 | 512 | Hydration past shift end |
| Cold hold | 5,260 | 2,825 | 275 | 2,160 | Cooling delay and full wet room |
| Line fault | 5,260 | 4,439 | 485 | 336 | Road cutoff and interrupted production |
| Courier gap | 5,260 | 2,010 | 0 | 3,250 | Too few couriers and slow travel |
| Faster routes | 5,260 | 5,260 | 0 | 0 | Fragile at slower travel times |

All counts use seed 47 and the reference recipe. The four-line surge assumes a different footprint or additional space. It bypasses the two-hour hold and requires an independently validated direct-pack product. The alternate long-day drawing fits two demonstration cells and a separate wet room. The earlier shift sizing study releases individual positions and assigns courier slots. This day study models actual batches and simulated arrivals, which changes the results.

With 45 carts, test 90% line efficiency and 80% of modeled road times on the long-day preset. The synthetic run reaches 5,260 by cutoff, with the final stop at 21:52 and 127 minutes where at least one line encounters wet capacity. Neither improvement is guaranteed. An alternative is 90% efficiency and 768 wet positions. Those extra three cart berths need a layout revision.

## Supply, temperature and shipping

- Annual commercial volumes behind the four core groups are 1,972,400 roses, 2,355,100 tulips, 1,821,700 lisianthus and 1,714,150 supporting stems. Crop days scale available graded stock at these average rates. Extra crop days can represent seasonally scheduled harvest or contracted inventory. The clock starts at release to cooling. It does not model cultivation or pre-release age.
- Protect the normal non-gift allocation for each crop before assigning gifts. The 8,605 reserved daily stems across all groups include 164 subscription bouquets at 14 stems each. Their shipping capacity is reserved once, with all subscription stems in wave one. Subscription jobs consume line, wet and packing time first. The remaining commercial, event and wholesale work uses separate handling and delivery staff. The simulation does not test those crews.
- Plan 4% extra gift material up to the weakest crop or freight limit. Every transport wave aggregates up to 49 carts at 480 loose stems per cart. That is a capacity envelope across vehicles. Verify truck payload, door dimensions and number of trips. Incoming loose-stem carts and wet bouquet carts serve distinct functions.
- Each wave begins at 20°C under a simplified 1°C cooling medium. The release delay is at least the user-selected time on air and long enough for the model to reach 3°C. Required minutes equal the cooling half-time multiplied by log base two of 19 divided by 2, rounded up. The baseline needs 37 minutes. Add 15 minutes of loading, nominal road time plus any truck delay and 10 minutes at receiving. This common test gate is illustrative. Measure real loads and enforce species-specific standards in production.
- At receipt a seeded draw rejects individual gift stems at the selected percentage. The scarcest surviving variety limits completed gift kits within each lot. Broken sets and surplus are recorded separately. No transfer of fragments between lots is credited. Subscription and other-channel allocations are protected from this additional stress test.

## Assembly and wet holding

- One effective line produces the lower of 4,250 stems divided by the recipe size or 4,250 divided by 21, times efficiency, per hour. This scales a reported two-line project. Each server draws from received kits and consumes actual cycle seconds within each minute. The optional outage starts after one operating hour on line one. In-progress work pauses until restart.
- When dwell is positive, lines share one filling cart. Its berth is occupied from first loading. A full cart seals and its dwell timer starts with the last bouquet. The last partial cart seals when available work ends or at shift close. Sealed contents release together. Each released cart takes four more minutes to return to service. A completed bouquet blocked at handoff stays on the line. The wet count includes subscriptions and excludes empty carts being reset. Pack benches begin the minute after release, consuming the selected seconds divided by 80% utilization.
- Available berths equal whole carts fitting the slot budget. To test fewer bouquets per trolley in a fixed room, change both cart size and slot budget. For example, 45 carts carrying 14 gifts require 630 slots and a cart size of 14. Actual elapsed transport within the building and simultaneous staff paths need site tests.

## Route and order trace

Groups of 15 consecutive gifts are allocated to synthetic neighborhood routes in a repeating 20-group pattern. Manhattan receives eight groups, Brooklyn five, Queens four, the Bronx two and Staten Island one. The seed offsets the sequence. A departure takes up to 15 ready gifts within one borough. Oldest eligible work leaves first. A partial load can depart when all that zone’s expected gifts have packed or the last dispatch wave is due.

The route budget is the maximum number of departures. The fleet is the number of concurrently available courier teams. A team returns after its final drop, a repeat of its initial road leg and ten minutes of reset. Initial legs assume 25, 27, 19, 33 and 51 minutes respectively, plus seeded variation up to ten minutes. Additional stops take four to seven minutes apiece. The road multiplier scales driving and stop minutes. The model does not solve real routes, enforce individual work schedules or reserve curb access.

In the long-day preset, gift 5,260 is assigned to Brooklyn. Lot five enters cooling at 11:31, leaves at 12:23 and reaches the hub at 13:28. Line two starts at 18:44 and finishes at 18:46. Cart 339 releases at 20:46. Bench eight finishes at 20:48. Route 351 departs at 21:00 and stop ten arrives at 22:33. The customer misses the target by 33 minutes.

Failure categories partition orders exactly once. Labels identify the last controlling gate or a diagnostic proxy. In particular, upstream delay can surface as a missed wet release. Blocked wet handoffs take precedence over a stock-timing flag, which uses a 40% starved-minute threshold. Use controlled reruns to isolate cause.


## Day economics

The current annual cost case and bouquet recipe supply the contribution per delivered gift. In the NJ base case, $110 gross less 3% credits, $25.33 for production and the hub, $7.50 for packing and flexible labor, $17 for delivery, $16 acquisition and $3.60 processing leaves $37.27 per delivery before incremental disruption, central overhead, depreciation, financing and taxes.

- Deduct $12 per staffed hour outside 07:00–17:00, scaled by the labor index. Use five workers per line, one per packing bench and two shared roles. Allocate premiums by gift count divided by gifts plus 164. The vendor reference averages 5.5 workers per line across the two lines. Confirm exact coverage and overtime through a staff plan.
- Charge $20 for each late delivery. Unserved orders earn zero revenue and lose acquisition spend. If built but not delivered, charge the full stem cost plus packing where complete.
- Charge newly culled stems at the recipe’s average production cost. Expense 20% of surplus and unmatched or unused stems. The other 80% are assumed recoverable elsewhere.
- Day results omit temporary production space, extra peak equipment and surge pricing on courier teams. The per-drop price stays fixed. No peak profit should be annualized.

## Stress test

Cross five extra inbound delays (0, 20, 40, 60 and 90 minutes), three losses in line efficiency (0, 5 and 10 percentage points) and four road increases (0%, 10%, 20% and 30%). Preserve the seed, mix and staffing. Road time rounds to a whole index point. These 60 cases measure sensitivity. They have no assigned likelihood.

At the default mix, Faster routes starts from Long day with line efficiency raised from 80% to 90% and the travel index lowered from 100 to 80. Its last gift arrives by 21:52. Just two of its 60 combinations keep every promise. Surge crew meets all 60 but assumes four lines, 155 courier teams, six days of crop volume and a direct packing process. Confirm space, product quality and peak labor cost before treating this as a solution.

## Verification

The checks cover eight base configurations, 75 seeded runs and nine edge cases. They reconcile inventory, cart lots, chronological order, courier reuse and deadline counts. A separate comparison includes Faster routes and tests all nine configurations at 60 delay combinations each. These tests establish arithmetic consistency only.
