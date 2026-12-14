# Agri-PV Optimizer

**[English](README.md)** · **[Türkçe](README.tr.md)** · **Deutsch**

Entscheidungsmotor und Simulationssoftware für **Agri-PV**-Systeme: Solarpaneele über einem Feld, auf dem weiter Pflanzen wachsen. Das System arbeitet mit echtem Standort, echtem Wetter und echten Stundenpreisen für Strom und entscheidet jede Stunde, in welchem Winkel die Paneele stehen sollen – indem es den Bedarf der Pflanze gegen den Wert des Stroms in genau dieser Stunde abwägt.

**Projektseite:** https://alicanarmttt.github.io/agri-pv-showcase/?lang=de · **Überblicksvideo (01:12):** https://alicanarmttt.github.io/agri-pv-showcase/video.html?lang=de · **Entwickler:** Alican Armut · [LinkedIn](https://www.linkedin.com/in/alicanarmut/)

> Dieses Repository ist das Schaufenster des Projekts: Es enthält die Projektseite (Türkisch, Englisch, Deutsch), diese technische Zusammenfassung und einige ausgewählte [Codebeispiele](code-samples/). Der Quellcode des Produkts (Python-Motor, Node-Server, React-Oberfläche) und der Kern des intelligenten Entscheidungsmotors liegen in einem privaten Repository. Über Architektur und Code spreche ich gern im Gespräch.

| Auf einen Blick | |
|---|---|
| **Meine Rolle** | Von Anfang bis Ende: Architektur, Simulationsmotor, Backend, Frontend, Tests |
| **Stack** | Python (FastAPI, pvlib, PCSE/WOFOST) · Node.js · React |
| **Status** | F&E. Simulation gegen PVGIS und einen veröffentlichten Versuch validiert; noch nicht im Feld erprobt |
| **Umfang** | rund 48 Tausend Codezeilen · über 1.200 automatisierte Tests |

### 1-Minuten-Techniküberblick (Video)

<p align="center">
  <a href="https://alicanarmttt.github.io/agri-pv-showcase/video.html?lang=de">
    <img src="assets/video-poster-de.jpg" alt="Agri-PV Optimizer — 1-Minuten-Techniküberblick ansehen" width="100%">
  </a>
</p>
<p align="center"><sub>Zum Abspielen anklicken (01:12 · deutsche Sprachausgabe).</sub></p>

<p align="center">
  <img src="assets/screenshots/live-field-light.webp" alt="Ansicht Live-Feld" width="49%">
  <img src="assets/screenshots/decision-engine.webp" alt="Ansicht Entscheidungsmotor: warum das Paneel in diesem Winkel steht" width="49%">
</p>
<p align="center"><sub>Die Bildschirmfotos zeigen die türkische Oberfläche der Software.</sub></p>

## Das Problem

Wächst unter den Paneelen eine Kultur, stehen zwei Ziele im Konflikt. Für Strom sollte das Paneel zur Sonne zeigen; die Pflanze braucht mal Schatten (heiß, starke Einstrahlung), mal Licht (kühl, bewölkt, hinter dem täglichen Lichtziel). Feste Regeln stören dieses Gleichgewicht entweder zulasten des Stroms oder zulasten der Pflanze.

Das Projekt erledigt zwei Aufgaben, und beide führen **denselben Code** aus:

1. **Simulation vor dem Verkauf:** Sieben Szenarien (feststehendes Paneel, nachgeführtes Paneel, feststehende Agri-PV, konventionelle Agri-PV, intelligente Agri-PV, Feld ohne Paneele, …) laufen auf demselben Feld bei demselben Wetter; berichtet werden Energie, Erlös, Ertrag und Wasser mit P50/P90 und Finanzkennzahlen.
2. **Live-Steuerung auf dem Feld:** Dieselbe Steuerkette (Daten → Sicherheit → Entscheidung → Winkel → Motor) ist dafür ausgelegt, einen echten Tracker zu steuern.

