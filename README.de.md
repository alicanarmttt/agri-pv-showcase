# Agri-PV Optimizer

**[English](README.md)** · **[Türkçe](README.tr.md)** · **Deutsch**

Entscheidungsmotor und Simulationssoftware für **Agri-PV**-Systeme: Solarpaneele über einem Feld, auf dem weiter Pflanzen wachsen. Das System arbeitet mit echtem Standort, echtem Wetter und echten Stundenpreisen für Strom und entscheidet jede Stunde, in welchem Winkel die Paneele stehen sollen – indem es den Bedarf der Pflanze gegen den Wert des Stroms in genau dieser Stunde abwägt.

**Projektseite:** https://alicanarmttt.github.io/agri-pv-showcase/?lang=de · **Entwickler:** Alican Armut · [LinkedIn](https://www.linkedin.com/in/alicanarmut/)

> Dieses Repository ist das Schaufenster des Projekts: Es enthält die Projektseite (Türkisch, Englisch, Deutsch), diese technische Zusammenfassung und einige ausgewählte [Codebeispiele](code-samples/). Der Quellcode des Produkts (Python-Motor, Node-Server, React-Oberfläche) und der Kern des intelligenten Entscheidungsmotors liegen in einem privaten Repository. Über Architektur und Code spreche ich gern im Gespräch.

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

Die Priorität des Landwirts ist die Pflanze: Der Motor hält die Pflanze über einem Schutzziel (zum Beispiel 90 % des Ertrags eines Referenzfeldes ohne Paneele) und maximiert dabei den TL-Wert des Stroms.

- **Stündliche Wahl:** Zu Beginn jeder Stunde wird unter den Kandidatenwinkeln (der Sonne folgen, Rückführung, Licht-Knickpunkt, Licht angleichen) derjenige mit dem höchsten Wert *TL + λ × Kornbeitrag* gewählt.
- **λ (Schattenpreis des Lichts):** wird jede Nacht aus der Ertragsprojektion des digitalen Zwillings bis Saisonende neu abgeleitet. Liegt die Pflanze hinter ihrem Ziel, steigt λ und das Paneel lässt Licht durch; liegt sie davor, sinkt λ und das Paneel kehrt zur Stromerzeugung zurück.
- **Digitaler Zwilling:** Das Feld zwischen den Paneelen wird in 8 Streifen geteilt, Licht und Temperatur jedes Streifens werden getrennt berechnet, und die Pflanze wächst jeden Tag um einen WOFOST-Schritt. Der Motor fragt den Zwilling: „Wie hoch ist der Ertrag am Saisonende mit diesem Lichtanteil?“
- **Hitzebeschränkung und Rückfälle:** An heißen Tagen beschattet das Paneel die Pflanze. Fehlen Zwilling oder Vorhersage, schaltet der Motor nicht stillschweigend ab; er fällt auf eine einfache Regel zurück und markiert das in der Datenzeile.
- **Vorhersage:** Das künftige Wetter stammt aus archivierten Open-Meteo-Vorhersagen; in der Simulation weiß der Motor die Zukunft also nicht besser als in der Realität.

<p align="center">
  <img src="assets/screenshots/analysis.webp" alt="Analyse: Vergleich der sieben Szenarien" width="49%">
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

- Physikalische Modelle an einen Softwarevertrag zu binden: zustandsloser Dienst, Schema als einzige Quelle, reproduzierbare Läufe.
- Zu beweisen, dass eine Zahl, die „richtig aussieht“, richtig ist: Vergleich mit unabhängigen Referenzen, Golden- und Charakterisierungstests, Abweichungen festhalten statt verbergen.
- Entscheidungslogik erklärbar zu halten: Jede Winkelentscheidung wird mit Begründung und Alternativen aufgezeichnet.
- Ein Produkt mit Wissen um seine Grenzen zu bauen: Gemessenes und Angenommenes strikt getrennt zu halten.

## Zur Projektseite

Die Projektseite ist eine statische Seite ohne Build-Schritt (HTML, CSS, GSAP, Lenis) in drei Sprachen (TR, EN, DE; die Sprache folgt dem Browser und lässt sich im Menü ändern). Sie wird über GitHub Pages vom Zweig `main` veröffentlicht. Entwicklungsnotizen zur Seite: [`docs/site-notlari.md`](docs/site-notlari.md) (Türkisch).

Datenquellen: Open-Meteo (CC BY 4.0), PVGIS (Europäische Kommission JRC), NASA POWER, EPİAŞ Transparenzplattform, Natural Earth (gemeinfrei). Zu den genannten Organisationen und Projekten besteht keine Partnerschaft und keine Billigung.
