# PRD – Budget Planner

## 1. Produktziel

Der Budget Planner ist eine persönliche Budget- und Vermögensübersichts-Webapp.
Er ersetzt YNAB, verzichtet bewusst auf dessen Konzepte („ready to assign“, „cleared/uncleared“, „reconcile“) und setzt stattdessen auf eine einfache, zielbasierte Budgetierung.

Das Produkt richtet sich primär an eine Einzelperson (MVP), ist aber architektonisch von Anfang an auf Multi-User- und Familien-Nutzung ausgelegt.

Ziel ist es, jede Transaktion manuell zu erfassen, Budgets pro frei definierter Lohnperiode zu setzen und jederzeit einen klaren Überblick über Ausgaben, Vermögen und Sparziele zu haben.

---

## 2. Kernprinzipien (nicht verhandelbar)

- Keine YNAB-Logik
- Keine „Ready to assign“-Mechanik
- Keine Reconcile-Flows
- Budget = Zielwert, nicht verfügbares Geld
- Transaktionen sind die einzige Wahrheit
- Frei definierbare Budgetperioden (z. B. 26.01–25.02)
- Alle Konten sind technisch gleich
- Ordner-/Parent-Child-Logik für Konten ist vollständig benutzerdefiniert
- Offline-Erfassung und -Bearbeitung möglich
- Mobile First, Desktop vollwertig
- Dark Theme als Standard
- Manuelle Kontrolle > Automatisierung

---

## 3. Scope

### 3.1 Im MVP enthalten

- Auth (Supabase)
- Kontenverwaltung (Parent / Child frei definierbar)
- Transaktionen erfassen, bearbeiten, löschen
- Kategorien verwalten (Popup/Modal)
- Budgets pro Kategorie und Periode
- Frei definierbare Lohn-/Budgetperioden
- Sparziele über Kategorien mit Zielwert
- Vermögensübersicht (Aggregation aller Konten)
- Historische Daten (keine Monatsbeschränkung)
- Offline-Erfassung + späterer Sync
- YNAB CSV-Import
- Installierbare Web App (PWA)

### 3.2 Explizit nicht im MVP

- Open Banking / Plaid
- Automatische Transaktionsimporte
- AI-Insights
- Reconcile- oder Status-Flags
- Datenexport
- Zusätzliche Sicherheitslayer (PIN etc.)
- Admin- oder Rollen-UI für Multi-User

---

## 4. Nutzer & Nutzung

- Start: Single User
- Vision: Multi-User / Familie
- Nutzung: mehrmals täglich
- Jede finanzielle Bewegung wird erfasst
- Mobile Nutzung priorisiert

---

## 5. Datenmodell (konzeptionell)

### users
- id
- email
- created_at

### accounts
- id
- owner_id
- name
- parent_id (nullable)
- created_at

> Alle Konten sind technisch identisch.
> Bedeutung entsteht ausschliesslich durch Name und Parent-Child-Struktur.

### categories
- id
- owner_id
- name
- created_at

### transactions
- id
- owner_id
- account_id
- category_id
- date
- payee
- inflow
- outflow
- note (nullable)
- created_at

### budgets
- id
- owner_id
- category_id
- period_start
- period_end
- target_amount

---

## 6. Budget-Logik

- Budgets gelten pro Kategorie und Periode
- Perioden sind frei definierbar (nicht zwingend Kalendermonate)
- Negative Budgets sind erlaubt
- Überziehen von Budgets ist erlaubt
- Einkommen wird manuell als Inflow erfasst
- Es gibt keine automatische Verteilung von Geld

---

## 7. Sparziele

- Sparziele sind normale Kategorien mit Zielwert
- Fortschritt ergibt sich aus Transaktionen
- Keine Spezialkonten oder separaten Mechaniken

---

## 8. Offline-Verhalten

- Offline:
  - Konten, Kategorien, Budgets, Transaktionen editierbar
- Daten werden lokal zwischengespeichert
- Sync bei Online-Verbindung
- Konfliktlösung: last write wins (MVP)

---

## 9. User Flows (vereinfacht)

- Konto erstellen → optional Parent wählen → speichern
- Kategorie erstellen/ändern → sofort verfügbar
- Transaktion erfassen → Konto + Kategorie wählen → speichern
- Budgetperiode definieren → Budgets setzen
- Offline erfassen → automatisch synchronisieren bei Online

---

## 10. Erfolgskriterium (MVP)

Der MVP ist erfolgreich, wenn der Nutzer:
- seine eigene Lohnperiode definieren kann
- jede Transaktion schnell erfassen kann
- Budgets als Ziele setzen kann
- Über- und Unterschreitungen klar sieht
- einen Vermögensüberblick erhält
- ohne YNAB-Komplexität auskommt

---

## 11. UX- & Navigationsanforderungen (Ergänzung)

Die App muss sich für den Nutzer wie ein zusammenhängendes System anfühlen, nicht wie einzelne isolierte Seiten.

### Navigation
- Eine globale Navigation ist Pflicht
- Der Nutzer muss jederzeit erkennen:
  - wo er sich befindet
  - wie er zu anderen Hauptbereichen gelangt
- Navigation ist auf allen geschützten Seiten sichtbar
- Desktop und Mobile dürfen unterschiedliche Navigationsmuster verwenden

### Desktop UX
- Desktop ist kein hochskalierter Mobile-Screen
- Zentrale Aktionen (z. B. „Add Transaction“) müssen klar sichtbar und leicht erreichbar sein
- Lineare Listen ohne Struktur sind zu vermeiden
- Dashboard soll ein strukturiertes Layout haben (z. B. Grid statt Einspalte)

### Mobile UX
- Schnelle Erfassung hat Priorität
- Zentrale Aktion zum Hinzufügen von Transaktionen muss jederzeit erreichbar sein
- Mobile UX darf sich von Desktop UX unterscheiden, solange Funktionalität gleich bleibt

### Budget UX
- Perioden-Navigation muss vorwärts und rückwärts möglich sein
- UX darf keine Sackgassen enthalten (z. B. nur rückwärts navigierbar)

Diese Punkte betreffen ausschliesslich UX und Interaktion.
Das zugrunde liegende Datenmodell und die Business-Logik bleiben unverändert.