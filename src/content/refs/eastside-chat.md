---
title: "The Full Chat Behind the Eastside Site Map"
summary: "Every message I sent and every reply Claude wrote while researching Eastside hazards, walkability, growth and flat land."
date: 2026-11-28
---

This is the conversation that produced the map and the reports, in order. My messages are quoted. Everything else is Claude's reply, as written. Tool calls, tool output and helper reports are left out, and local file links are shown as plain text.


---

### Me

> Could you please put together research and a report on the elevations on eastside (bellevue, sammamish, issaquah, kirkland, bothell etc...) and historical flooding, landsides, geological surveys. 
>
> Please separately find walkability information - city centers with services and community amenities, parks, groceries, farmers markets, and public transportation infrastructure (the rail line and buses)

### Claude

Setting up the report document and the research folders now; then I'll send out the research on hazards and walkability in parallel.

Landing the report outline (two tabs: hazards, walkability), then starting the research.

Outline is up in the doc. Starting ten parallel research threads now: five on hazards (two on flooding, landslides, geology, and a USGS elevation analysis) and five on walkability.

The outline is up in [Eastside elevation, hazards and walkability](https://claude.ai/artifact/7NE3d5qeoifXhFF6yviAEQ), with one tab for hazards and one for walkability. Nothing is filled in yet.

Ten research threads are running now:

- **Hazards:** flooding in the Lake Sammamish and Sammamish River cities, flooding on the Lake Washington side and the Snoqualmie and Cedar rivers, landslides and old coal mine ground, geological surveys and faults, and an elevation analysis of each city from USGS data.
- **Walkability:** city centers in the south and east, city centers in the north, groceries and farmers markets, parks and trails, and rail and bus service.

I read "etc." as adding Redmond, Woodinville, Kenmore, Newcastle and Mercer Island, with short notes on Renton and the Snoqualmie Valley towns.

When the threads report back I'll check the key facts against their sources and fill the doc section by section. Markdown copies of both reports will also go in your `reports/` folder.

Two of the ten threads are back, and both came back thin: the Lake Washington side flooding notes and the landslide notes each cover a few well-documented events and leave whole cities empty. Eight threads are still running.

Once they are all in, I'll send one more round of narrower research at the gaps (per-city flood and slide history, the state landslide inventory, city slope rules) before any writing starts.

Third thread is back (city centers in Bellevue, Mercer Island, Newcastle, Issaquah and Sammamish). It has the Walk Scores and the 2025–2026 plan changes, but not the list of services within walking distance of each center, so that goes on the second-round list too. Seven threads are still running.

Five of ten threads are back so far. The newest two (groceries and farmers markets, parks and trails) have good 2026 farmers market dates and trail status. Neither measured what is actually within a half mile of each center, and the park-access site blocked automated reading.

For the second round I'll measure walking-distance access from OpenStreetMap map data instead of relying on web pages. Five threads are still running: Sammamish watershed flooding, geology, the USGS elevation analysis, northern city centers, and transit.

Transit is back, and its rail section is solid:

- **2 Line:** the cross-lake link to Seattle opened March 28, 2026; trains run about every 8 minutes at peak for a flat $3.00 fare.
- **Buses:** the August 29, 2026 restructure is in the notes.
- **Bus rapid transit:** Stride targets are 2028 for S1 and S3, and 2029 for S2.
- **Issaquah rail:** the South Kirkland to Issaquah line has slipped to 2050.

Per-center travel times and bus frequencies are still missing and go on the second-round list. Four threads are still running: Sammamish watershed flooding, geology, the USGS elevation analysis, and the northern city centers.

Seven of ten are back. The Sammamish watershed flooding notes are the strongest so far:

- **Issaquah Creek:** the USGS annual-peak record is in hand. The top peaks were November 1990 and November 2006, both at 1,360 cfs.
- **Lake Sammamish:** the record level is 33.44 ft, set in February 1951.
- **Kenmore:** the Swamp Creek flood and repair history is covered.
- **Still thin:** Redmond, Bothell, Woodinville, and the creeks coming off the Sammamish plateau.

Three threads are still running: geology, the USGS elevation analysis, and the northern city centers.

The second round is running: 16 narrower threads, plus the USGS elevation analysis still going from the first round.

- **Hazards (9):** dated flood and slide events for Bellevue, for the four northern cities, and for the five eastern and southern cities; the Snoqualmie and Cedar rivers with a regional flood chronology; landslide inventories and storm history; a verified catalogue of geologic maps; earthquake sources; FEMA disaster declarations and flood-insurance claims by city; USGS stream-gauge peaks and distance to mapped faults.
- **Walkability (7):** what is within a half mile of each of about 40 centers, measured from OpenStreetMap, with Census commute figures; groceries confirmed open, in two halves; parks and community facilities, in two halves; timetable travel times; farmers markets checked against each market's own site.

One thing needs your OK. The best per-city sources are PDFs, and reading them means downloading them:

| Document | Source | Size |
| --- | --- | --- |
| City of Bellevue 2025 Hazard Mitigation Plan | bellevuewa.gov | over 10 MB |
| City of Kirkland Hazard Mitigation Plan Annex 2025 | kirklandwa.gov | about 4.5 MB |
| King County Regional Hazard Mitigation Plan 2025–2030, with city annexes | kingcounty.gov | not yet checked |
| State and USGS landslide and geology reports | dnr.wa.gov, usgs.gov | not yet checked |

That is about 20 files, probably 100–300 MB in total. They would go into this session's temporary folder and only be read. Without them the report still gets written from web pages and the data services, with thinner per-city exposure numbers.

OK to download those public PDF reports so I can read them?


---

### Me

> Yes, download

### Claude

Downloading the approved PDFs now (14 hazard plans and annexes in progress) and locating the state and USGS reports; the second-round research is still running in the background.

Status: 12 of the 16 second-round threads are back and the five PDF readers are working. The four data threads (USGS elevation, FEMA declarations and claims, stream gauges and faults, OpenStreetMap and Census) and the northern groceries thread are still running.

The useful new pieces so far:

- **Landslide inventory:** the state's 2019 inventory of western King County maps 2,838 landslides and 1,251 debris fans.
- **December 2025 flood:** the federal disaster number is FEMA-4906-DR-WA, declared April 7, 2026. The Snoqualmie at Carnation set a flow record of nearly 90,000 cfs.
- **2 Line travel times** from the timetable: Bellevue Downtown to Westlake 27 minutes, Downtown Redmond to Westlake 46, Mercer Island to Westlake 15.
- **Farmers markets:** 2026 dates checked against most markets' own sites. Bothell has no weekly downtown market, and Newcastle and Snoqualmie have none.

Web search has hit this session's 200-search limit, so from here the report relies on the downloaded plans, the data services, and pages fetched directly. The Mac's load average is also above 30 right now, mostly from other sessions and the browser, so I'm not starting any more local processing until it drops.

Northern groceries are in. The Totem Lake Whole Foods and Trader Joe's, Houghton's Metropolitan Market, the Redmond Whole Foods and Trader Joe's, the Kenmore Safeway and the new Woodinville Trader Joe's are each confirmed open on the store's own page. The downtown Kirkland QFC and Woodinville Haggen could not be confirmed, because their sites timed out.

Still running: the four data threads and the five PDF readers.

The first PDF reader is back with page-cited numbers from the northern city annexes:

- **Bothell:** 6.10% of land is in mapped flood hazard areas and 7.88% in potential landslide areas. The annex names 11 neighborhoods with slides in the past ten years.
- **Woodinville:** 1.7% of land is in the 100-year floodplain, with 3 structures. A magnitude 7.4 South Whidbey fault earthquake could cause up to $331 million in damage there.
- **Kirkland:** one commercial structure sits in the flood hazard area. Landslides are rated "Frequent", mostly along the Lake Washington shore and on Finn Hill.
- **Kenmore:** about 10 houses and 5 multi-family parcels along Swamp Creek are in the flood zone.

Four PDF readers and the four data threads are still running.

The state and USGS reports are read. From them:

- **Seattle Fault, magnitude 7.2 (state scenario):** over 1,000 deaths across King and Kitsap counties, 17,677 injuries, and about $19.9 billion in building and infrastructure loss.
- **South Whidbey Island fault, magnitude 7.4:** modeled from Woodinville westward, with 7,793 injuries and about $10.3 billion in loss.
- **Landslide rainfall thresholds (USGS):** 96% of Seattle-area slides fall between November and April.
- **Issaquah-area geologic map (USGS, 2012):** slides occur where sandy outwash sits over older silt and clay along the Lake Sammamish valley walls. A drowned landslide at Greenwood Point is about 1,000 years old and tied to a Seattle Fault earthquake.

Three PDF readers and the four data threads are still running.

The Bellevue plan is read, and it fills most of what the web research could not reach:

- **Flood:** 323 structures and about 1,020 people are in the 1% annual-chance floodplain. 194 of those structures are in the West Lake Sammamish neighborhood, and BelRed has 16% of its property value in the floodplain.
- **Flood insurance:** 396 policies and 66 claims, with $970,382 paid.
- **Landslide:** almost 13,000 people and 3,214 buildings are exposed, by the plan's own measure. The plan lists at least six damaging slides since 1997, most along West Lake Sammamish Parkway and most set off by a plugged culvert or a broken water main.
- **Earthquake:** a magnitude 7.2 Seattle Fault scenario damages about 10.9% of the city's building value, and Northeast Bellevue takes 46.8% of its value.
- **Dated floods:** June 2013 (water entered Bellevue Square), August 2014 (Factoria, 2.65 inches in 6 hours), December 2023 road closures.

Two PDF readers and the four data threads are still running.

The FEMA flood-insurance data is in, and it is the clearest objective picture of where flooding has damaged homes. Counts cover 1978 to 2026.

| Place | Claims | Paid |
| --- | --- | --- |
| Issaquah | 175 | $4.84M |
| Bellevue | 69 | $0.98M |
| Redmond | 16 | $0.12M |
| Kirkland | 15 | $0.08M |
| Sammamish | 13 | $0.26M |
| Bothell | 13 | $0.03M |
| Mercer Island | 10 | $0.12M |
| Kenmore | 4 | $0.12M |
| Woodinville | 0 | $0 |
| Newcastle | 0 | $0 |
| Snoqualmie (for scale) | 1,002 | $19.0M |

Two cautions on reading it. Low counts partly reflect how few policies some cities carry. Claims in areas annexed later sit under unincorporated King County for their early years.

The biggest claim days countywide were January 7, 2009, November 24, 1990 and November 6, 2006. December 10, 2025 already ranks eighth with claims still being filed. Bellevue, Redmond and Issaquah hold a Class 5 flood-insurance rating (25% premium discount); the other seven Eastside cities are not in the rating program.

Still running: two PDF readers and three data threads (USGS elevation, stream gauges and faults, OpenStreetMap and Census).

The eastern and southern annexes are read:

- **Issaquah:** 261 structures worth $281.2 million sit in the flood hazard area, with 14 repetitive-loss properties. 576 structures worth $764.7 million are in landslide areas on Squak, Cougar and Tiger mountains. The annex says the Seattle Fault runs "through the heart of Issaquah".
- **Redmond:** about 166 buildings are in the 100-year floodplain. About 10% of residential buildings are in or beside landslide zones on Education Hill and Willows/Rose Hill. The Sammamish River and Marymoor flooded for a week in February 2020.
- **Mercer Island:** no structures are in the FEMA floodplain. Steep slopes cover the island, and the Seattle Fault crosses its north tip along I-90. The island could be cut off if both bridges closed.
- **Outer ring:** Carnation's whole area is rated high for liquefaction and all but 157 of its 637 acres are in a flood zone. Duvall can be cut off for 2 to 3 days.

None of the annexes describes the December 2025 storms. Still running: the King County plan reader and three data threads.

Spot-checking the readers' headline numbers against the report text itself; most confirm, and I'm running down the few that didn't match on the first pass. Three data threads are still running.

The spot-checks hold: every headline figure I looked up appears in the report text as the readers quoted it. That covers the Bellevue floodplain and insurance numbers, Issaquah's 261 and 576 structures, Bothell's 6.10% and 7.88%, Woodinville's 1.7% and $331M, the state inventory's 2,838 landslides, and both earthquake scenario sheets.

The elevation map from the USGS analysis is also drawn and reads well. It shows the ten city outlines over colour bands from lake level to over 2,000 ft, with lakes and summits labelled.

Waiting on the last three data threads (USGS elevation statistics, stream gauges and faults, OpenStreetMap and Census). Then the section drafts start.

Stream gauges and faults are in, and they sharpen two things.

**December 2025 set new flow records** on three gauges (USGS figures still provisional):

| Gauge | December 11, 2025 | Previous record |
| --- | --- | --- |
| Issaquah Creek near Hobart | 1,490 cfs | 1,360 cfs (November 1990 and November 2006) |
| Snoqualmie River near Carnation | about 92,700 cfs (NOAA says 89,700) | 82,900 cfs (January 2009) |
| Cedar River at Renton | about 12,400 cfs | 10,600 cfs (November 1990) |

Lake Sammamish stayed ordinary in that storm, peaking at 29.00 ft a week later.

**The two fault zones split the Eastside north and south**, measured from the state's mapped traces:

- **Seattle Fault zone:** strands cross Bellevue, Mercer Island, Newcastle, Issaquah and Sammamish along the I-90 corridor and the south end of Lake Sammamish. Olde Town Issaquah, Factoria and Vasa Park each sit within about 250 feet of a mapped strand.
- **South Whidbey Island fault zone:** strands cross Bothell, Woodinville, Kenmore and the Totem Lake part of Kirkland. Downtown Woodinville is about 300 feet from a strand.

Mapped traces are approximate, and concealed strands exist. Two data threads are left: USGS elevation statistics, and OpenStreetMap with Census.

The USGS elevation analysis is complete, so the hazards research is all in. Each city's ground, in feet above sea level and percent of land:

| City | Low | Median | High | Slope 40%+ | In FEMA flood zone | In mapped slide deposits | Liquefiable (moderate to high) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bellevue | 16 | 291 | 1,445 | 4.6% | 2.4% | 1.2% | 2.5% |
| Kirkland | 16 | 252 | 536 | 4.4% | 0.8% | 0.6% | 2.6% |
| Redmond | 20 | 203 | 584 | 2.9% | 8.6% | 0.5% | 0.7% |
| Sammamish | 29 | 414 | 619 | 4.2% | 0.6% | 1.2% | 1.5% |
| Issaquah | 29 | 264 | 1,110 | 9.2% | 8.8% | 8.9% | 28.3% |
| Bothell | 17 | 204 | 511 | 3.8% | 2.6% | 2.8% | 8.3% |
| Woodinville | 17 | 257 | 566 | 4.3% | 1.8% | 0.3% | 7.5% |
| Kenmore | 16 | 177 | 502 | 5.3% | 4.9% | 3.9% | 8.9% |
| Newcastle | 56 | 448 | 1,105 | 10.3% | 0.4% | 2.4% | 0.5% |
| Mercer Island | 16 | 202 | 395 | 8.8% | 0.0% | 8.3% | 2.4% |

Issaquah stands out on every measure. Mercer Island has no flood zone on land but is among the steepest and most slide-mapped. The lake surfaces came out where expected (Lake Washington 16.4 ft, Lake Sammamish 28.7 ft), which checks the method.

Starting the four hazards section drafts now (elevation, flooding, landslides, geological surveys). The OpenStreetMap and Census thread for the walkability side is still running.

Starting to fill the doc while the section drafts are written: the Elevation section and its chart go in first.

Elevation text is in the doc; adding its first chart (each city's low, median and high ground) now.

The geological surveys draft is back. Reading it now to write that section into the doc; the flooding and landslide drafts and the OpenStreetMap thread are still finishing.

Historical flooding is now in the doc with its claims chart and the tables of big floods and city-by-city records. Checking how the chart rendered, then writing the Landslides section.

Landslides is in. Tab one now needs only its opening summary, its sources and the uploaded pictures (map, ground profiles, flood peaks); writing the summary and sources now.

Public transportation is in on the walkability tab, with a line diagram. Checking how the diagram rendered.

Preparing the data for the last two hazards charts (ground profiles and yearly flood peaks) while the walkability drafts finish.

The hazards tab is complete in text. The walkability tab has farmers markets and public transportation in place.

Still running: the city centers draft, the parks and groceries drafts, the Markdown assembly of the hazards report, and the OpenStreetMap half-mile count, which is taking longer than the rest. When those land I'll fill the remaining walkability sections, then upload the elevation map and the last two charts.

City centers is in with a Walk Score chart; fixing two labels on that chart that sit on top of its reference lines.

Walk Score chart is fixed and live. The parks and groceries drafts have just been written; waiting for that thread to hand them over, and for the OpenStreetMap half-mile count, before writing the last three walkability sections.

Both tabs now have all their text. Uploading the elevation map and the data behind the last two hazards charts.

The doc is complete on both tabs: [Eastside elevation, hazards and walkability](https://claude.ai/artifact/7NE3d5qeoifXhFF6yviAEQ).

- **Elevation and hazards tab:** an at-a-glance table by city, then elevation, historical flooding, landslides, geological surveys and sources, with an elevation map and four charts.
- **Walkability and transit tab:** an at-a-glance table by center, then city centers, parks, groceries, farmers markets, public transportation and sources, with a Walk Score chart and a rail and bus diagram.

The full hazards research is also saved as [Eastside elevation flood and landslide hazards.md], which I've sent you.

Three things are still running:

- **Number check:** a fresh-eyes pass comparing every figure in the doc with the source data. I'll fix whatever it finds.
- **Walkability Markdown report:** being assembled for `reports/`.
- **Half-mile count:** the OpenStreetMap measurement of what sits within a half mile of each center. Until it lands, the walkability tab judges that from street addresses and says so.

The number check came back clean on the tables: every figure it compared matched its source. It did flag wording that was stronger than the sources or inconsistent between sections, so I'm correcting those now.

Adding the measured half-mile table to the walkability tab is done; I'm now checking every number in it against the data file, then sending the second report.

Checked: the table matches the data except three rows where the map's "nearest supermarket" is a mislabelled small shop. I'm working out the walk to the nearest real supermarket for those now.

Waiting on the corrected measurements (a few minutes); the script that turns them into the doc table and the report section is ready.

Still waiting on the corrected measurement run; meanwhile I've checked the summary table in the walkability tab against the data and found two cells to tighten once the final figures land.

Updating the Markdown walkability report to point at the measured section while the last few centers finish re-measuring.

The corrected measurement run has about nine centers left (roughly five minutes). When it finishes I'll swap the corrected table into the walkability tab, add the same measured section to the Markdown report, send you that report, and give you the short summary.

Doc table replaced with the corrected figures. Now adding the same measured section (all 46 centers) to the Markdown walkability report.

Report edits are in. Doing a last consistency pass on the report and the doc table before sending you the file.

The research is finished: one doc with two tabs, plus two full Markdown reports with every source.

**Doc:** [Eastside elevation, hazards and walkability](https://claude.ai/artifact/7NE3d5qeoifXhFF6yviAEQ)

**Elevation and hazards**
- **Issaquah** is the most exposed of the ten cities: 8.8% of its land is in a flood zone, 28% is soft valley ground, and a Seattle Fault strand runs under Olde Town.
- **Redmond** has a similar flood-zone share (8.6%), because its downtown sits on the valley floor.
- **Newcastle and Mercer Island** are steep but nearly flood-free.
- **Kirkland, Sammamish and most of Bellevue** sit on firm uplands, where the risk is confined to named bluffs, creeks and shores.
- **Bothell, Kenmore and Woodinville** hold low valley ground on or near the South Whidbey Island fault zone.

**Walkability**
- **Downtown Bellevue** is the only center with a supermarket, a park, a public library and a rail station each within a ten-minute walk. An earlier draft of the doc named three such centers; the measured table corrected that.
- **Rail** reaches only Mercer Island, Bellevue and Redmond. Kirkland, Bothell, Kenmore and Issaquah rely on buses until bus rapid transit opens in 2028 and 2029.
- **Groceries:** seven of the 40 main centers measured have no supermarket within a half mile, among them Olde Town Issaquah and Juanita Village.
- **Parks:** eight cities put at least three in four residents within a 10-minute walk of a park. Sammamish (44%) and Bothell (59%) do not.
- **Farmers markets:** ten ran weekly in 2026, none year-round.

**Limits**
- The figures screen a city or a neighborhood; they do not rate a single lot.
- The half-mile counts come from OpenStreetMap, which can lag store openings and closures.
- QFC and Haggen stores could not be confirmed open, and most King County Metro bus frequencies are missing.
- Sammamish and Newcastle have no 2025 hazard plan chapter.
- The downloaded PDFs were not kept; their page-cited extracts are in the notes.

Files are in `~/Desktop/github.nosync`:
- [Eastside elevation flood and landslide hazards.md]
- [Eastside walkability services and transit.md]
- `research_notes/`: one folder per report, with the notes and data files


---

### Me

> Thank you so much - can you please overlay this on a risks and livability heatmap overlayed onto a map of the region to help summarize your findings or me.

### Claude

I'll build this as an interactive map: a risk layer and a livability layer you can switch between, drawn over the lakes, city limits, highways and the rail line. First I'm checking what the saved elevation and hazard data already covers.

Background pulls are running. Meanwhile I'm checking the map's colour ramps against the visualization rules (readable for colour-blind viewers, in light and dark).

The OpenStreetMap pull finished. Running a first pass of the scoring script now (slope is still downloading) to check that the hazard and amenity overlays work.

Map page is written. Now applying the tighter walking-distance rules and the base-map fixes to the scoring script while slope finishes downloading.

The map page and a static-picture script are written. Checking whether the slope download has finished so I can run the final scoring and open the map.

Script check passed. Restoring my working folder, then reading the final scoring output.

Scores are final. Updating the findings text to the final numbers, then one last look at each layer before publishing.

Checked on desktop and phone in light and dark; two small fixes applied. One confirming look at the phone view, then I publish.

The interactive map is published. I'm now checking the static pictures of it that go into the doc.

The first picture uploaded to the doc; the second timed out in transit, so I'm retrying the remaining two.

The map is published: **[Eastside Risk and Livability Map](https://claude.ai/artifact/NeqDae3D1G8uK75mUy1TR8)**. It shades the region in 125 m cells, over the lakes, city limits, highways, the 2 Line and the fault traces.

It has three layers you switch between:
- **Risk:** FEMA flood zones, the state landslide inventory, lidar slope and liquefaction susceptibility, combined into one index.
- **Livability:** up to 100 points for a supermarket, park, library, Link station, bus stops, places to eat and a pharmacy within about a 10-minute walk.
- **Both:** only the walkable places, coloured by whether the ground under them is low-risk or riskier.

Point at or tap any spot to read its flood zone, slope, ground type, elevation and what is nearby. Tables below the map give the same figures for each center and city.

What it shows:
- **Most walkable centers sit on low-risk ground.** None of the land within a half mile of the Bellevue Downtown and Overlake Village stations carries a moderate or higher risk. The share is 5% in downtown Kirkland and 7% around Mercer Island Town Center.
- **Issaquah is the exception.** The share is 73% around Olde Town, 75% around the Transit Center and 87% around Gilman Boulevard, mostly soft valley ground plus the creek's flood zone.
- **Redmond and the north-end downtowns fall in between.** Downtown Redmond and downtown Bothell are at 17%, Kenmore at 29% and Woodinville at 37%.
- **Sammamish is the reverse.** 87% of its land is below moderate risk, but only 1.4% scores 60 or more for livability.

Things to know when reading it:
- Both scores are indexes I made for this map, not official ratings.
- Slopes under 25% add nothing to risk.
- "Walkable" in the Both layer means a livability score of 60 or more.
- Distances are straight lines, so a freeway or a lake can make the real walk longer.
- It screens a neighborhood, not a single lot.

I checked the page on desktop and phone, in light and dark. Pictures of the layers are now near the top of each tab in the [doc](https://claude.ai/artifact/7NE3d5qeoifXhFF6yviAEQ), with a link to the map.

While building it I corrected two Renton rows in the walkability report: the "Tukwila" station listed there is the Sounder commuter-rail station, not a Link station.

The page, its scripts and a compressed copy of every input layer are in `research_notes/Eastside risk and livability map/`, so the scoring can be changed and rebuilt without new downloads.


---

### Me

> Can you please make the both map the heatmap opacity much more transparent and have both full maps on the "both" 
>
> Add a layer for population growth. 
>
> And a layer for listings for 5+ acre parcels of relatively flat land.

### Claude

Three changes, taken in order: the Both view first (quick), then the population-growth layer, then the land layer. For the land layer I'll first check whether current for-sale listings can be read from a listing site; if they can't, I'll fall back to county parcel records and say so.

Population data is pulled (15,400 census blocks, 2010 to 2026). I'm validating the colours for the growth layer, then wiring growth and the new Both view into the map.

Both view, shading slider and growth layer are wired in. Rebuilding the data and opening the map to check them.

The updated map is live (see-through Both view and the growth layer). Now checking whether a listing site can be read for current 5+ acre land listings, starting with Redfin in your Chrome.

Chrome isn't connected right now, so I'm using the app's built-in browser for the listing check instead.

Found 26 land listings of 5+ acres inside the map area (21 in King County, 5 in the Snohomish strip). Saving them now; the parcel helper is still measuring flatness, which I'll join to each listing.

Listing layer, parcel layer and their tables are coded into the page. Checking on the parcel helper's progress before joining flatness to the listings.

Each listing is now matched to its county parcel with a measured flat share: 6 of the 24 are mostly flat. Building the listing layer into the map now; the wider parcel survey is still running.

Listing layer works on the map. Checking the listings table, then publishing this version while the parcel survey finishes.

The picture script needed re-saving under a new name; re-rendering the static maps with the new Both view and the growth layer now.


---

### Me

> We can expand the criteria for the parcels between 1+ acres

### Claude

King County has 81 land listings of 1+ acres in the map area and the Snohomish strip adds 10. Saving them and measuring each one's parcel now.

All 83 listings are measured: 31 are mostly flat. One result changed more than I expected between runs, so I'm checking it before building the layer.

Rebuilding the land layer at 1 acre and up now; the county parcel survey is still running in the background.

The 1+ acre listing layer is live (Version 4). While the county parcel survey finishes sampling, I'm re-rendering the pictures for the doc.

Swapping the old "Both" picture in the doc for the see-through one, then adding the growth and land tab.

The doc now has a "Growth and land" tab. Checking whether the county parcel survey has finished.

The county parcel layer works in the preview (4,412 flat parcels). The outlines are a bit heavy when zoomed out, so I'm lightening them before publishing.

The map now has all three changes, with land widened to 1 acre and up: [Eastside Risk and Livability Map](https://claude.ai/artifact/NeqDae3D1G8uK75mUy1TR8). The doc has a new "Growth and land" tab with the same tables.

- **Both view:** it now shows the full risk layer and the full livability layer, each see-through, laid over each other. A Shading slider beside the layer buttons sets how faint they are.
- **Growth layer:** it shades the change in people living within a half mile, 2020 to 2026, from the state's block estimates. The biggest gains are around Downtown Redmond station (+5,029), Totem Lake (+3,442), Marymoor Village (+2,551), BelRed (+2,392) and Bellevue Downtown station (+2,090), mostly on low-risk ground.
- **Land for sale, 1+ acres:** 83 listings read from Redfin today, each matched to its county parcel and measured for slope from lidar. 31 are mostly flat, 13 partly flat and 39 sloping.
- **Flat parcels in county records:** this is an extra layer, off by default, since most flat land is not listed. It draws 4,412 mostly flat parcels that are not public land, and you can filter by use.

"Mostly flat" is my rule: at least three-quarters of the parcel has a slope under 10%.

Things to know before relying on a row:

- **Flat is not the same as safe.** The cheapest flat lot (2.5 acres on NE 140th St near Woodinville, $96,000) is 94% inside the flood zone, and a 1.7 acre lot on SE Jones Rd is entirely inside it. The table has a flood column.
- **Some parcel matches are uncertain.** 21 listings had a map point off the parcel, so I matched the nearest parcel of that size. Nine were measured on only part of the listing, and one could not be told apart from a neighbouring listing. Each is tagged in the table.
- **The listings are one day's snapshot.** The Snohomish County strip came from four ZIP code pages, so a listing in another ZIP there could be missing.
- **The county survey is partial under 5 acres.** It covers every parcel of 5 acres or more, but only vacant and farm parcels between 1 and 5 acres.
- **The parcel helper's written check has not come back.** I used its data after my own look at the counts, but its validation notes are not in the folder yet.

Everything is in `research_notes/Eastside risk and livability map/`; the full parcel table is `parcels/parcels_5ac.csv` (the name is left over from the 5-acre version, and it holds all 13,164 parcels).

The parcel helper's written check has now come back, so the one open item from my last message is closed. I rebuilt the parcel layer from its final file and republished the [map](https://claude.ai/artifact/NeqDae3D1G8uK75mUy1TR8) (Version 6); the doc's numbers match.

- **One bogus record dropped:** 43 Snohomish outlines with no parcel number had been joined into a single 446-acre "parcel", most likely roads or water. The survey is now 13,163 parcels, 5,674 mostly flat, 4,411 drawn.
- **Spot checks passed:** eight parcels re-read from the live county services matched. Known flat places (Marymoor, the Carnation valley farms) measured flat and Tiger and Cougar Mountain measured steep.

Three more limits of the county parcel layer came out of its notes:

- **"Vacant" includes a lot of public land in King County.** About 2,100 of King's 5,579 vacant parcels are publicly owned; the main Marymoor Park parcel is coded vacant. The map already leaves public land out of the drawn layer. Many of the rest are subdivision tracts for open space, wetland or stormwater that cannot be built on.
- **The Snohomish strip is thinner data.** The county's own parcel server was down, so it comes from the state layer: no zoning, no public-ownership flag, and the city shown is the mailing city. Public land there cannot be filtered out.
- **Slope on very large parcels is smoothed.** Their sample points sit 100 to 300 m apart, so a ravine can be averaged away.

The helper's full notes are in `research_notes/Eastside risk and livability map/parcels/parcels_notes.md`.


---

### Me

> Could you please publish this to mimiyufanyou.com as a blog post for finding suitable development sites for future montessori school. 
>
> Add full chat and research in reference files that open separately. Use just the interactive elements for the main post. Have the main tool default to the filters and settings I currently have the artifact one. 
>
> Resize/crop the preview images for each blog post to a square so that the blog is a grid of posts.

### Claude

Building the public version of the map now (listings removed, your defaults: Both, 20% shading, all overlays on). First reading the page's layout so I can trim it to the interactive parts.

Public map copy is built (listings stripped). Fixing its source credit line, then wiring the post, reference pages and the grid index into the site.

Now writing the site pieces.

Post and grid render locally. Fixing two small bugs in the embedded map (a script error from the trimmed header, and the frame's auto-height).

Map frame now sizes itself and all five reference links open in new tabs. Taking a last look at the pages before building and publishing.

