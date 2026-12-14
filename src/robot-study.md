# Can a robot feed a premium bouquet line?

**Engineering and procurement review • 13 December 2026 • NYC pilot • USD**

**Keep human loaders in the operating plan.** Fund a small trial that takes one pre-separated rose from a fixture, moves it to a known empty cradle and verifies the result. The best commercial opportunity is to preserve stem separation from the grading machine all the way to the bouquet line. Paying to sort roses, packing them together, then teaching a robot to untangle them wastes both time and money.

A single arm in the demonstration can supply about **44 bouquets per hour** at the busiest station under the assumptions below. One staffed production line is modeled at **202 per running hour**. To close that gap, shorten the motion, feed fixed pockets in parallel and measure the labor spent filling them. If the upstream work still needs a person per station, the automation has moved the labor upstream.

## 1 • What the market can already supply

Evidence grades distinguish scope. **A** means a supplier has described a production example with staffing or output. **B** means a catalog product for this step or an adjacent task. **C** means a pilot or demonstrated concept. **D** means a design or patent disclosure. A supplier statement does not verify performance in Queens.

| Supplier or design | Grade | What the evidence supports | Decision for the pilot |
|---|---|---|---|
| [Havatec Twister project](https://www.havatec.com/en/news/the-havatec-hand-tied-bouquet-machine) | A | Two three-table lines, 11 people and 8,500 stems/h in 21-stem bouquets. Six people placed flowers, two sleeved, one prepared, one replenished and one covered quality and buckets. | Benchmark staffed production first. Ask for a repeat test of this exact 16-stem recipe. |
| [Havatec Twister](https://www.havatec.com/en/machines/twister-bouquet-line) | B | Accepts one to three stems per feed position. It mechanically assembles the spiral from prepared inputs. | Obtain pocket drawings, encoder timing and permission to integrate a feeder. |
| [Havatec Wave](https://www.havatec.com/en/machines/havatec-wave) | B | The vendor cites up to 4,200 stems/h and loading around 2,500 per employee per hour on the specified crops. | Request the handoff before bunching. Test whether each individual stem can leave on a traceable carrier. |
| [Bercomex Flora BouquetMaster](https://bercomex.com/en/solutions/complete-production-line/flora-bouquetmaster/) | B | Display-guided human placement for a flat bouquet. | Compare labor and selling price separately if a flat presentation is acceptable. |
| [DERO FlowerCollector](https://www.dero-groep.nl/en/products/flowercollector/) | B | The manufacturer advertises up to 5,000 whole bunches/h into buckets. | This can address heavy downstream handling. Its output is measured in bunches already formed. |
| [Actemium project](https://www.actemium.com/news/actemium-leverages-robotics-to-streamline-flower-delivery/) | B | Mobile robots deliver carts to staff. | Compare walking time saved per shift with the stem-handling project. |
| [FloraBot workflow](https://florabot.us/how-it-works) and [pilot offer](https://florabot.us/) | C | A closer rival for customization. A camera-guided system selects stems from organized stock, measures protrusion and adjusts placement. | Ask for complete order logs, blocked picks, manual preparation time, quality after delivery and a reference site. No bankable sustained rate found. |
| [DERO/Jamafa disclosure](https://patents.google.com/patent/NL2035977B1/en) and [Intergreen disclosure](https://data.epo.org/publication-server/rest/v1.0/publication-dates/20210310/patents/EP3788867NWA1/document.pdf#page=2) | D | Alternative handling sequences, including individual stem handling, bunch handling and inverted presentation. | Use as engineering leads. A patent supplies no operating or pricing evidence. |
| Proposed NYC cell | D | Kinematic animation of one prepared rose transferred between indexed carriers. | Test on a dry bench before ordering a production station. |

The critical purchasing distinction is **who separates the stems**. Require each bidder to quote three boundaries separately. The first starts with one stem already located in each nest. The second starts with loose parallel stems on a belt. The third starts with a wet commercial bunch in a bucket. Record hand time for unpacking, de-leafing, de-thorning, separation and replenishment inside the same time study as robotic picks.

## 2 • Throughput and timing

The [staffed project](https://www.havatec.com/en/news/the-havatec-hand-tied-bouquet-machine) implies 8,500 ÷ 21 ÷ 2 = **202.38 bouquets per running hour** assuming equal line loading. The planning model holds that mechanical pace for a shorter recipe until the supplier times it. A line at 80% utilization therefore produces 161.90 per scheduled hour. Dividing 4,250 by 16 would imply 265.63 per hour, an upside case that requires experimental proof.

The trial recipe assigns four roses and a filler to table 1, five tulips and a filler to table 2, then four lisianthus and a filler to table 3. Nine proposed placements use one or two stems each. One bouquet every 17.79 seconds gives a **1.98-second mean interval between placement positions** across the line. Obtain the actual timing diagram because individual releases can be closer together.

The following planning scenario assumes that during a running line hour each arm is independently ready 90% of the time and 98% of cycles deliver a correct stem. At 12 seconds per attempt, 300 attempts × 0.90 × 0.98 = **264.6 good stems per hour**. Treat these as separate losses only if the plant's existing line utilization excludes them. Include recovery movements in the measured cycle or in the loss factor once.

| Feed duty | Stems per bouquet | Good stems/h required | Seconds per good stem | Maximum one-arm cycle at assumed losses | Arms at 12 s |
|---|---:|---:|---:|---:|---:|
| Rose component alone | 4 | 810 | 4.45 | 3.92 s | 4 |
| Table 1 | 5 | 1,012 | 3.56 | 3.14 s | 4 |
| Table 2 | 6 | 1,214 | 2.96 | 2.61 s | 5 |
| Table 3 | 5 | 1,012 | 3.56 | 3.14 s | 4 |
| Complete line | 16 | 3,238 | 1.11 | 0.98 s pooled | 13 |

The rose component is part of table 1. The table totals assume parallel arms can share work without interference. **Thirteen is a capacity calculation.** It makes no claim that thirteen arms fit the line, can reach each pocket or can maintain rate during a failure. A single arm making all sixteen transfers takes at least 192 seconds and yields 16.54 bouquet equivalents per hour after the assumed losses, before arranging, binding or packing.

Three 12-second arms, one per table, top out at 264.6 ÷ 6 = **44.1 bouquet equivalents per hour**. Even a 2.5-second arm supplies just 1,270 stems/h, about 4.6% spare capacity at table 2. Recovering a 21-stem deficit at that margin takes almost 23 minutes. For 20% headroom, require at least **1,458 good stems/h** at that table, equivalent to a maximum 2.18-second cycle under these loss assumptions. That is a target for a redesigned feeder.

A 60-second outage consumes 21 usable stems at the busiest table. Allocate at least four filler and 17 tulip slots for that minute if inventory is separated by variety and rounded up independently, then add margin for rejects and loading bursts. A buffer cannot repair a sustained rate deficit. Verify the worst recipe sequence, slot availability and refill time in a fault trial.

## 3 • What the animation actually tests

The demonstration moves a nominal 7 mm diameter rose stem, about 538 mm of modeled stalk, horizontally between supports spaced 250 mm apart on each carrier. The center of the contact patch is 986 mm above floor level. Two opposed fingers have contacts 29 mm on either side of the grip center along the stalk. The two handoff centers are 1.36 m apart. The model holds the wrist upright during the pick. A production six-axis robot can have quite different link lengths and joint limits.

| Clock in the 12 s cycle | Visible action | Signal required from real hardware |
|---|---|---|
| 0–1.22 s | Feed carrier indexes while the arm approaches above it | Positive carrier ID, locked nest, motion stopped |
| 1.50–2.70 s | Tool descends to a clear pinch zone | Pose, diameter, raw stem count and receiver reservation valid |
| 2.70–3.10 s | Pads close | Force and actual stroke inside the cultivar envelope |
| 3.10–4.20 s | Stem lifts 304 mm | One stem leaves the nest, head and leaves clear the frame |
| 4.20–6.30 s | Loaded transfer with a shallow upward bow and about 10° of yaw | Continuous grip confirmation and clearance for the full bloom |
| 6.30–7.30 s | Tool lowers into the receiving cradle | Destination still empty, receiving carrier stationary |
| 7.30–7.70 s | Tool opens | Stem seated, grip clear, count and identity reconciled |
| 7.70–12.00 s | Tool lifts and returns. Outfeed indexes at 8.93–10.81 s | Wrist clear before indexing, no flower left in tool, next recipe enabled |

Sampling the modeled tool path at 1 ms gives about **1.385 m of loaded travel in 2.1 s**, 1.21 m/s peak linear speed and 1.83 m/s² peak acceleration on that transfer. Maximum modeled shoulder-to-wrist distance over the cycle is 1.184 m. The demo assigns the rose to its prescribed path. It does not simulate stem flex, pad deformation, slip, petal impacts, machine vision or the physical return of carriers.

Before purchase, replay all poses with the OEM robot model, exact tool transform, cables, fixture CAD and the worst acceptable flower envelope. Check each joint's velocity, acceleration, torque, near-singular poses, braking distance and minimum clearance, including the unloaded return. A reach radius alone cannot validate the work envelope.

## 4 • Gripping and perception

**The lowest-cost grip candidate cannot reproduce the illustrated opening.** The animation opens to 59 mm and closes to 7 mm, a 52 mm change. The [DH-Robotics PGE-5-26](https://en.dh-robotics.com/product/pge) has 26 mm total stroke, 0.8–5 N per jaw, a 100 g recommended workpiece and IP40 protection. The datasheet gives about 0.3 seconds for an opening or closing move. The demonstration allows 0.4 seconds each, leaving little time for confirmation. The [listed $850 tool](https://www.robotshop.com/products/dh-robotics-pge-5-26-slim-type-electric-parallel-gripper) is suitable for a **dry bench trial with closer centering guides**. Require a separate quote for a splash-protected production tool, or a larger stroke with proven low force if retaining the animated geometry.

A wider tool still faces a speed constraint. [Vention lists the OnRobot RG2 at $5,778](https://vention.com/parts/onrobot-rg2-2-finger-underactuated-gripper-1239), before the appropriate robot interface. The [OEM datasheet](https://onrobot.com/storage/datasheets/rg2.pdf#page=2) specifies 110 mm travel, adjustable force of 3–40 N, typical force deviation of ±25% and IP54. A 52 mm move in 0.40 seconds requires an average 130 mm/s. Even the listed peak of 127 mm/s falls short. The headline 0.06–0.21 second gripping time is for only 8 mm travel, and speed depends on force. Require a timed low-force demonstration with actual fingertips. Shortening the opening is the first design change to test.

Provide a replaceable compliant pad pair, a shallow supporting fork and a removable, cleanable insert. Keep the jaws off leaf nodes and thorns. Measure actual force at the pad with the full finger extension. Specify separate limits for force, travel, dwell and allowable slip. Check the pad after repeated exposure to plant residues and the proposed cleaning method.

For two opposed jaws, a screening estimate of minimum normal force per jaw is S × mass × (gravity + acceleration) ÷ (2 × friction coefficient). Assume a 40 g specimen, a safety multiplier of two and conservative acceleration of 1.83 m/s². An assumed friction coefficient of 0.25 implies **1.86 N per jaw**. At 0.08 it rises to **5.82 N**, beyond this tool's rating. A 120 mm horizontal offset to the center of mass also produces about 0.047 N·m of gravity torque. This calculation ignores local crushing and finger compliance. The values are trial inputs. No safe gripping force for a living stem is established here.

Use a straight, dry, de-thorned rose to establish a baseline. Repeat with wet, bowed, short and long samples. Test hollow tulips for collapse, branched lisianthus for doubles and snagging, and fillers for false counts. Large hydrangeas require separate head support and clearance tests. Send unqualified forms to a staffed bench.

**Separate whole-flower inspection from precise contact measurement.** The [Luxonis OAK-D SR](https://docs.luxonis.com/hardware/products/oak-d-sr) provides two global-shutter 1280 × 800 sensors and an approximately 80° horizontal field of view. At a representative 0.76 m viewing distance, a plane normal to the lens spans roughly 1.28 m. A 7 mm stalk occupies about seven pixels before oblique viewing, blur or occlusion. Stereo depth can be unreliable on narrow, smooth, reflective surfaces.

For the trial, relocate one [short-range camera](https://shop.luxonis.com/products/oak-d-sr) to a protected side view 200 mm from the pinch plane. At that distance, about 336 mm spans 1,280 pixels and the nominal stem covers 27 pixels. Use a [100 × 100 mm backlight](https://www.edmundoptics.com/p/white-100-x-100mm-white-mbl-backlight/56759/) behind the contact zone for a silhouette. Retain a wider view for the head, tail, orientation and doubles. Quote additional verification optics if both nests need independent close inspection. Test against a physical gauge at the edges and center of each nest. Optical sampling does not establish measurement accuracy.

## 5 • Purchasing and budget

The companion [robot-pricing.csv](robot-pricing.csv) distinguishes supplier listings, dated schedules, planning allowances and commercial systems requiring quotations. Blank prices mean no supported price found. Treat listings as reference points. Obtain dated, delivered and installed offers before authorization.

| Budget for one dry pilot with prepared stems | Low | High | Basis |
|---|---:|---:|---|
| [UR12e controller, pendant and arm](https://vention.com/parts/universal-robots-ur12e-polyscope-5-3443) | $44,636 | $44,636 | Public listing, candidate only |
| Bench gripper, two cameras and local light | $2,843 | $2,843 | $850 + 2 × $329 + $1,335 |
| [Prototype compute](https://marketplace.nvidia.com/en-us/enterprise/robotics-edge/jetson-orin-nano-super-developer-kit/) and [ordinary PLC with basic I/O](https://www.automationdirect.com/productivity/p1000/hardware) | $800 | $800 | $399 developer kit listed out of stock and $401 PLC components |
| **Catalog subtotal** | **$48,279** | **$48,279** | Pricing references only |
| Contact tooling and force fixture | $2,500 | $7,000 | Assumed |
| Two indexed conveyors, removable nests and drives | $6,000 | $18,000 | Assumed |
| Base, guards, interlocks and safety controls | $9,000 | $22,000 | Assumed |
| Panel, interface, power, field wiring, sensors and lighting | $5,500 | $14,000 | Assumed |
| Engineering and programming | $27,000 | $95,000 | 180 h × $150 to 500 h × $190 |
| Testing and startup | $6,720 | $23,760 | 48 h × $140 to 132 h × $180 |
| **Before reserve** | **$104,999** | **$228,039** | |
| Reserve | $15,750 | $57,010 | 15–25% |
| **Pilot planning total** | **$120,749** | **$285,049** | Rounded |

Exclude tax, freight, building work, third-party approvals, continuous flower trials, commercial commissioning on the Twister and automatic separation from bulk bunches. A different arm, production computer, wash protection, larger tool, or extra camera could move the price outside the allowance. The pilot budget does not fund a production-ready system.

### Alternatives worth quoting

- The [UR12e manufacturer](https://www.universal-robots.com/products/e-series/) gives a 1,300 mm reach, 12.5 kg payload and ±0.05 mm repeatability. Reach is the reason to evaluate this size. Repeatability has little value if the stalk shifts inside a nest. Confirm the actual revision and tool center with the integrator.
- The [UFACTORY 850 listing](https://www.robotshop.com/products/ufactory-850-robotic-arm-6-dof) was $10,258.86. The [manufacturer](https://docs.850.ufactory.cc/8.technical_specifications.html) specifies 850 mm reach and 1 m/s maximum speed. This would require a shorter layout and a new motion study.
- An [Epson 2023 price schedule](https://mediaserver.goepson.com/ImConvServlet/imconv/b3d7c3c889230c3e13e387887d7b3c10f322ffd2/original?assetDescr=APPROVED_MHEC+MC13-F05+Price+List+11-22-23.pdf#page=10) listed the VT6L six-axis robot at $13,900 and T6-602S SCARA at $9,495. These are historical benchmarks for shorter transfers. Request current terms.
- [igus delta robots](https://www.igus.com/automation/robotics-delta-robot) start around $5,484. Smaller models advertise high pick rates over short distances. Bring two nests close together, leave bloom clearance outside the mechanism and test a short vertical lift. The family's entry price and fastest rate may apply to different configurations.
- For a frame and guarding comparison, [Vention's legacy overhead design](https://vention.com/designs/ur10e-enclosed-overhead-robot-cell-with-sliding-doors-330878) lists $72,811.60 in parts including an older arm. The [Dorner 3200 reference](https://vention.com/parts/dorner-3200-belt-conveyor-305mm-x-1125mm-1804) lists $2,726.41 per 305 × 1,125 mm conveyor before drives. Each demonstration belt bed is roughly 659 × 1,540 mm. These comparators are excluded from the budget totals.

## 6 • Control, fault recovery and acceptance

Assign each nest a persistent ID. The process controller records lot, stem family, recipe position and image result. Sequence the cycle through reserved, inspected, gripped, lifted, seated, released and reconciled. Commit the order count only after destination confirmation. If a collision, dropped flower, double pick or uncertain count occurs, isolate that carrier and reconcile both nests before resuming. Never use an uncertain stem to satisfy a paid order. Provide a staffed bypass and a separate reject tray with a reason code.

Have a qualified integrator review the complete application against [ANSI/A3 robot safety standards](https://www.automate.org/robotics/robot-safety-standard-documents) and the [OSHA industrial robot guidance](https://www.osha.gov/otm/section-4-safety-hazards/chapter-4). Require documented risk assessment, validated safety functions, protected loading access, safe stop and restart tests, energy isolation and maintenance instructions. The standard process PLC, developer computer and ordinary cameras receive no safety credit. Specify splash exposure and cleaning boundaries before choosing the electrical enclosure.

### Proposed acceptance tests for suppliers

These buyer targets require validation for each crop. Agree the protocol before an order and repeat it at the NYC site.

| Gate | Required evidence | Proposed pass rule |
|---|---|---|
| Presentation | Random lots spanning diameter, wetness, curvature, leaf position and bloom stage. Include deliberate twins and empty nests. | Log every hand touch and blocked feed. No free allowance for manual loading. Report rate by cultivar and supplier. |
| Metrology | Calibrated targets and real stems at all working positions, before and after cleaning | 95th percentile absolute center error ≤1 mm at the pinch plane. Stop for recalibration outside tolerance. |
| Transfer trial | Three full shifts including cleaning, replenishment, changeovers, rejected stems and faults | At least 90% arm readiness while the line calls for product, ≥98% first-attempt success and ≥264.6 good transfers per called hour in the 12 s pilot. |
| Production feeder | Full six-stem station, mixed lots and actual release pattern | At least 1,458 independently verified good stems/h if specifying 20% capacity margin. Demonstrate recovery from a 60-second pause with the correct variety mix. |
| Escaped errors | Blind downstream count, cultivar and position checks after automatic inspection | Zero undetected errors in 5,000 accepted transfers as an initial screen. Repeat across product families. |
| Quality | Randomize at least 100 matched pairs per family and handling condition in an initial screen. Grade blind immediately, after 24 h and daily through vase failure. | Proposed noninferiority limits are at most one percentage point additional visible damage and 0.5 day lost mean vase life. Size a confirmatory trial using observed variation. |
| Maintainability | Repeated blocked pickups, wet residue, camera drift, network loss and power interruption | Controlled stop where needed, traceable reconciliation, trained recovery and a measured repair-time distribution. Require service coverage and spare parts pricing. |

A 98% successful attempt rate is acceptable only with detection and recovery. Independent 98% success on sixteen stems gives **72.4%** complete first-pass bouquets. At 99.5% per stem that rises to 92.3%. A 99% error-free bouquet goal implies fewer than about **628 residual errors per million placements** under independence. Zero escapes in 5,000 independent checks gives a one-sided 95% upper bound near 599 per million. Shared lighting failures, wrong lot labels or one bad cultivar can defeat the independence assumption. Audit final bouquets separately.

## 7 • Investment decision

At the large scenario's 320,000 gift orders plus 60,000 annual subscription deliveries, assume one line-equivalent pace of 161.90 finished bouquets per scheduled hour for both. This gives about **2,347 line-hours**. At a modeled $71,000 fully loaded annual hub employee cost divided by 2,080 paid hours, one fully avoidable placement position represents about **$80,116 annually** across those hours. Three positions combined represent about **$240,348**, or **$0.63 per bouquet**. This optimistic ceiling excludes business clients and events, and assumes every saved hour can leave payroll.

Thirteen sets of the reference catalog hardware alone would cost **$627,627**. Simply repeating the first pilot thirteen times would imply $1.57–3.71 million before redesign or shared engineering savings. Even five years of the three-position gross labor savings total only about $1.20 million before financing, maintenance, residual labor or quality losses. Duplicating a long-reach demonstrator is economically weak.

**Commission the fixture and gripping trial first.** Use a small dry bench, calibrated force gauge, carrier and camera. The listed grip, two cameras and light cost $2,843 before mounts, computing, labor and controls. Keep a human in the loop to establish whether the flower survives. Then ask three suppliers to bid a short transfer between indexed nests, a direct mechanical release from grading carriers, and a specialty robot for high-value custom orders. Buy the production feeder only after its net avoided labor, measured quality and sustained output beat the staffed baseline.