## Technische Entscheidungen

| Entscheidung | Begründung |
|---|---|
| **Drei Dienste:** Python-Motor, Node-Server, React-Oberfläche | Das ausgereifte Ökosystem für PV- und Pflanzenmodelle ist Python (`pvlib`, `PCSE`); viele Verbindungen und externe API-Zugriffe passen zu Node; eine häufig geänderte Oberfläche passt zu React. |
| **Python ist zustandslos und ohne Netzzugriff** | Der Zustand kommt mit der Anfrage und geht mit der Antwort zurück. Gleiche Eingabe ergibt gleiches Ergebnis; Tests und Nachvollziehbarkeit werden einfach. Nur Node holt externe Daten. |
| **Eine Schleife: Live-Takt, ein Tag und ein Datumsbereich führen denselben Code aus** | Die Entscheidung auf dem Feld und die simulierte Entscheidung für dieselbe Stunde können nicht auseinanderlaufen. Die Gleichheit „Live-Schritte = Batch-Lauf“ ist durch einen Test festgeschrieben. |
| **Das Anlagenschema ist eine einzige Quelle** (Pydantic, `extra="forbid"`, physikalische Grenzen) | Tippfehler und unmögliche Werte werden abgelehnt, bevor sie in die Berechnung gelangen. Node und React kopieren das Schema nicht, sie lesen es aus Python. |
| **Die Sicherheitssperre steht vor der Strategie** | Bei Sturm oder Datenverlust fährt das Paneel in die Parkstellung. Im Live-Betrieb fällt das System bei fehlenden Daten nie auf Demowerte zurück; ein Paneel wird nie mit erfundenen Daten bewegt. |
| **„Keine erfundenen Werte“** | Jeder physikalische Wert stammt aus einer Bibliothek, einem Datenblatt oder einer Veröffentlichung, die Quelle wird notiert; ist er nicht verifiziert, bleibt er `verified: false`. |
| **Das LLM entscheidet nicht** | KI wählt weder Winkel noch Modus und ist nie die Quelle einer Zahl. Ist sie abgeschaltet, funktioniert das Produkt vollständig. |

```mermaid
flowchart LR
    subgraph Daten["Externe Daten"]
        W["Open-Meteo · NASA POWER · PVGIS"]
        P["EPİAŞ Stundenpreis"]
    end
    subgraph Node["Node (hält den Zustand)"]
        I["Datenaufnahme · Live-Takt · Anlage"]
    end
    subgraph Py["Python-Motor (zustandslos)"]
        L["Eine Schleife<br/>Sicherheit → Entscheidung → Winkel → Motor"]
        F["pvlib: Sonne, Paneel, Verschattung"]
        C["WOFOST: Pflanzenzwilling · FAO-56: Wasser"]
    end
    UI["React-Oberfläche<br/>Live · Entscheidung · Analyse · Bericht"]
    W --> I
    P --> I
    I -->|"Anlage + Wetter + Zustand"| L
    L --> F
    L --> C
    L -->|"Zeile + neuer Zustand"| I
    I --> UI
```

## Der intelligente Entscheidungsmotor

Die Priorität des Landwirts ist die Pflanze: Der Motor hält die Pflanze über einem Schutzziel (zum Beispiel 90 % des Ertrags eines Referenzfeldes ohne Paneele) und maximiert dabei den Wert des Stroms (in türkischen Lira).

