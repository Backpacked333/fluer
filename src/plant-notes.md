# Flower production model | Engineering basis

All estimates are in US dollars. This is a sizing and unit-cost study for a mature year of sales to New York City. No site, utility commitment, purchase quote, grade yield, permit, customer order or loan is assumed to have been secured. A change in annual demand resizes the facility. A peak shift tests the physical operation separately. Extra output is never guaranteed by annual capacity.

## Reference checks

| Annual target | Purchased stems | Regional New Jersey | Three-tier Queens |
|---|---:|---:|---:|
| Net sales | $45.84M | $45.84M | $45.84M |
| Growing surface | 0 | 39,822 m² | 39,822 m² |
| Farm electricity | 0 | 15.48 GWh | 45.77 GWh |
| NYC hub electricity | 0.51 GWh | 0.51 GWh | 0.51 GWh |
| Installed investment | $9.16M | $52.58M | $153.83M |
| Funding through year 3 | $17.05M | $82.67M | $230.69M |
| Year 4 EBITDA | $10.41M | $9.46M | $1.90M |
| Year 4 net income | $6.56M | $2.47M | −$10.03M |
| Average sold stem with hub | $1.62 | $1.69 | $2.61 |
| Recipe-specific delivered gift | $49.86 | $49.83 | $62.22 |

The earlier commercialization model allowed 12.36 GWh in NJ and 41.69 GWh in Queens for the farm. This engineering revision explicitly sizes lamps and air treatment by crop and gives lights an eight-year depreciable life. The old blended cost allowances remain in the earlier financial study. Use one complete set of assumptions at a time. The large loss in Queens needs additional cash after the third year.

## What the farm produces

320,000 annual gift orders start at $95 plus $15 delivery. Other channels stay fixed at 60,000 home deliveries at $68, 18,750 commercial visits at $260, 220 events at $6,500 and 1M trade stems at $1.55. Allow 3% credits on gifts and home deliveries and 1.5% elsewhere. Customer demand is independent of price in this test. Model volume loss separately.

| Group | Gift | Home | Business | Event | Trade share | Qualified/m²/year | Downside | Buy price | Input per grade |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Roses | 4 | 3 | 12 | 170 | 25% | 230 | 165 | $1.10 | $0.13 |
| Tulips | 5 | 5 | 10 | 80 | 25% | 850 | 650 | $0.95 | $0.67 |
| Lisianthus | 4 | 3 | 10 | 110 | 15% | 365 | 210 | $1.60 | $0.23 |
| Supporting | 3 | 3 | 15 | 195 | 25% | 205 | 145 | $0.62 | $0.12 |
| Seasonal | 0 | 0 | 8 | 140 | 9% | 120 | 75 | $1.90 | $0.27 |
| Hydrangeas | 0 | 0 | 4 | 80 | 1% | 27 | 20 | $2.40 | $0.31 |
| Peonies | 0 | 0 | 1 | 25 | 0% | 22 | 11 | $4.94 | $0.90 |

A crop's internal fraction applies across all channels. Owned demand divided by 80% sell-through gives qualified production. Divide by qualified annual yield to size growing space. Divide external demand by 88% recovery to order delivered stems. Purchased waste, biological grades and unsold qualified stems are separate losses. Inputs are budget assumptions, including young plants and growing consumables.

For tulips the model assumes $0.603 per planted bulb and 90% qualifying, giving $0.67 per qualified stem. At 72 bulbs/tray, 21 days of rooting and 28 days of finishing, annual tray starts equal qualified demand divided by 64.8. The 850 planning yield is per allocated production area including handling. Adjust it in proportion to grade, tray fill and inverse cycle length. Reserve the greater of the resulting area and the tray footprint at four rooting levels and one finishing level with 65% space use. Light only active finishing trays. Procurement of prechilled bulbs and year-round cultivar availability need contracts.

## Light, HVAC and space

