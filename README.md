# Agri-PV Optimizer

**English** · **[Türkçe](README.tr.md)** · **[Deutsch](README.de.md)**

A decision engine and simulation software for **Agri-PV** systems: solar panels above a field that keeps growing crops. It works with a real location, real weather and real hourly electricity prices, and decides at which angle the panels should stand every hour by weighing what the crop needs against what the electricity is worth at that moment.

**Project site:** https://alicanarmttt.github.io/agri-pv-showcase/?lang=en · **Developer:** Alican Armut · [LinkedIn](https://www.linkedin.com/in/alicanarmut/)

> This repository is the project's showcase: it holds the project site (Turkish, English, German), this technical summary and a few selected [code samples](code-samples/). The product's source code (Python engine, Node server, React interface) and the core of the smart decision engine live in a private repository. I am happy to walk through the architecture or the code in a conversation.

<p align="center">
  <img src="assets/screenshots/live-field-light.webp" alt="Live Field screen" width="49%">
  <img src="assets/screenshots/decision-engine.webp" alt="Decision Engine screen: why the panel is at this angle" width="49%">
</p>
<p align="center"><sub>The screenshots show the software's Turkish interface.</sub></p>

## The problem

When a crop grows under the panels, two goals conflict. For electricity the panel should face the sun; the crop sometimes needs shade (hot, intense radiation) and sometimes light (cool, cloudy, behind its daily light target). Fixed rules break this balance either against the electricity or against the crop.

The project does two jobs, and both run the **same code**:

1. **Pre-sales simulation:** it runs seven scenarios (fixed panel, sun-tracking panel, fixed Agri-PV, conventional Agri-PV, smart Agri-PV, field without panels, …) on the same field in the same weather, and reports energy, revenue, crop and water with P50/P90 and financial metrics.
2. **Live control in the field:** the same control chain (data → safety → decision → angle → motor) is designed to drive a real tracker.

## Engineering decisions

| Decision | Why |
|---|---|
| **Three services:** Python engine, Node server, React interface | The mature ecosystem for PV and crop models is Python (`pvlib`, `PCSE`); many connections and external API traffic suit Node; a frequently changing UI suits React. |
| **Python is stateless and has no network access** | State comes in with the request and goes back with the response. The same input gives the same result, which makes testing and reproduction easy. Only Node fetches external data. |
| **One loop: a live tick, one day and a date range run the same code** | The decision seen in the field and the decision simulated for the same hour cannot diverge. The "live steps = batch run" equality is locked by a test. |
| **The installation schema is a single source** (Pydantic, `extra="forbid"`, physical bounds) | Typos and impossible values are rejected before they reach the calculation. Node and React do not copy the schema; they read it from Python. |
| **The safety interlock sits in front of the strategy** | In a storm or on data loss the panel parks. In live mode, missing data never falls back to demo values; a panel is never driven with fake data. |
| **"No invented values"** | Every physical value comes from a library, a datasheet or a publication, with its source written down; if it is not verified it stays `verified: false`. |
| **The LLM does not decide** | AI never picks an angle or a mode and is never the source of a number. With it switched off the product works completely. |

```mermaid
flowchart LR
    subgraph Data["External data"]
        W["Open-Meteo · NASA POWER · PVGIS"]
        P["EPİAŞ hourly price"]
    end
    subgraph Node["Node (holds state)"]
        I["Data intake · live tick · installation"]
    end
    subgraph Py["Python engine (stateless)"]
        L["One loop<br/>safety → decision → angle → motor"]
        F["pvlib: sun, panel, shading"]
        C["WOFOST: crop twin · FAO-56: water"]
    end
    UI["React interface<br/>Live · Decision · Analysis · Report"]
    W --> I
    P --> I
    I -->|"installation + weather + state"| L
    L --> F
    L --> C
    L -->|"row + new state"| I
    I --> UI
```

## The smart decision engine

The farmer's priority is the crop: the engine keeps the crop above a protection target (for example 90% of the yield of a reference field without panels) while maximising the TL value of the electricity.

