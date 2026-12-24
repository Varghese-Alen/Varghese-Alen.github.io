# Sheet metal PC case: thermal report

**Result:** with the two 140 mm fans, the graphics card draws in air at 33 °C and the CPU cooler at 42 °C, in a 25 °C room with 465 W of heat. Adding the 120 mm side fan cools the CPU intake by about 1 °C but warms the graphics card intake by about 4 °C, so in this model the side fan is not worth fitting.

Component loads and fan curves are assumptions, not measurements. Use the results to compare layouts, not as exact temperatures.

## Results

| | Two fans | Two fans + side fan |
|---|---|---|
| Air entering the graphics card | 33.4 °C | 37.8 °C |
| Air entering the CPU cooler | 42.5 °C | 41.4 °C |
| Average air inside the case | 37.1 °C | 40.5 °C |
| Bottom fan airflow | 0.0176 kg/s | 0.0168 kg/s |
| Rear fan airflow | 0.0174 kg/s | 0.0186 kg/s |

- **Fan grilles:** the perforated grilles are only about 42–44% open. Each fan moves roughly 30 CFM, about half of its assumed 65 CFM free flow. More open grilles are the first change worth testing; that has not been simulated.
- **Side fan:** its air enters above the graphics card. The heat maps on the project page show more warm air circulating below the card, and the bottom fan brings in slightly less cool air.
- **CPU and graphics card chip temperatures** were not calculated. They depend on the actual coolers.

## How far to trust it

The mesh was refined to see whether the answers change (°C):

| Layout | Cells | Graphics card intake | CPU cooler intake | Case air |
|---|---|---|---|---|
| Two fans | 193,703 | 36.9 | 42.4 | 39.0 |
| Two fans | 407,701 | 33.4 | 42.4 | 37.2 |
| Two fans | 904,300 | 33.4 | 42.5 | 37.1 |
| + side fan | 406,691 | 38.0 | 41.1 | 40.4 |
| + side fan | 901,570 | 37.8 | 41.4 | 40.5 |

- From the medium to the fine mesh these temperatures moved by 0.3 °C or less. That is well below the 4.4 °C graphics card difference. The 1 °C CPU difference is small but appears on both meshes.
- Heat out at the last iteration was 465.2 W (two fans) and 464.5 W (with side fan), against 465 W in. **The two-fan balance is not perfectly steady:** 50 iterations earlier it read 498.8 W, and the medium mesh showed a similar swing. The intake temperatures changed by 0.1 °C or less over those same 50 iterations.
- The motherboard (71 and 77 °C average) and SSD (90 and 101 °C surface) figures are **not reliable** and are probably too high. The model has no internal radiation and no conduction from the SSD into the tray, and the SSD load is high.
- Nothing has been compared with a physical test.

## Assumptions

| Item | Value |
|---|---|
| Heat | CPU 120 W, graphics card 300 W, motherboard 30 W, power supply leakage 10 W, SSD 5 W |
| 140 mm fans | bottom intake, rear exhaust; 16 Pa maximum pressure, 110 m³/h free flow |
| Side fan | 120 mm, blowing inward through the vented side |
| CPU, graphics card and side fans | simplified momentum sources with flow resistance |
| Grilles and side vents | flow resistance based on open areas measured from the CAD |
| Outer panels | lose heat to the room at 8 W/m²K |
| Power supply | has its own separate air path |
| Expansion slot covers | closed |

## Software

Ansys Fluent 2026 R1 Student, with simplified fans, coolers and grilles. Settings: steady flow, realizable k-epsilon turbulence with enhanced wall treatment, buoyancy included, block-shaped hexahedral mesh.