- **Stündliche Wahl:** Zu Beginn jeder Stunde wird unter den Kandidatenwinkeln (der Sonne folgen, Rückführung, Licht-Knickpunkt, Licht angleichen) derjenige mit dem höchsten Wert *Stromwert + λ × Kornbeitrag* gewählt.
- **λ (Schattenpreis des Lichts):** wird jede Nacht aus der Ertragsprojektion des digitalen Zwillings bis Saisonende neu abgeleitet. Liegt die Pflanze hinter ihrem Ziel, steigt λ und das Paneel lässt Licht durch; liegt sie davor, sinkt λ und das Paneel kehrt zur Stromerzeugung zurück.
- **Digitaler Zwilling:** Das Feld zwischen den Paneelen wird in 8 Streifen geteilt, Licht und Temperatur jedes Streifens werden getrennt berechnet, und die Pflanze wächst jeden Tag um einen WOFOST-Schritt. Der Motor fragt den Zwilling: „Wie hoch ist der Ertrag am Saisonende mit diesem Lichtanteil?“
- **Hitzebeschränkung und Rückfälle:** An heißen Tagen beschattet das Paneel die Pflanze. Fehlen Zwilling oder Vorhersage, schaltet der Motor nicht stillschweigend ab; er fällt auf eine einfache Regel zurück und markiert das in der Datenzeile.
- **Vorhersage:** Das künftige Wetter stammt aus archivierten Open-Meteo-Vorhersagen; in der Simulation weiß der Motor die Zukunft also nicht besser als in der Realität.

<p align="center">
  <img src="assets/screenshots/analysis1.webp" alt="Analyse: Vergleich der sieben Szenarien" width="49%">
  <img src="assets/screenshots/simulation-report.webp" alt="Simulationsbericht vor dem Verkauf" width="49%">
</p>

## Ergebnisse und Validierung

Ein repräsentatives Feld in Antalya (3,37-MWp-Beispielanlage, Winterweizen, echtes Stundenwetter 2005–2023), 18 Saisons, vier Verfahren unter gleichen Bedingungen:

| Verfahren | Strom (MWh/Jahr) | Ertrag (Median der 18 Saisons) |
|---|---|---|
| Intelligente Agri-PV | 6.145 | 91,9 % |
| Konventionelle Agri-PV | 5.633 | 92,0 % |
| Nachgeführtes Paneel + Pflanze | 6.792 | 73,1 % |
| Feststehendes Paneel + Pflanze | 6.005 | 63,4 % |

Bei gleichem Ertrag erzeugte der intelligente Motor **9,1 % mehr Strom** als konventionelle Agri-PV und erreichte das Ertragsziel in allen 18 Saisons. *Dies sind Simulationsergebnisse, keine Feldmessungen.*

- **PVGIS-Vergleich:** Der Jahresertrag eines feststehenden Paneels weicht um 1,8 % von der PVGIS-Berechnung der Europäischen Kommission ab (Akzeptanzgrenze im Test: 5 %).
- **Kärrbo-Nachbildung:** Ein veröffentlichter Agri-PV-Versuch (Tekie et al.) wird mit dem Modell nachgebildet.
- **Charakterisierungstest:** Die vollständige Ausgabe des Motors wird bitgenau mit einer Aufzeichnung verglichen; ein Refactoring kann das Verhalten nicht unbemerkt ändern. Ändert sich das Verhalten absichtlich, wird die Aufzeichnung samt Begründung erneuert.
- **Prüfbereich:** eine interne Seite, auf der das Modell mit unabhängigen Werkzeugen wie pvfactors verglichen und Abweichungen protokolliert werden. Gefundene Abweichungen (zum Beispiel die Vorderseiten-Einstrahlung beim nachgeführten Paneel) wurden nicht weggetunt, sondern stehen unter den Grenzen.

## Technologie

| Schicht | Eingesetzt |
|---|---|
| Physik- und Pflanzenmotor | Python, FastAPI, Pydantic v2, pvlib, PCSE (WOFOST), SciPy, NumPy, Pandas |
| Server | Node.js (ESM), Express, Socket.io, Zod, JWT (httpOnly-Cookie) |
| Oberfläche | React 18, Vite, Zustand, React Router, Recharts, Tailwind |
| Daten | Open-Meteo, PVGIS, NASA POWER, EPİAŞ Transparenzplattform |
| Tests | pytest, `node --test`, Vitest; Golden- und Charakterisierungsaufzeichnungen |