- **Hourly choice:** at the start of every hour, among candidate angles (follow the sun, backtrack, light knee point, match light) the one with the highest *TL + λ × grain contribution* score is chosen.
- **λ (the shadow price of light):** re-derived every night from the digital twin's end-of-season yield projection. If the crop is behind its target, λ rises and the panel leaves light; if it is ahead, λ falls and the panel returns to producing electricity.
- **Digital twin:** the field between the panels is split into 8 strips, the light and temperature of every strip are computed separately, and the crop grows one WOFOST step each day. The engine asks the twin: "with this share of light, what is the end-of-season yield?"
- **Heat constraint and fallbacks:** on a hot day the panel shades the crop. If the twin or a forecast is missing, the engine does not switch off silently; it falls back to a simple rule and flags it in the data row.
- **Forecast:** future weather comes from Open-Meteo's archived forecasts, so in simulation the engine does not know the future better than it would in reality.

<p align="center">
  <img src="assets/screenshots/analysis.webp" alt="Analysis: comparison of the seven scenarios" width="49%">
  <img src="assets/screenshots/simulation-report.webp" alt="Pre-sales simulation report" width="49%">
</p>

## Results and validation

A representative field in Antalya (3.37 MWp example installation, winter wheat, real hourly weather 2005–2023), 18 seasons, four methods under identical conditions:

| Method | Electricity (MWh/year) | Crop yield (median of 18 seasons) |
|---|---|---|
| Smart Agri-PV | 6,145 | 91.9% |
| Conventional Agri-PV | 5,633 | 92.0% |
| Sun-tracking panel + crop | 6,792 | 73.1% |
| Fixed panel + crop | 6,005 | 63.4% |

At the same crop yield, the smart engine produced **9.1% more electricity** than conventional Agri-PV and met the crop target in all 18 seasons. *These are simulation results, not field measurements.*

- **PVGIS comparison:** the annual yield of a fixed panel deviates by 1.8% from the European Commission's PVGIS calculation (acceptance limit in the test: 5%).
- **Kärrbo replication:** a published Agri-PV experiment (Tekie et al.) is reproduced with the model.
- **Characterization test:** the engine's full output is compared with a recording bit for bit; a refactor cannot change behaviour unnoticed. If behaviour is changed on purpose, the recording is renewed together with the reason.
- **Audit area:** an internal page where the model is compared with independent tools such as pvfactors and deviations are recorded. Deviations that were found (for example front-side irradiance of the tracking panel) were not tuned away; they are listed under limits.

## Technology

| Layer | Used |
|---|---|
| Physics and crop engine | Python, FastAPI, Pydantic v2, pvlib, PCSE (WOFOST), SciPy, NumPy, Pandas |
| Server | Node.js (ESM), Express, Socket.io, Zod, JWT (httpOnly cookie) |
| Interface | React 18, Vite, Zustand, React Router, Recharts, Tailwind |
| Data | Open-Meteo, PVGIS, NASA POWER, EPİAŞ Transparency Platform |
| Tests | pytest, `node --test`, Vitest; golden and characterization recordings |

Scale: about 48 thousand lines of code (tests included), **over 1,200 automated tests**, more than 480 commits.

## Code samples

The [`code-samples/`](code-samples/) folder holds a few small pieces from the private repository: a runnable **safety interlock** (hail, wind, data loss, with a strict Pydantic schema and 9 behaviour tests), the **characterization (golden) test** and two React components. The core of the decision engine is not part of them.

## Honest limits

This is a research and development project, not a product running in the field.

- The results are simulations. Most crop parameters come from literature and are **not calibrated locally**; the temperature model under the panels is not validated against field measurements.
- The weather data is model and satellite data, not field sensors.
- The front-side irradiance of the tracking panel comes out about 18% lower than pvfactors; the cause (the diffuse-light model) is known and recorded.
- Türkiye has no crop-protection threshold for agrivoltaics; the targets are taken from external sources such as France, Japan and DIN SPEC 91434.

## What I learned from this project

- Binding physical models to a software contract: a stateless service, a single-source schema, reproducible runs.
- Proving that a number that "looks right" is right: comparison with independent references, golden and characterization tests, recording a deviation instead of hiding it.
- Keeping decision logic explainable: every angle decision is recorded with a reason and its alternatives.
- Building a product while knowing its limits: keeping what was measured and what was assumed strictly apart.

## About the site

The project site is a static page with no build step (HTML, CSS, GSAP, Lenis), available in three languages (TR, EN, DE; the language follows the browser and can be changed in the menu). It is published on GitHub Pages from the `main` branch. Site development notes: [`docs/site-notlari.md`](docs/site-notlari.md) (Turkish).

Data attribution: Open-Meteo (CC BY 4.0), PVGIS (European Commission JRC), NASA POWER, EPİAŞ Transparency Platform, Natural Earth (public domain). There is no partnership or endorsement with the organisations and projects mentioned.