| Crop | NJ supplemental PPFD | Queens PPFD | Base window h | NJ equivalent h/year | Active year | NJ / Queens auxiliary kWh/m² | NJ / Queens cooling kWh per lamp kWh | NJ heat kWh thermal/m² |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Roses | 240 | 350 | 18 | 4,800 | 100% | 46 / 98 | .11 / .38 | 300 |
| Tulips | 90 | 180 | 14 | 1,850 | 100% | 54 / 102 | .08 / .41 | 125 |
| Lisianthus | 300 | 400 | 22 | 4,450 | 100% | 60 / 125 | .15 / .45 | 360 |
| Supporting | 160 | 300 | 16 | 3,100 | 100% | 70 / 118 | .14 / .42 | 190 |
| Seasonal | 120 | 245 | 16 | 2,700 | 82% | 42 / 94 | .10 / .37 | 195 |
| Hydrangeas | 100 | 200 | 14 | 2,350 | 84% | 35 / 85 | .08 / .35 | 165 |
| Peonies | 90 | 170 | 14 | 1,720 | 55% | 47 / 90 | .10 / .36 | 125 |

These are design scenarios. A 16-hour global reference leaves the listed windows unchanged. An 18-hour reference adds two hours to each, capped at 24. Individual overrides replace that adjustment. Each remaining hour is dark for the artificial schedule. Greenhouse solar exposure can extend the biological day. The off-peak control shifts a specified fraction of lamp electricity to an assumed tariff 25% below the stated rate. Verify that the actual tariff window and crop schedule permit that fraction. There is no automatic utility discount.

PPFD is photon flux density at crop height in µmol/m²/s. Divide lit area times PPFD by 2,150 µmol/s and 80% delivery, rounding up to 700 W fixture equivalents. These represent distributed bars on indoor racks. Multiply installed kW by equivalent hours. NJ uses the table's annual hours divided by the base active light window as a dimming fraction capped at one. Queens uses full light for the active window. Lamp-only daily light integral equals PPFD times effective active hours times 0.0036. Greenhouse sunlight must be monitored separately. Queens lisianthus at 400 for 22 hours receives 31.68 mol/m²/day. A low-light test keeps biological output fixed to isolate the energy consequence. It cannot establish that the crop will finish.

Cooling and humidity treatment are equivalent electrical allowances, including heat removed from lamps. Add pumps, fans and baseline control loads per area. NJ delivered heat costs $45 per thermal MWh. The indoor proxy assumes heat from lights and recovered process heat cover heating. Winter reheat, water treatment, start currents, ventilation and peak demand charges require site calculations. Farm common electricity is 280,000 kWh times the scale factor and internal share. The hub adds 360,000 kWh times the scale factor. Electricity starts at 15.2¢/kWh in NJ and 19¢ in NYC.

Queens uses crop area divided by 65% and tier count plus the hub. Tall woody crops can invalidate stacking. NJ uses each crop's drawn house-to-productive-area ratio plus a 5,376 m² service hall scaled to area to the power 0.72. Row access is already included in rose crop area. The published drawings stay at reference dimensions. Recheck the actual parcel after any resize.

## Accounting checks

Scale is sold stems divided by 5M. The hub factor is scale to the power 0.68. Farm factor is crop area divided by 30,000 m². The hub starts at 13,000 ft² times the hub factor. Queens purchases space at $364/ft². The NJ farm land allowance is $1.65M times farm factor to the power 0.72. A standalone hub lease plus occupancy costs $37.26/ft² annually.

Grow-system costs excluding lamps use $385, $510, $390, $350, $310, $285 and $320 per m² in table order in NJ or $560/m² indoors. Add $1,500 per installed lamp kW. The asset schedule separately prices grid, cold chain, equipment, controls and engineering risk. Each allowance requires bids. Construction adjustments leave property unchanged.

Total direct investment excluding property carries 2.7% annual upkeep. Allow 1.1% of installed investment for additional service and ownership costs plus 2.1% of purchased building value for occupancy. Annual loaded wages are $78K farm, $71K hub and $108K central. Farm staffing has six fixed positions plus area-scaled roles weighted by harvesting difficulty. Hub and central staffing scale with the hub factor. Flexible designers, contract couriers and ordinary packaging remain separate. The model makes no unattended harvest labor claim.

