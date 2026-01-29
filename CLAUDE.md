# CLAUDE.md – Budget Planner

## Projektkontext

Dieses Projekt ist ein persönlicher Budget- und Vermögensplaner.
Es ersetzt YNAB bewusst, ohne dessen Konzepte und Komplexität zu übernehmen.

Das System ist zielbasiert, manuell kontrolliert und transparent.
Es richtet sich im MVP an einen einzelnen Nutzer, ist aber architektonisch auf Multi-User-Nutzung ausgelegt.

---

## Nicht-Ziele (sehr wichtig)

Dieses Projekt ist:
- KEIN YNAB-Klon
- KEIN automatisches Budgetierungssystem
- KEIN Open-Banking-Produkt
- KEIN AI-getriebenes Analyse-Tool im MVP

---

## Technologischer Stack (fix)

- Next.js (App Router)
- React
- Tailwind CSS
- shadcn/ui
- Supabase (Auth + PostgreSQL)
- Recharts (Charts)
- PWA (installierbar)

Diese Entscheidungen dürfen **nicht** ohne explizite Anweisung geändert werden.

---

## Architekturprinzipien

- Mobile First
- Offline-first light
- Supabase ist die primäre Datenquelle
- Lokaler Cache dient nur der Offline-Erfassung
- Sync-Strategie: last write wins (MVP)

---

## Fachliche Grundregeln (nicht verhandelbar)

### Budgetierung
- Budgets sind Zielwerte
- Budgets sind nicht an vorhandenes Geld gebunden
- Keine „ready to assign“-Logik
- Keine Envelope-Systeme
- Negative Budgets sind erlaubt
- Überzüge sind erlaubt

### Transaktionen
- Jede Transaktion wird manuell erfasst
- Transaktionen sind die einzige Wahrheit
- Es gibt keine impliziten Status (cleared, uncleared, reconciled)

### Konten
- Alle Konten sind technisch identisch
- Es gibt keine Kontotypen (Debit, Kredit, Investment etc.)
- Bedeutung entsteht nur durch:
  - Namen
  - Parent-Child-Struktur
- Ordner-/Hierarchiestruktur ist vollständig benutzerdefiniert
- Unbegrenzte Verschachtelung ist erlaubt

### Kategorien
- Kategorien sind flach (keine Hierarchie im MVP)
- Sparziele sind normale Kategorien mit Zielwert

---

## UI- & UX-Grundsätze

- Dark Theme als Standard
- Klare, reduzierte Oberfläche
- Keine versteckten Automatismen
- Jede Zahl muss erklärbar sein
- Weniger UI > mehr Klarheit

---

## Arbeitsweise & Loops

- Eine Story = ein Loop
- Keine Mega-Stories
- Kein Scope-Creep
- Erst PRD lesen, dann Story, dann implementieren
- Wenn etwas nicht im PRD oder in der Story steht, wird es **nicht** gebaut

---

## Erweiterungen (nur später)

- Multi-User UI
- Open Banking
- Automatische Kategorisierung
- AI-Insights
- Warnungen & Forecasts

Diese Punkte sind **explizit nicht Teil des MVP**.