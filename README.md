# Fluer

**Can a New York customer get a bouquet they would choose over a $200 florist arrangement for $50 delivered, within 24 hours, all year?**

Fluer is an engineering simulator and a plan for testing that promise. Start with the [four-page brief](public/Flora-50.pdf), [watch the 57-second factory tour](public/tour.mp4), or [read the conversation](#the-conversation) that set the product target.

| [18 roses · proposed launch](docs/models/11-signature.glb) | [24 roses · comparison](docs/models/12-signature.glb) |
|:---:|:---:|
| ![Rendered arrangement of 18 crimson roses with eucalyptus, cream paper and a satin bow](public/signature.jpg) | ![Larger rendered arrangement of 24 roses with the same presentation](public/signature24.jpg) |

Both concepts use four eucalyptus sprays. The test ticket includes delivery before sales tax. The $200 comparison needs a real purchase and a blind test. A rendering cannot establish perceived value, freshness or vase life.

## Run locally

Use Node.js 22 or newer and npm. The app runs locally with no keys or hosted service.

```sh
git clone https://github.com/Backpacked333/fluer.git
cd fluer
npm ci
npm start
```

Open [the simulator](http://127.0.0.1:4173/) or [the pilot worksheet](http://127.0.0.1:4173/pilot.html). Stop the local server with Ctrl+C. To use a different port, set the `PORT` environment variable. Run `npm start` again after source changes.

### Try these experiments

1. In **$50 test**, compare **Listed price** with **Cost targets**. Switch from 18 to 24 roses. See whether holiday delivery stays profitable.
2. Open **24-hour test** and choose **Short shipment**. All 5,260 Saturday requests still arrive on time. On Sunday, 114 are late because Saturday drew on the next delivery of flowers.
3. Choose **Factory**, then **Run the robot**. Inspect the grip, scrub the rose transfer and open **Feed rate**. Compare the arm with a staffed line. [Download the animated cell](docs/models/10-cell.glb).
4. In **Order flow**, choose **Long day**, follow gift 5,260, and run the 60-case stress test. This separate regional model promises delivery by 22:00. It uses a different clock from the $50 product.
5. In **Economics**, compare 128 grow-or-buy combinations for each farm location. Change the minimum local share and the yield of lisianthus.
6. In **Pilot worksheet**, compare ordinary and peak weeks. Record aggregate counts and costs, including failed requests and stockouts. Blank entries remain unknown. The example is synthetic. Export JSON before leaving to save a worksheet locally. Keep actual pilot data out of this public repository.

## What the model says

These are scenario outputs. No facility, supplier contract, volumes or operating results have been validated in the field.

| Offer | Customer pays | Operating profit per order, annual blend | Peak profit per order |
|---|---:|---:|---:|
| 18 roses, listed price assumptions | $50 | −$4.29 | −$17.25 |
| 18 roses, separately charged delivery | $65 | $9.81 | −$3.15 |
| 18 roses, cost targets | $50 | $7.15 | $3.73 |
| 24 roses, cost targets | $50 | $1.97 | −$2.14 |

The target case requires $0.80 landed roses, 94% usable yield, a 15% peak price increase, $2 blended acquisition, $8.60 ordinary delivery and fixed costs including depreciation of $5.50 per order. The year weights ordinary and peak orders 90/10. At 320,000 gifts, that implies $2.29M of operating profit before interest and tax, provided annual allocated overhead stays within $1.76M. The 15% margin threshold requires about $0.79 per ordinary inbound rose or a $50.16 ticket. [Check the inputs](docs/results/Unit-inputs.csv) · [Inspect every case](docs/results/Scenarios.csv)

The earlier factory design keeps several sales channels, $17 delivery and $16 customer acquisition. Repricing its gift as 18 roses plus four supporting stems gives delivered costs of **$56.82** for purchased stems, **$61.92** with a New Jersey farm and **$87.37** in the Queens indoor facility. The dedicated pilot tests whether a much narrower product can change those costs. [See the facility comparison](docs/results/Original-sites.csv)

## Engineering and verification

| Command | Result |
|---|---|
| `npm run build` | Compile the static site, the archived technical viewer and the pilot worksheet into `dist/`. |
| `npm test` | Build and run model, worksheet, geometry and in-memory interface tests. |
| `npm run export:data` | Regenerate per-order records and sensitivity tables under `src/schedules/product/` and `src/schedules/factory/`. |
| `npm run export:models` | Generate twelve binary glTF models in `src/assets/` and validate them, including the robot animation. |
| `npm run verify` | Run the entire test and export sequence. |

[Research and code guide](docs/README.md) · [18-page operating model](public/Model-Book.pdf) · [Floor plans](public/Flora-Plans.pdf) · [Editable DXFs](drawings) · [Equipment register](docs/engineering/Equipment-and-bids.csv) · [Robot pricing](src/robot-pricing.csv) · [Historical studies](docs/history)

The original project used **Flora Works**. Fluer is the name of this repository and app. The studies retain their original names to keep the calculations traceable.

---

## The conversation

The discussion below runs from the first flower question through the GitHub handoff. **Roy** preserves the project messages, including the repeated request. **Assistant** records the replies I could recover. I marked partial quotes as **excerpts** and missing passages as **summaries**. Some early replies were only partly recoverable, so this is not a verbatim export. Links to private workspaces have been replaced with repository paths. Figures in older turns are snapshots of what was being tested at the time.

[The idea](#1-the-idea) · [Integration](#2-owning-the-whole-factory) · [Peonies](#3-the-peony-question) · [Freshness](#4-local-freshness) · [Crop mix](#5-beyond-peonies) · [NYC](#6-new-york-economics) · [The simulator](#7-building-the-factory-simulator) · [The redesign](#8-all-three-equally) · [The $50 target](#9-the-50-promise) · [GitHub](#10-github-handoff)

### 1. The idea

**Roy**

> Remember my flower idea?

**Assistant**

> Yes. Your idea was to build a **vertically integrated, fully automated flower company** using AI, robotics and controlled-environment agriculture.
>
> - **Growing:** Automated greenhouses and vertically stacked cultivation for year-round production.
> - **Harvesting:** Computer vision and robotics to reduce cost per stem and production time.
> - **Bouquet assembly:** Robotics to eliminate manual flower arrangement.
> - **Demand forecasting:** AI to synchronize production with anticipated orders and minimize waste.
> - **Distribution:** A premium consumer-facing brand that captures more of the supply chain's margins.
>
> The big vision was to turn flowers into a highly efficient manufacturing business, producing luxury-quality bouquets at dramatically lower costs.
>
> Your specific emphasis was on **automating everything from cultivation through the finished bouquet.**

**Roy**

> Work on this idea intensely

**Assistant · excerpt**

> **There's an Israeli company already implementing part of your vision.**
>
> Lady Diane Flowers purchased a Dutch Havatec robotic bouquet machine. Israel's Ministry of Agriculture published an economic analysis of the installation.

**Assistant · summary of the initial study**

The first experiment was a prepaid Friday bouquet. The study asked whether enough orders would cover a whole batch, how many minutes went into each finished gift, and whether an existing operator could handle assembly. It tested a $39 price, a 29-order break-even point and the tradeoff between volume and pricing. It recommended learning from an operating machine before buying one.

[Early bouquet calculator](docs/history/Flower-Planner.html) · [Supplier quote request](docs/history/Quote-request.pdf)

### 2. Owning the whole factory

**Roy**

> Ok but let’s focus on the fully vertically integrated vision. How much would it cost to build the entire automated facility and what would our cost per stem and finished bouquet be at scale?
>
> https://x.com/Ronald_vanLoon/status/2131468829779800289?s=20

**Assistant · excerpts**

> I’ll check the post and build a full-facility estimate, including cultivation, robotics, cold storage, packaging, land and working capital. I’ll separate cash production cost from the cost of paying for the facility itself.

> Roy, I would pursue the fully vertically integrated vision, but I would build an **automated flower manufacturing campus that uses natural sunlight wherever possible.** Growing the flowers, harvesting them, grading them, assembling the bouquets and packaging them would all happen at the same facility.
>
> I modeled two versions of this business from the ground up.

**Assistant · summary of the Pennsylvania model**

The first campus study assumed one million 12-stem bouquets per year. These figures predate the NYC design and the premium 18-rose product.

| Early facility estimate | Sunlit greenhouse | Indoor, three tiers |
|---|---:|---:|
| Installed investment | $92.03M | $146.20M |
| Funding through startup | $111.02M | $174.33M |
| Annual electricity | 25 GWh | 101 GWh |
| Cash cost per usable stem | $0.74 | $1.48 |
| Full cost per usable stem | $1.82 | $3.25 |
| Cash cost per finished bouquet | $11.31 | $20.19 |
| Full cost per finished bouquet | $27.30 | $44.47 |

[Read the original cost study](docs/history/Facility-costs.pdf) · [Open its calculator locally](docs/history/Facility-Model.html)

### 3. The peony question

**Roy**

> The idea is that Well, the idea is that basically we would have like a massive advantage because, you know, assume that we buy a building in New York or eventually every major city, right? And you have these vertical, you have basically the full factory with the vertical stacked farming and special lighting and controlled temperatures and special soil and everything. You can basically cultivate any flower that you want on demand. And so even for something like, take for example peonies right now. They're not in season. But through us, they would always be in season because we can make them on demand perfectly. And we can grow them in the perfect conditions with the perfect breeding, with the perfect genetics to making sure that they're always perfect, they're always available through us. And then of course also because we have access to every variety and it's on demand, that opens up also the business avenue of, you know, hotels and weddings, for example, if they need a specific flower and a massive amount right before, you know, you don't need to deal with shipment. You don't need to, like not like over, for example, I read somewhere that I think you need to ship peonies right now from Peru or something like that, and that takes it from being $3 a stem to $10 a stem. And we wouldn't have to deal with that. And then of course, like we could even move into a place where it's like fully automated customizable bouquet creation. So I think there's a lot more here that maybe, I don't know if you considered. Maybe I'm off, maybe I'm off. I'm not sure. But

**Assistant · excerpt**

> Roy, I think I underestimated the most interesting part of your idea. My previous analysis focused primarily on whether vertical integration could make an ordinary bouquet cheaper. You're proposing something considerably more ambitious. **What if we could eliminate seasonality, geographical constraints and supply uncertainty from the flower industry?**
>
> That changes the economics substantially. And after researching the actual science behind forcing flowers to bloom outside their natural seasons, I think there is something here worth pursuing seriously.

**Assistant · summary**

The proposal widened to flowering schedules, contracts for special events, cultivar selection and reservations by grade and date. Peonies require mature stock and scheduled flowering windows. A next-day promise depends on having flowers ready before the order comes in. The example of a $3 stem becoming $10 was a hypothesis to test with landed quotes.

[Peony economics and references](docs/history/Peony-Economics.html)

### 4. Local freshness

**Roy**

> Yes, but because we grow them locally also, growing economics or logistics also become radically better because, for example, even if we grow them right and we pre, like for example if they need to come from somewhere, then I don't know if they're flash frozen or I don't know if they're picked just way before they bloom. But like they, you know, that's maybe a day, two days, three days of like very harsh conditions that, you know, either damage the flowers or are suboptimal or add a lot of costs for us if we are growing it, you know, within vicinity. So we just use last mile delivery and it basically, you know, can go from being optimally grown and picked to shipped and it's way fresher. Maybe it'll be longer, like we don't need to ship them. It's all just last mile delivery, which even theoretically could be covered by the customer

**Assistant · excerpt**

> Yes, and I think this is one of the most compelling arguments for the business. **Proximity to the customer becomes a product advantage, a logistics advantage and potentially a biological advantage.** I investigated what actually happens to flowers between harvesting and arriving in the United States.

**Assistant · summary**

The discussion compared refrigerated imports, multiple handling stages and a proposed two-to-twelve-hour local harvest-to-customer interval. In a hypothetical 1,000-stem batch, a $5 inbound stem costs $6.25 per usable stem at 20% loss and $5.26 at 5% loss. A matched trial should measure discard rate, opening stage, harvest time, vase life and final delivered cost, with and without customer-paid delivery.

### 5. Beyond peonies

**Roy**

> Don't just take peonies, think of all the flowers: roses, hydrangeas, tulips, hibiscuses. I don't know, anything

**Assistant · excerpt**

> I think we should approach this as an opportunity to **reengineer the entire cut-flower industry around controlled cultivation, proximity to customers and automated manufacturing.**
>
> Different flowers benefit from different aspects of the technology. Some offer extraordinary production density, others suffer disproportionately from transportation, and others could command enormous premiums through year-round availability.
>
> I've researched 20 different flower categories.

**Assistant · summary**

Specialty tulips, fragrant garden roses and lisianthus led the first screen. The portfolio also considered ranunculus, hydrangeas, dahlias, peonies, anemones, hyacinths, sweet peas, gerberas, lilies, orchids and tropical hibiscus. Very short-lived flowers call for a different promise, such as a timed installation. Seven crop groups carry through to the annual investment model.

[Flower portfolio](docs/history/Flower-Portfolio.html) · [Production assumptions](src/plant-notes.md)


### 6. New York economics

**Roy**

> Ok now taking all of this into account redo the economics of the entire business at scale. How much would it cost to build, what would our margins be and how much could we realistically make in NYC alone?

**Assistant · excerpt**

> Roy, I rebuilt the economics of the entire company, including cultivation, robotics, real estate, automated bouquet creation, customer acquisition, subscriptions, commercial contracts, delivery, financing and taxes.
>
> **I think you could build a $40–70 million annual revenue business in NYC alone if you become one of the city's leading flower companies.** The difficult question is how much of that revenue translates into profit when you own the entire production infrastructure.
>
> My conclusion is that full vertical integration can work, but the location and design of the growing facility fundamentally change the economics.
>
> **1. The entire business at scale**
>
> Assume we reach **$45.84 million in annual NYC revenue**, selling 8.26 million stems across all channels.

**Assistant · summary of the first NYC study**

Each column assumes the same orders, channels and prices. The sales range above was a hypothesis. The table shows the capital at risk if those orders arrive on the modeled schedule.

| Earlier NYC study | Buy stems | NJ core crops | NJ full | Queens full |
|---|---:|---:|---:|---:|
| Grown internally | 0% | 76.1% | 100% | 100% |
| Facility and equipment | $9.16M | $37.16M | $52.03M | $154.85M |
| Funding through ramp-up | $17.05M | $59.78M | $80.54M | $228.72M |
| Year 4 net income | $6.56M | $4.37M | $3.14M | −$8.75M |
| Year 4 net margin | 14.3% | 9.5% | 6.9% | −19.1% |

The later engineering work changed the cost of growing the flowers. Section 8 records the revised results. The delivery-inclusive $50 product enters the discussion in section 9.

[Original NYC economics](docs/history/NYC-economics.pdf) · [Original calculator](src/economics.html) · [Revised annual results](docs/results/Annual-cash.csv)

### 7. Building the factory simulator

**Roy**

> Let’s work on the manufacturing and cultivation and growing and automation and bouqet deep research EVERYTHING EVERY ASPECT. And do deep thinking and analysis after you’ve done that research the equipment very deeply and then we create a full blown ultra high fidelity and realistic and detail 3d interactive demo/simulation/blueprint

**Assistant · excerpt**

> I’ll research the growing systems, machinery and bouquet line first, then build the 3D simulation around the equipment, space and timing the operation would actually need. I’ll use the NYC business model as the starting point and flag where the engineering changes the economics.

**Roy · repeated request**

> Let’s work on the manufacturing and cultivation and growing and automation and bouqet deep research EVERYTHING EVERY ASPECT. And do deep thinking and analysis after you’ve done that research the equipment very deeply and then we create a full blown ultra high fidelity and realistic and detail 3d interactive demo/simulation/blueprint

**Assistant · excerpt**

> Roy, I built **Flora Works**, the first interactive engineering model of your vertically integrated flower company.
>
> [Launch the 3D factory simulator →](#run-locally)
>
> I recommend opening it on your Mac so you can properly explore the machinery.
>
> **What you can explore**
>
> | Facility | Interactive features |
> |---|---|
> | Growing campus | Greenhouses, cultivation zones, utilities and logistics |
> | Vertical farm | Three-tier cultivation, adjustable lighting and power consumption |
> | Rose greenhouse | Irrigation, growing beds, harvesting platforms and experimental robotics |
> | Tulip production | Bulb planting, cold rooting, automated movement and forcing |
> | Cold chain | Grading, refrigeration, washing and quality control |
> | NYC factory | Assembly lines, autonomous carriers, packing and dispatch |
> | Bouquet machinery | Animated feeding, cutting, spiral assembly, binding and finishing |
> | Bouquet designer | Customize the flower composition and inspect the resulting 3D bouquet |
>
> You can rotate, zoom, inspect individual stations, change production parameters, schedule cultivation and simulate an operating shift.

**Assistant · summary of the handoff**

The first version included nine models, four editable drawings and 40 equipment and procurement entries. Its 35-page study traces each decision from cultivation through commissioning. The export now includes the robot cell and both signature bouquets.

[Engineering study](docs/history/Engineering-study.pdf) · [Dimensioned plans](public/Flora-Plans.pdf) · [Editable drawings](drawings) · [Equipment and bids](docs/engineering/Equipment-and-bids.csv) · [Underlying sources](docs/engineering/Source-index.csv)

### 8. All three equally

**Roy**

> I need alot better!

**Assistant**

> I’ll revisit this from the perspective of someone walking through the factory and deciding whether to fund it. I’ll focus on making the machinery easier to inspect, connecting the production stages, and showing what each change costs.

**Assistant · question**

> Which part should feel dramatically better first? I’ll keep improving the whole demo while you decide.
>
> - Immersive, realistic 3D factory and machinery
> - A working simulation from growing to delivery
> - Deeper engineering, equipment and costs
> - All three equally

**Roy**

> All three equally

**Assistant · progress updates**

> I’ll give all three areas equal weight. I’m building eye-level factory views, a simulation that follows an individual order through delivery, and a cost model that recalculates when you change the crop mix, lighting or equipment assumptions.

> The delivery model caught something the first version missed. On the two-line holiday schedule, all 5,260 gifts get packed, but 122 arrive after the 10 p.m. cutoff. The new view lets you follow one affected order through its truck, assembly line, hydration cart, packing bench and courier route.

> The revised energy model changes the business case. At the same $45.84 million sales target, the New Jersey option now earns an estimated $2.47 million annually, while the all-Queens version loses about $10.03 million. I’ve added crop-level controls so you can see which flowers and operating assumptions drive the difference.

> The robot test exposed a bottleneck. At 12 seconds per stem, one arm could feed about 44 bouquets an hour at the busiest station. The staffed line’s benchmark is about 202. I’ve added a costed gripper and camera test to see what’s worth buying first.

> I ran 60 combinations of truck delays, slower roads and lower line efficiency against each schedule. The faster two-line plan hits every deadline in just 2 of 60 cases. The four-line plan clears all 60, but it needs more floor space and assumes direct packing. I’m making those tradeoffs visible in the demo.

> The new sourcing comparison found a middle ground. If you want to grow at least half the stems yourself, New Jersey tulips and lisianthus rank first among the 128 mixes I tested. They cover 50.6% of volume and need about $40.25 million through ramp-up. I’m checking how that ranking changes if lisianthus yields fall short.

> Tulips and lisianthus still lead at 210 marketable lisianthus stems per square meter per year. Below roughly 188, roses and tulips move ahead. I’m adding that threshold to the engineering notes and rendering a short walkthrough so you can see the robot cycle and the full production sequence on your phone.

> The 57-second walkthrough is rendered, and all ten 3D files passed validation. I also included the robot’s full 12-second motion in its downloadable model. Automatic approval review timed out when I tried to open the updated browser preview, so I’m checking the calculations, animation and packaged files separately. The live controls still need a browser check.

**Assistant · summary of the redesign**

The redesign joined walk-through views, individual order traces, farm utility estimates, a 12-second robot cycle and a four-year cash model. A delivered order became the unit of success. The clock in this version stopped at 10 p.m. The next request introduced a rolling deadline for each customer.

[Tour](public/tour.mp4) · [Robot study](src/robot-study.md) · [Supply combinations](docs/results/Mixes.csv) · [Service levels](docs/results/Service.csv) · [Stress tests](docs/results/Stress.csv) · [Model book](public/Model-Book.pdf)

### 9. The $50 promise

**Roy**

> The goal is to provide a 200$ bouqet at 50$, with immense consistency and quality year-round, on demand. 1 day turnaround. That is what will give us a real business moat.

**Assistant · progress updates**

> I’ll make that the pass/fail test. I’ll benchmark what $200 buys in NYC, then model $50 both delivered and with delivery charged separately. I’ll also test whether the design can meet a rolling 24-hour promise through a holiday spike.

> I found a useful price anchor. At a listed $1.14 per 60 cm rose and 90% usable yield, 18 roses cost $22.80 before greenery, wrapping or delivery. I’m testing that bouquet alongside a 24-rose version, with separate checks for appearance, vase life and holiday availability.

> The rolling clock caught a problem a holiday-only test would miss. With 80% of the extra stock secured, all 5,260 Saturday orders arrive on time, but 114 Sunday customers miss their deadline. I’ve made Sunday visible beside Saturday in the new $50 test.

> The updated site is live. Under the new cost targets, the 18-rose version earns an estimated $7.15 per order across the year. The 24-rose version earns $1.97 and loses money at peak. I’m including both 3D designs and the order-level results so you can check the tradeoff.

**Assistant · excerpt**

> **That changes the entire investment thesis.** The company should be engineered around delivering a $200-quality bouquet for $50, within 24 hours, 365 days a year.

**Assistant · summary and reconstructed comparison**

The launch candidate uses 18 long-stem roses with four eucalyptus sprays, gift wrapping and a ribbon. Compare it blind against a purchased luxury bouquet and a lower-priced alternative. [Flowers by Philip](https://flowersbyphilip.com/new-york-flowers-by-philip/luxury-roses.html) was the NYC reference. Listings have varied by stem count, so record the actual checkout price, grade and size of the sample. [Floropolis](https://www.floropolis.com/shop/freedom-red-60-cm) supplied a listed input price. The cost target still needs a binding supplier quote for the required grade in both ordinary and holiday weeks.

| Average per 18-rose order | Listed price case | Cost targets |
|---|---:|---:|
| Customer pays, delivery included | $50.00 | $50.00 |
| Net after 3% credits | $48.50 | $48.50 |
| Roses including losses and peak premium | $23.94 | $15.55 |
| Greenery and packaging | $5.00 | $4.75 |
| Direct labor | $3.25 | $3.00 |
| Last mile | $9.30 | $8.75 |
| Payment processing and acquisition | $5.80 | $3.80 |
| Fixed cost and depreciation | $5.50 | $5.50 |
| **Operating profit** | **−$4.29** | **$7.15** |
| **Operating margin on net receipts** | **−8.8%** | **14.7%** |

The 24-rose design earns only $1.97 on the annual blend at the lower input costs. It loses $2.14 per peak order. The 18-rose design preserves $3.73 at peak if the targets hold. That is why the smaller version goes into the first physical trial.

The 24-hour promise also depends on holiday reservations. With the full surge covered, both lines together serve 10,522 requests in the sample week within 17 hours. Securing only 80% of the extra flowers leaves 114 late deliveries. Measuring all requests, including stockouts, keeps a sellout from looking like perfect service.

[Four-page decision brief](public/Flora-50.pdf) · [Benchmark offers and test protocol](src/pricechecks.md) · [Rolling clock](src/clock24.md) · [Five simulated weeks](docs/results/Weekly-results.csv) · [Unit economics](docs/results/Scenarios.csv)

### 10. GitHub handoff

**Roy**

> [@GitHub] build out this project in fluer and make a read.me that shows our whole conversation back and forth

**Assistant · progress updates**

> I’ll find the Fluer repository, check what’s already there, and bring over the factory simulator and $50 bouquet model. I’ll also build a README that distinguishes the conversation I can quote from any gaps in the history.

> I found `Backpacked333/fluer`. It’s an empty public repository. I’ll put the runnable project on `main` and keep the README to our flower-project discussion. I recovered the original questions, but some early replies are available only as summaries, so I’ll label those clearly.

> I checked the simulator against your PDF. The 18-rose case reproduces the $4.29 average loss at the listed price and the $7.15 operating profit at target costs. I also found two exports that used the same filename, so I’m separating the $50 pilot records from the mixed-product factory records.

> The repository now has a pilot worksheet for comparing ordinary and holiday weeks. It tracks blind preference, vase life, stockouts, late deliveries and actual spending. The in-memory tests passed for the worksheet, pricing controls, order trace and facility comparisons. I’m running the full data and 3D exports next.

> A clean install passed the full test run. All 12 downloadable 3D models validated with zero errors or warnings. I’m finishing the README and linking the earlier cost estimates to their original studies so you can see what changed.

> The README now follows the discussion from the first flower idea through the $50 delivery goal. I kept your repeated simulator request and the “All three equally” exchange, and marked where I could only recover part of a reply. I’m checking the links and comparing the GitHub files with the tested copy.

---

**Next decision** — Run the blind comparison and fill in the [pilot worksheet](http://127.0.0.1:4173/pilot.html) after [starting Fluer](#run-locally). The investment case depends on whether customers choose the arrangement, whether it survives day seven and whether real deliveries stay inside both the 24-hour clock and the cost budget. Track peak weeks separately.