A crop's make cost includes farm payroll, inputs, utilities, maintenance, property overhead and transfers. Its buy benchmark includes losses. Allocate shared farm infrastructure by area and transfer costs by owned output. Pool common city costs by stem. The gift estimate uses the selected recipe, $5.25 packaging, $2.25 flexible labor before wage adjustments and $17 courier service. It excludes marketing, credit losses, processing, headquarters and capital. In the default NJ case the pooled estimate is $51.62 versus $49.83 with crop-specific costs. Other channels absorb a larger share of specialty costs.

Annual net sales less the cost bridge equals EBITDA. Depreciate long-lived infrastructure over 18 years, automation and LEDs over eight and 80% of a purchased building over 35. Split refrigeration equally across the first two lives. Finance 40% of installed cost at 8% over 12 years. Tax positive pretax earnings at 28% with no loss benefit. Cash equals EBITDA less tax, debt payments and replacement reserves. Funding adds construction interest, development, 1.6 months of working capital and the largest cumulative cash deficit across the first three operating years at 35%, 60% and 82% of planned sales. Farm costs stay committed.

## Reference material

- [Wageningen rose crop, lighting and heat records](https://edepot.wur.nl/569124#page=8)
- [Signify fixture families and rated loads](https://www.assets.signify.com/is/content/Signify/Assets/philips-lighting/united-states/20250310-442294409602l-philips-led-tlc-23-2024-april.pdf#page=2)
- [Purdue daily light integral](https://extension.purdue.edu/extmedia/ho/ho-238-w.pdf)
- [Tulip forcing and timing](https://www.berbeeus.com/information-station)
- [Lisianthus intensive production](https://delphy.nl/en/research/lisianthus-sturen-per-teeltfase-de-weg-naar-fossielvrij/)
- [Alstroemeria production guide](https://www.alstroemeria.com/wp-content/uploads/2025/01/Growing-Information-Alstroemeria-Cut-Flower.pdf)
- [Hydrangea grower scale](https://bercomex.com/en/cases/pico-bello-hortensia/)
- [Utah State peony establishment](https://extension.usu.edu/productionhort/files/High-Tunnel-Cut-Flower-Peonies-in-Utah.pdf)
- [US EIA industrial power](https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=epmt_5_06_b)
- [Con Edison large-load bills](https://www.coned.com/-/media/files/coned/documents/rates/electric/average-monthly-electric-bills.pdf#page=6)

These references provide benchmarks for specific components. The seven recipes, energy factors, equipment budgets and returns are projections.

## Sourcing screen

For a chosen farm design, grow or purchase each of seven complete crop groups. This gives 128 combinations. Set a minimum local share by sold stems and rank the feasible cases by modeled year-four net income. The screen recomputes area, payroll, lamps, utility load, procurement, financing and depreciation for every combination. The model supports partial shares separately in the main panel.

With at least half of all stems grown in-house, tulips and lisianthus rank first in the NJ base case. Their 4,176,800 stems cover 50.56% of volume. The case needs $22.96M installed and $40.25M through ramp. The result depends heavily on repeating an intensive lisianthus yield. Run a downside yield test, then rerank. The price gap uses 94% of an incremental gift dollar before tax and assumes no loss of orders. Matching the all-purchased business’s profit alone does not justify the extra capital.

Keeping the 50% floor and all other inputs unchanged, 210 qualified lisianthus stems per square meter per year reduces the winning NJ case to $4.36M net income. At 188, tulips and lisianthus still lead by roughly $2,500. At 187, tulips and roses take the lead. That crossover is a sensitivity result. It has far more numerical precision than the farm assumptions. The 365 base yield and the viability of steady premium sales warrant separate trials.

To match the all-purchased case’s year-four net income solely through a higher price on 320,000 gifts, the hybrid needs an extra $4.47 per gift. Regional production of all seven groups needs $18.87. The all-indoor Queens plant needs $63.62. These comparisons apply the same target income and assume no lost sales. They do not compensate investors for the different capital at risk.
