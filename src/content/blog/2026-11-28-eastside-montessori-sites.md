---
title: "Finding Sites for a Future Montessori School: Risk, Livability, Growth and Flat Land on the Eastside"
summary: "An interactive map of Seattle's Eastside for screening school sites: mapped flood, landslide and soft-ground risk, what is within a walk, where people are moving in, and which parcels are mostly flat."
date: 2026-11-28
image: /img/thumbs/eastside-montessori-sites.png
thumb: /img/thumbs/eastside-montessori-sites.png
---

I stepped up my recreational zillow-browsing to the next level. I wasn't satisfied with the elevation data on google maps for giving me an understanding of climate scenarios and mitigating environmental risk while overlaying whether present day I could walk to amenities and maybe enjoy a farmer's market. So Claude Code indulged my curiosity with this. Posting this in case anyone else is looking on the Eastside and wanted to save some tokens.

A school site should be on safe ground, near the families it serves, and flat enough to build and play on. This map screens the Eastside, from Lake Washington to the Snoqualmie Valley, for all three. It opens on risk and livability together, with every overlay switched on. Point at the map to read one spot, and pick a center or a parcel in the tables to fly to it.

<figure class="chart tool">
  <iframe id="eastside-map" src="/maps/eastside-sites/index.html" title="Interactive map of Eastside risk, livability, population growth and flat parcels" style="height:2400px"></iframe>
</figure>

<script>
  addEventListener("message", (e) => {
    if (e.origin !== location.origin || !e.data || !e.data.eastsideMapHeight) return;
    document.getElementById("eastside-map").style.height = e.data.eastsideMapHeight + "px";
  });
</script>

The map screens a neighborhood. It does not rate a single lot, and the scores are an index made for this map, not an official rating.

### Next Potential Steps

The map shows where the ground is safe and flat. It does not yet show where a school can go or where the children are. Ideas for later:

- **Zoning for schools and childcare.** Each city and the county has its own rules on where a school is allowed. A layer for that would likely shorten the list more than slope does.
- **Where the children are.** The growth layer counts everyone. Census counts of children under 5, set against licensed childcare capacity from the state, would show the underserved pockets.
- **Drive time.** Most families arrive by car at 8 am. The number of young children within a 10-minute drive is probably closer to enrollment than the walkability score.
- **Institutions before raw land.** The parcel layer has 249 mostly flat school, church and institution parcels. A church with spare rooms and a big flat lot often already has the parking and a playground.
- **Newer flood studies.** The flood layer is the FEMA map, which lags behind events like the December 2025 records on Issaquah Creek. Near a creek, a moderate score deserves a closer look.
- **A ranked shortlist.** Set weights for risk, children nearby, drive time, parcel size and price, and get the top 25 parcels with a one-page sheet each.
- **A layer for the children.** Tree canopy, distance from highways for air and noise, and a park or trail within a walk for outdoor work.
- **Other counties.** The same method works anywhere with lidar and parcel records.

### Reference Files

Each opens on its own page.

- <a href="/refs/eastside-hazards" target="_blank" rel="noopener">Elevation, flood and landslide hazards</a>: the full research report, with sources.
- <a href="/refs/eastside-walkability" target="_blank" rel="noopener">Walkability, services and transit</a>: the full research report, with sources.
- <a href="/refs/eastside-growth-and-land" target="_blank" rel="noopener">Growth and flat land</a>: the tables behind the growth and parcel layers, the method and its limits.
- <a href="/refs/eastside-chat" target="_blank" rel="noopener">The full chat</a>: every message I sent and every reply Claude wrote while building this.
- <a href="/maps/eastside-sites/index.html" target="_blank" rel="noopener">The map on its own page</a>, full width.
