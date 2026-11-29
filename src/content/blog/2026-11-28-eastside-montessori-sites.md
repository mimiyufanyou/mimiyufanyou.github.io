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

### Reference Files

Each opens on its own page.

- <a href="/refs/eastside-hazards" target="_blank" rel="noopener">Elevation, flood and landslide hazards</a>: the full research report, with sources.
- <a href="/refs/eastside-walkability" target="_blank" rel="noopener">Walkability, services and transit</a>: the full research report, with sources.
- <a href="/refs/eastside-growth-and-land" target="_blank" rel="noopener">Growth and flat land</a>: the tables behind the growth and parcel layers, the method and its limits.
- <a href="/refs/eastside-chat" target="_blank" rel="noopener">The full chat</a>: every message I sent and every reply Claude wrote while building this.
- <a href="/maps/eastside-sites/index.html" target="_blank" rel="noopener">The map on its own page</a>, full width.
