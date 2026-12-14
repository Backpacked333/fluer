# Reading the Fluer models

The [current brief](../public/Flora-50.pdf) starts with the buyer. The [operating model](../public/Model-Book.pdf) starts with the plant. The two experiments have different demand, recipes, deadlines and overhead. To reconcile them, compare [the original facilities repriced for roses](results/Original-sites.csv) against [the dedicated pilot](results/Scenarios.csv).

## Navigation

| Question | Method | Reference output |
|---|---|---|
| What needs to change to deliver for $50? | [Price checks](../src/pricechecks.md) · [Budget equations](../src/pledge.js) | [Unit inputs](results/Unit-inputs.csv) · [Scenarios](results/Scenarios.csv) |
| Does a rolling 24-hour deadline survive a spike? | [Clock and inventory](../src/clock24.md) | [Five simulated weeks](results/Weekly-results.csv) |
| How do we measure the physical trial? | [Pilot fields and scoring](../src/pilot-model.js) | Launch **Pilot worksheet** in the local app. Example counts are synthetic. |
| Can an order arrive by 22:00? | [Regional mixed-gift day](../src/day-notes.md) | [Settings](results/Settings.csv) · [Service](results/Service.csv) · [540 cases](results/Stress.csv) |
| Grow or purchase each crop? | [Power, crop and financing assumptions](../src/plant-notes.md) | [Sourcing choices](results/Mixes.csv) · [Crops](results/Annual-crops.csv) · [Annual plan](results/Annual-plan.csv) · [Cash](results/Annual-cash.csv) |
| Can an arm keep up? | [Robot review](../src/robot-study.md) · [Price register](../src/robot-pricing.csv) | [Transfer path](engineering/Transfer-trajectory.csv) · [Animated model](models/10-cell.glb) |
| What equipment needs supplier verification? | [Equipment and bids](engineering/Equipment-and-bids.csv) · [Source index](engineering/Source-index.csv) | [Crop basis](engineering/Crop-basis.csv) · [Cart tests](engineering/Cart-density-and-transfer.csv) |

## Units and interpretation

- **Dedicated product.** The price is $50 before tax. Delivery is included unless a separate fee is selected. Rose cost, greens, wrap, labor, drop, acquisition, burden and peak delivery uplift are in cents in the input register. The customer fee is in dollars. Peak is an index, with 100 at parity. Usable yield, peak sales share, credits and goal are percentages.
- **Scenario results.** Values are USD per order, except stem counts, per-stem caps and margin fractions. The column named cap is the maximum rose cost in that period at the requested margin. The column named baseCap converts that maximum to an ordinary-day contract price. The needed and breakEven columns include any delivery charge. Sales volumes, rates, sourcing caps and cost allocations remain assumptions.
- **Timing.** The product export uses hours after Monday midnight. The factory export uses minutes after the start of the modeled local date. Blank timestamps indicate unreached or inapplicable stages. Each file has its own order numbering. An order packed before closing can still miss delivery.
- **Factory.** The annual facility model resizes with demand. The DXF drawings show fixed reference layouts. The 45-cart wet room and dry surge layout are alternatives. Output from the 60-case stress grid is a sensitivity range. None of its cases has a probability assigned.
- **Geometry.** glTF models use meters and Y up. In an animation-capable viewer, play the 12-second Rose transfer clip. The arm solves a geometric trajectory. Forces, collisions, duty cycle, damage and real line throughput still need physical testing. Three rotating panoramas in the app use fixed viewpoints. The individual models support independent orbit and zoom.

## Project history

These documents retain the assumptions of the discussion that produced them. Use the current brief and operating model for the latest estimates. The original brand was Flora Works. The repository and current app use Fluer.

1. [Early prepaid bouquet calculator](history/Flower-Planner.html) and [supplier request](history/Quote-request.pdf).
2. [Pennsylvania facility cost comparison](history/Facility-costs.pdf) and [calculator](history/Facility-Model.html).
3. [Peony model](history/Peony-Economics.html) and [flower portfolio](history/Flower-Portfolio.html).
4. [Original NYC case](history/NYC-economics.pdf) and [calculator](../src/economics.html).
5. [Initial 35-page engineering study](history/Engineering-study.pdf), [four concept sheets](../public/Flora-Plans.pdf) and [meter-based DXF files](../drawings).

Open historical HTML files locally after cloning. GitHub renders their source. Simulator links in the public PDF copies point to the repository instructions. The original upload and working copies were left untouched.
