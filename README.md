<div align="center">

# 🧾 HISORA
### 100% Offline Standalone Desktop & Web Invoice Management System
### *Vollständiges, autarkes Desktop- und Web-Rechnungssystem für 100% Offline-Betrieb*

<br/>

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-data%2Fapp.db-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://sqlite.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tauri](https://img.shields.io/badge/Tauri-Desktop-FFC131?style=for-the-badge&logo=tauri&logoColor=black)](https://tauri.app/)
[![PDFKit](https://img.shields.io/badge/PDF_Engine-DIN_5008-DC2626?style=for-the-badge&logo=adobeacrobatreader&logoColor=white)](https://pdfkit.org/)
[![Privacy](https://img.shields.io/badge/Security-100%25_Offline_Localhost-10B981?style=for-the-badge&logo=shield&logoColor=white)](#-security--privacy)

<br/>

<table align="center">
  <tr>
    <td align="center" width="300">
      <a href="#-english">
        <img src="https://img.shields.io/badge/Language-English%20%F0%9F%87%AC%F0%9F%87%A7-2563EB?style=for-the-badge&logo=readme&logoColor=white" alt="English" /><br/>
        <b>Switch to English Documentation</b>
      </a>
    </td>
    <td align="center" width="300">
      <a href="#-deutsch">
        <img src="https://img.shields.io/badge/Sprache-Deutsch%20%F0%9F%87%A9%F0%9F%87%AA-059669?style=for-the-badge&logo=readme&logoColor=white" alt="Deutsch" /><br/>
        <b>Zur deutschen Dokumentation wechseln</b>
      </a>
    </td>
  </tr>
</table>

</div>

---

<a name="english"></a>
## 🇬🇧 English

<details open>
<summary><b>Click to expand / collapse English documentation</b></summary>

<br/>

### 🌟 Overview

**HISORA** is an ultra-fast, privacy-first, fully autonomous **100% Offline Invoice Management and Invoicing System** (Desktop Application & Web Interface). Designed for small businesses, freelancers, craftspeople, and enterprises who require high-speed billing, legal DIN 5008 compliance, and total data independence without reliance on internet connections or third-party cloud servers.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             HISORA ARCHITECTURE                             │
│                                                                             │
│  ┌───────────────────────┐                 ┌─────────────────────────────┐  │
│  │   React + Vite UI     │ <─────────────> │  Node.js + Express Server   │  │
│  │  (Tailwind, Lucide,   │   REST API      │  (Prisma ORM, SQLite DB,    │  │
│  │   i18n 28 languages)  │  127.0.0.1:3001 │   PDFKit DIN 5008 Engine)   │  │
│  └───────────────────────┘                 └─────────────────────────────┘  │
│             │                                             │                 │
│             ▼                                             ▼                 │
│  ┌───────────────────────┐                 ┌─────────────────────────────┐  │
│  │  Windows Tray / Tauri │                 │  Local Filesystem Storage   │  │
│  │  (C# Launcher / Tray) │                 │  (data/app.db, invoices/)   │  │
│  └───────────────────────┘                 └─────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### 🚀 Key Features

<table>
  <tr>
    <th width="30%">Feature</th>
    <th width="70%">Description</th>
  </tr>
  <tr>
    <td><b>⚡ Express Fast Parser</b></td>
    <td>Instant multi-line text parser for items. Type <code>item name xQty Price VAT%;</code> (e.g. <code>white candy x6 5,99 7; nails x1 14,12 19;</code>) to extract quantities, prices, descriptions, and tax brackets automatically in under 5 seconds.</td>
  </tr>
  <tr>
    <td><b>🖨️ DIN 5008 PDF Engine</b></td>
    <td>Server-side pixel-perfect vector PDF generation with <b>PDFKit</b>: standard window envelope address fields, 87mm & 210mm folding marks, 148.5mm punch mark, custom logo embedding, 4-column legal footer, and multi-page pagination.</td>
  </tr>
  <tr>
    <td><b>🔢 Smart Numbering</b></td>
    <td>Automated sequential invoice numbers conforming to <code>DDMMYYXXX</code> (e.g. <code>200826001</code>) with duplicate protection and customizable prefix/sequence counter.</td>
  </tr>
  <tr>
    <td><b>💶 Cent-Accurate Math</b></td>
    <td>Powered by <code>decimal.js</code> to eliminate floating-point rounding errors. Supports standard 19%, reduced 7%, 0%, Tax-Exempt (§ 4 UStG), Reverse Charge (§ 13b UStG), Intra-Community EU Deliveries, and Third-Country Exports.</td>
  </tr>
  <tr>
    <td><b>📊 Real-Time Dashboard</b></td>
    <td>Instant financial statistics: Paid revenue, open receivables, overdue balances, item sales statistics, and quick action logs.</td>
  </tr>
  <tr>
    <td><b>📥 DATEV & Agenda SKR03 Export</b></td>
    <td>Export accounting batches formatted in DATEV-compliant SKR03 CSV format (Accounts 10000/1400, 8400, 8300, 8120, 8125, 8338) with UTF-8 BOM encoding for Excel.</td>
  </tr>
  <tr>
    <td><b>💾 1-Click Disaster Recovery</b></td>
    <td>Export and restore full encrypted/structured JSON backups (<code>hisora_backup_YYYY-MM-DD.json</code>) directly from the settings panel.</td>
  </tr>
  <tr>
    <td><b>🌐 28 Languages</b></td>
    <td>Supports all 24 European Union official languages plus Turkish, Russian, Tajik, Arabic (RTL), Ukrainian, and Chinese.</td>
  </tr>
  <tr>
    <td><b>💻 100% Portable Mode</b></td>
    <td>Zero installation required. Bundles a self-contained portable Node.js runtime (<code>bin/node.exe</code>) and SQLite database (<code>data/app.db</code>). Run directly from a USB stick on any Windows PC.</td>
  </tr>
  <tr>
    <td><b>🎨 Dark & Light Modes</b></td>
    <td>Sleek modern theme switcher accessible via the navigation bar.</td>
  </tr>
</table>

---

### 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | **React 18 + TypeScript** | Reactive component system with DIN 5008 live preview & status badges |
| **Styling** | **Tailwind CSS** | Modern, responsive design system with dark/light mode support |
| **Build Tool** | **Vite 5** | High-performance bundling and Instant Hot Module Replacement (HMR) |
| **Backend Server** | **Node.js + Express** | High-throughput local REST API & static server bound strictly to localhost |
| **Database** | **SQLite (`data/app.db`)** | Zero-configuration, zero-dependency, transactional relational storage |
| **ORM** | **Prisma ORM (v5)** | Type-safe queries, automatic schema migrations, and database seeding |
| **Desktop Executable** | **C# Windows Launcher / Tauri** | Lightweight tray launcher with single-click start and browser app window |
| **PDF Generation** | **PDFKit & @react-pdf/renderer** | Server-side vector PDF rendering and client-side live print preview |
| **Validation** | **Zod** | End-to-end schema validation for invoices, customers, items, and settings |
| **Arithmetic** | **decimal.js** | Exact arbitrary-precision financial decimal computations |

---

### 📦 Quick Start & Installation

#### Prerequisites
- **Node.js 18+ / 20+ LTS** (or use the included portable launcher)
- **npm** or **yarn**

#### 1. Clone & Install Dependencies
```bash
git clone https://github.com/cybertajik/Hisora.git
cd Hisora
npm install
```

#### 2. Initialize Database & Seed Demo Data
```bash
npm run db:setup
```
*This command generates the Prisma client, creates the SQLite file in `data/app.db`, and executes schema migrations.*

#### 3. Run Development Server
```bash
npm run dev
```
- **Backend API**: `http://localhost:3001`
- **Frontend App**: `http://localhost:5173`

#### 4. Run Production Build (Offline Standalone Mode)
```bash
npm run build
npm start
```
*Compiles the React application into `dist/` and runs the integrated Express server on [http://localhost:3001](http://localhost:3001).*

#### 5. Build Desktop Windows Executable (Tauri)
```bash
npm run tauri:build
```

---

### 📁 Project Structure

```
Hisora/
├── bin/                      # Portable Node.js binaries for zero-install USB portability
├── data/                     # SQLite database files (app.db)
├── invoices/                 # Auto-generated DIN 5008 PDF invoices
├── backups/                  # Automated & manual JSON database backups
├── assets/                   # Company branding & uploaded logos
├── prisma/
│   ├── schema.prisma         # Database schema definitions
│   └── seed.ts               # Default configuration & sample data seed
├── server/
│   ├── index.ts              # Express server entry point & security headers
│   ├── routes/               # Modular REST endpoints (customers, invoices, products, etc.)
│   ├── services/             # PDFKit generator, DATEV SKR03 exporter & backup engines
│   └── validation/           # Zod validation schemas
├── src/
│   ├── components/           # UI views (Dashboard, Invoices, Customers, Items, Onboarding)
│   ├── lib/                  # i18n translation tables (28 languages), API client, theme engine
│   └── types/                # TypeScript interfaces & types
├── Launcher.cs               # C# Windows Tray Launcher source
├── Hisora-Rechnung.exe       # 1-Click Windows Launcher executable
└── package.json              # Project scripts & dependencies
```

---

### 🔒 Security & Privacy

- 🛡️ **Localhost Binding Only**: Backend is strictly bound to `127.0.0.1` — never exposed to external networks.
- 🚫 **No Cloud / No Telemetry**: Zero tracking, zero external API calls, 100% of data remains on your physical drive.
- ⚡ **Strict CORS & Input Sanitization**: Controlled origin verification and strict **Zod** schema validation.
- 💉 **SQL Injection Proof**: Parameterized database queries handled by **Prisma ORM**.
- 🖼️ **Asset Verification**: Server-side binary magic-byte validation for uploaded logo files (max 5 MB).

<br/>

<div align="right">
  <a href="#-hisora">⬆ Back to Top</a> | <a href="#-deutsch">🇩🇪 Switch to German</a>
</div>

</details>

---

<a name="deutsch"></a>
## 🇩🇪 Deutsch

<details open>
<summary><b>Klicken zum Ein- / Ausklappen der deutschen Dokumentation</b></summary>

<br/>

### 🌟 Übersicht

**HISORA** ist ein vollständiges, autarkes und extrem schnelles **100% Offline Desktop- & Web-Rechnungssystem**. Speziell entwickelt für Einzelunternehmer, Handwerker, Dienstleister und den Mittelstand, die höchste Ansprüche an Datenschutz, Geschwindigkeit, GoBD- und DIN 5008-Konformität stellen – ganz ohne Cloud-Abhängigkeit oder laufende Serverkosten.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              HISORA ARCHITEKTUR                             │
│                                                                             │
│  ┌───────────────────────┐                 ┌─────────────────────────────┐  │
│  │   React + Vite UI     │ <─────────────> │  Node.js + Express Server   │  │
│  │  (Tailwind, Lucide,   │   REST API      │  (Prisma ORM, SQLite DB,    │  │
│  │   i18n 28 Sprachen)   │  127.0.0.1:3001 │   PDFKit DIN 5008 Engine)   │  │
│  └───────────────────────┘                 └─────────────────────────────┘  │
│             │                                             │                 │
│             ▼                                             ▼                 │
│  ┌───────────────────────┐                 ┌─────────────────────────────┐  │
│  │  Windows Tray / Tauri │                 │  Lokale Dateispeicherung    │  │
│  │  (C# Starter / Tray)  │                 │  (data/app.db, invoices/)   │  │
│  └───────────────────────┘                 └─────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### 🚀 Kernfunktionen

<table>
  <tr>
    <th width="30%">Funktion</th>
    <th width="70%">Beschreibung</th>
  </tr>
  <tr>
    <td><b>⚡ Express-Schnellerfassung</b></td>
    <td>Freitext-Schnellerfassung für Rechnungspositionen: <code>[Artikel] x[Menge] [Preis] [MwSt%];</code> (z.B. <code>Kaffee x5 4,50 19; Brötchen x10 0,60 7;</code>). Erkennt automatisch Mengen, Beschreibungen, Preise und Steuersätze in Sekundenschnelle.</td>
  </tr>
  <tr>
    <td><b>🖨️ DIN 5008 PDF-Engine</b></td>
    <td>Vektorgenaue PDF-Generierung via <b>PDFKit</b>: Normgerechtes Anschriftfeld für Fensterbriefumschläge, DIN-Faltmarken (87mm / 210mm), Lochmarke (148,5mm), Firmenlogo-Einbindung, 4-spaltige Fußzeile und fortlaufende Seitennummerierung.</td>
  </tr>
  <tr>
    <td><b>🔢 Automatische Rechnungsnummern</b></td>
    <td>Fortlaufende Nummernkreise nach Schema <code>DDMMYYXXX</code> (z.B. <code>200826001</code>) mit Duplikatschutz und anpassbaren Präfixen.</td>
  </tr>
  <tr>
    <td><b>💶 Exakte Cent-Berechnung</b></td>
    <td>Präzisionsarithmetik mit <code>decimal.js</code> (keine Fließkomma-Rundungsfehler). Unterstützt 19% Regelsteuer, 7% ermäßigt, 0%, Steuerbefreiung (§ 4 UStG), Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge § 13b UStG), Innergemeinschaftliche Lieferungen und Drittland-Exporte.</td>
  </tr>
  <tr>
    <td><b>📊 Live-Dashboard</b></td>
    <td>Finanzstatistiken in Echtzeit: Bezahlte Umsätze, offene Forderungen, überfällige Rechnungen und Aktivitätsprotokoll.</td>
  </tr>
  <tr>
    <td><b>📥 DATEV & Agenda SKR03 Export</b></td>
    <td>Buchungsstapel-Export im standardisierten SKR03 CSV-Format (Konten 10000/1400, 8400, 8300, 8120, 8125, 8338) mit Semikolon-Trennung und UTF-8 BOM für fehlerfreie Umlaute in Excel.</td>
  </tr>
  <tr>
    <td><b>💾 1-Klick Datensicherung</b></td>
    <td>Vollständige JSON-Datenbanksicherungen (<code>hisora_backup_YYYY-MM-DD.json</code>) mit 1-Klick-Wiederherstellung im Einstellungsmenü.</td>
  </tr>
  <tr>
    <td><b>🌐 28 Sprachen</b></td>
    <td>Umfassende Mehrsprachigkeit mit 24 EU-Amtssprachen sowie Türkisch, Russisch, Tadschikisch, Arabisch (RTL), Ukrainisch und Chinesisch.</td>
  </tr>
  <tr>
    <td><b>💻 100% Portabler Betrieb</b></td>
    <td>Keine Installation notwendig. Durch mitgelieferte portable Node.js-Laufzeit (<code>bin/node.exe</code>) und dateibasierte SQLite-Datenbank (<code>data/app.db</code>) direkt vom USB-Stick auf jedem Windows-PC lauffähig.</td>
  </tr>
  <tr>
    <td><b>🎨 Dark & Bright Mode</b></td>
    <td>Augenschonender Hell-/Dunkelmodus, bequem umschaltbar in der Navigationsleiste.</td>
  </tr>
</table>

---

### 🛠️ Technologie-Stack

| Komponente | Technologie | Zweck |
| :--- | :--- | :--- |
| **Application UI** | **React 18 + TypeScript** | Reaktive Benutzeroberfläche mit DIN 5008 Live-Vorschau & Status-Badges |
| **Styling & Design** | **Tailwind CSS** | Maßgeschneidertes, responsives Designsystem mit Themes |
| **Build & Dev Tool** | **Vite 5** | Ultraschnelles HMR (Hot-Module-Replacement) und optimierter Build |
| **Server / Backend** | **Node.js + Express** | Lokaler REST-API Server & statischer Webserver (localhost only) |
| **Lokale Datenbank** | **SQLite (`data/app.db`)** | Robuste relationale Persistenz ohne externe Datenbankserver |
| **ORM / Data Access** | **Prisma ORM (v5)** | Typsichere Abfragen, Migrationen und automatische Stammdaten-Initialisierung |
| **Desktop Executable** | **C# Launcher / Tauri** | Windows 1-Klick-Starter mit System-Tray-Menü und Anwendungsfenster |
| **PDF-Engine** | **PDFKit & @react-pdf/renderer** | Pixelgenaue serverseitige DIN 5008 PDF-Erstellung und Client-Druck |
| **Datenvalidierung** | **Zod** | Schema-Validierung für Rechnungen, Kunden, Artikel und Einstellungen |
| **Finanzmathematik** | **decimal.js** | Präzise Cent- und Steuerberechnung ohne Rundungsfehler |

---

### 📦 Installation & Schnellstart

#### Voraussetzungen
- **Node.js 18+ / 20+ LTS** (oder portable `bin/node.exe`)
- **npm** oder **yarn**

#### 1. Repository klonen & Abhängigkeiten installieren
```bash
git clone https://github.com/cybertajik/Hisora.git
cd Hisora
npm install
```

#### 2. SQLite Datenbank initialisieren & Schema erstellen
```bash
npm run db:setup
```
*Generiert den Prisma-Client, erstellt die SQLite-Datei `data/app.db` und richtet das Tabellenschema ein.*

#### 3. Entwicklungsumgebung starten
```bash
npm run dev
```
- **Backend API**: `http://localhost:3001`
- **Frontend App**: `http://localhost:5173`

#### 4. Produktionsbetrieb (Eigenständiger Offline-Server)
```bash
npm run build
npm start
```
*Erstellt das kompilierte React-Bundle in `dist/` und startet den integrierten Express-Server auf [http://localhost:3001](http://localhost:3001).*

#### 5. Windows Desktop `.exe` bauen (Tauri)
```bash
npm run tauri:build
```

---

### 📁 Dateistruktur

```
Hisora/
├── bin/                      # Portable Node.js Laufzeitumgebung (USB-Stick Betrieb)
├── data/                     # Lokale SQLite-Datenbank (app.db)
├── invoices/                 # Automatisch abgelegte DIN 5008 PDF-Rechnungen
├── backups/                  # Automatische & manuelle JSON-Sicherungen
├── assets/                   # Firmenlogo und statische Medien
├── prisma/
│   ├── schema.prisma         # Datenbank-Schema & Tabellendefinitionen
│   └── seed.ts               # Initialer Datenbestand & Konfiguration
├── server/
│   ├── index.ts              # Express Server-Einstiegspunkt & Sicherheits-Header
│   ├── routes/               # REST Endpunkte (Kunden, Rechnungen, Produkte, etc.)
│   ├── services/             # PDFKit-Generator, DATEV SKR03 Export & Backup-Logik
│   └── validation/           # Zod Schema-Validierung
├── src/
│   ├── components/           # UI-Module (Dashboard, Rechnungen, Kunden, Onboarding)
│   ├── lib/                  # i18n Übersetzungstabellen (28 Sprachen), API & Themes
│   └── types/                # TypeScript Interfaces
├── Launcher.cs               # C# Quellcode für den Windows System-Tray Starter
├── Hisora-Rechnung.exe       # 1-Klick Starter für Windows
└── package.json              # Paketkonfiguration & Build-Skripte
```

---

### 💻 Portabler Betrieb (z. B. auf USB-Stick)

Wenn Sie den Ordner `Hisora/` auf einen beliebigen anderen Windows-Computer kopieren:
1. **Keine Installation von Node.js oder Datenbankservern notwendig!**
2. Durch die im Ordner `bin/` enthaltene portable `node.exe` und die lokale SQLite-Datenbank `data/app.db` ist das System sofort startklar.
3. Doppelklick auf **`Hisora-Rechnung.exe`**:
   - Startet das Offline-Backend im Hintergrund.
   - Öffnet die Benutzeroberfläche automatisch im Browser oder Desktop-Fenster.
   - Zeigt ein Tray-Symbol in der Windows-Taskleiste für Schnellzugriff und Beenden.

---

### 🔒 Sicherheit & Datenschutz

- 🛡️ **100% Localhost**: Der Server bindet ausschließlich an `127.0.0.1` – von außen nicht erreichbar.
- 🚫 **Keine Cloud / Keine Telemetrie**: Keine Tracking-Skripte, alle Firmendaten bleiben auf Ihrem PC.
- ⚡ **Strikte Schema-Validierung**: Alle Schnittstellen durch **Zod** gegen fehlerhafte Eingaben abgesichert.
- 💉 **SQL-Injection-Schutz**: Vollständig parameterisierte Datenbankabfragen durch **Prisma ORM**.
- 🖼️ **Sicherer Logo-Upload**: Prüfung von Dateigröße (max. 5 MB) und MIME-Type anhand der Datei-Header.

<br/>

<div align="right">
  <a href="#-hisora">⬆ Nach oben</a> | <a href="#-english">🇬🇧 Switch to English</a>
</div>

</details>

---

<div align="center">
  <sub>HISORA Offline Billing & Invoice Management System • Developed with ❤️ for offline privacy and high performance.</sub>
</div>