Umfang: rund 48 Tausend Codezeilen (inklusive Tests), **über 1.200 automatisierte Tests**, mehr als 480 Commits.

## Codebeispiele

Der Ordner [`code-samples/`](code-samples/) enthält einige kleine Ausschnitte aus dem privaten Repository: eine lauffähige **Sicherheitssperre** (Hagel, Wind, Datenverlust, mit strengem Pydantic-Schema und 9 Verhaltenstests), den **Charakterisierungstest (Golden-Test)** und zwei React-Komponenten. Der Kern des Entscheidungsmotors gehört nicht dazu.

## Ehrliche Grenzen

Dies ist ein Forschungs- und Entwicklungsprojekt, kein Produkt im Feldeinsatz.

- Die Ergebnisse sind Simulationen. Die meisten Pflanzenparameter stammen aus der Literatur und sind **nicht lokal kalibriert**; das Temperaturmodell unter den Paneelen ist nicht mit Feldmessungen validiert.
- Die Wetterdaten sind Modell- und Satellitendaten, keine Feldsensoren.
- Die Vorderseiten-Einstrahlung des nachgeführten Paneels fällt gegenüber pvfactors etwa 18 % niedriger aus; die Ursache (das Modell für diffuses Licht) ist bekannt und dokumentiert.
- Für Agrivoltaik gibt es in der Türkei keine Schwelle zum Schutz der Kulturen; die Ziele stammen aus externen Quellen wie Frankreich, Japan und DIN SPEC 91434.

## Was ich aus diesem Projekt gelernt habe

**Schwere Simulation auf einem zustandslosen Python-Motor ausführen**
- Python hält keinen Zustand und greift nicht auf das Netz zu: Der Zustand kommt mit der Anfrage. Derselbe Motor führt daher einen Live-Takt, einen Tag oder 18 Saisons mit identischem Code aus, und ein Test sichert die Gleichheit „Live-Schritte = Batch-Lauf“.
- Eine mehrjährige intelligente Analyse besteht aus 18 voneinander unabhängigen Saisons, die ich auf Worker-Prozesse verteilt habe. Worker = min(physische Kerne, freier Speicher ÷ 0,6 GB, manuelle Obergrenze); jeder Worker setzt seine BLAS/OpenMP-Threads auf 1, damit die Prozesse nicht um Kerne konkurrieren. Auf einem Desktop mit 6 Kernen sank die intelligente Analyse von 49 auf 11,8 Minuten und die einfachere Strategie von 3,6 auf 0,8 Minuten (etwa 4,2-fach, nicht 6-fach, weil jede Saison bei voller Kernauslastung etwa 30 % langsamer läuft).
- Ergebnisse werden unter einem Fingerabdruck aus Eingaben und Motorversion zwischengespeichert; eine identische Anfrage antwortet in unter 0,1 s. Lange Aufträge blockieren nicht: Der Server liefert eine Auftrags-ID, die Oberfläche fragt sie ab.
- Der parallele Lauf deckte auch einen echten Fehler auf (die Reihenfolge von jährlichem Zurücksetzen und Wertabfrage). Da sequenzielle und parallele Ergebnisse exakt übereinstimmen müssen, machte der Test aus einer stillen Abweichung einen fehlschlagenden Test, den ich beheben konnte.

**Strukturierte Ausgaben von LLMs erhalten und die Zahlen aus ihrer Hand halten**
- Für den Berichtstext sende ich einen strukturierten Prompt (ein Faktenverzeichnis und ein Antwortschema) und erhalte strukturiertes JSON zurück. Das Modell darf nur Platzhalter wie `{{delta.revenue_pct}}` schreiben; die Zahlen setzt der Code ein. Ein Validator weist jede Ziffer außerhalb eines Platzhalters und jeden unbekannten Schlüssel zurück, und der Bericht fällt dann auf eine deterministische Vorlage zurück. In vier echten Aufrufen gab es null Zahlenfehler; die einzige gefundene Art falscher Behauptung (ein erfundener Szenarioname) wurde durch eine deterministische Namensprüfung geschlossen.
- In einem früheren Versuch schlug ein kleines Modell bei der Wahl des Paneelmodus bei 41 °C „maximalen Ertrag“ vor. Deshalb wurde das LLM aus der Steuerung genommen: Winkel und Modi kommen nie von ihm, und bei abgeschaltetem LLM funktioniert das Produkt vollständig.

**KI-gestützte Entwicklung nachhaltig machen**
- Ich entwickle das Projekt mit KI-Coding-Assistenten, und diese Ordnung hält das verlässlich: eine versionierte `CLAUDE.md` (Invarianten, Token-Budget, wann anzuhalten und nachzufragen ist), Agenten mit getrennten Rollen (Programmierer, Testläufer, ein Prüfer für jeden Commit der Programmierer, vor großen Plänen ein F&E-Prüfer, für Physikfragen ein Ingenieur für erneuerbare Energien) und Agentenberichte, die vor der Verwendung verifiziert werden.
- Ein maßgebliches Dokument „So funktioniert es“, ein datiertes Entwicklungsprotokoll sowie Golden- und Charakterisierungstests. Zusammen erlauben sie mir zu belegen, dass ein großes KI-gestütztes Refactoring das Verhalten bewahrt hat.

**Eine Zahl belegen und ihre Grenze kennen**
- Eine Zahl, die „richtig aussieht“, mit unabhängigen Referenzen vergleichen (PVGIS, ein veröffentlichter Versuch, pvfactors), Abweichungen festhalten statt verbergen und Gemessenes strikt von Angenommenem trennen (`verified: false`).

## Wie es weitergeht

Das sind die Ziele, für die das Projekt begonnen wurde, und zugleich seine Zukunft:

- **Leistung:** Die intelligente Analyse über 18 Saisons dauert heute 11,8 Minuten. Profiling deutet auf etwa 8,5 Minuten mit leichteren Kopien des digitalen Zwillings, einem Cache für die Rückseiten-Einstrahlung und mehr Workern; nichts davon ist bisher umgesetzt.
- **Eine Datenbank:** Läufe und verarbeitete Daten liegen heute in lokalen Dateien. Eine Datenbank (PostgreSQL) soll den Verlauf bewahren und Läufe über die Zeit vergleichbar und reproduzierbar machen.
- **Ein gehostetes Backend:** das Backend auf einen Server verlegen, damit Demos und Projektpräsentationen ohne lokale Einrichtung laufen.
- **F&E zu Modellen und Nachführung:** schnellere Pflanzen- und Wetterberechnungen und neue Sonnennachführungsstrategien (ein Tagesplan im Voraus nach Stundenpreisen, modellprädiktive Regelung, Auslegungsstudien zu Reihenabstand und Höhe), danach lokale Kalibrierung mit Feldmessungen.

## Zur Projektseite

Die Projektseite ist eine statische Seite ohne Build-Schritt (HTML, CSS, GSAP, Lenis) in drei Sprachen (TR, EN, DE; die Sprache folgt dem Browser und lässt sich im Menü ändern). Sie wird über GitHub Pages vom Zweig `main` veröffentlicht. Entwicklungsnotizen zur Seite: [`docs/site-notlari.md`](docs/site-notlari.md) (Türkisch).

Datenquellen: Open-Meteo (CC BY 4.0), PVGIS (Europäische Kommission JRC), NASA POWER, EPİAŞ Transparenzplattform, Natural Earth (gemeinfrei). Zu den genannten Organisationen und Projekten besteht keine Partnerschaft und keine Billigung.
