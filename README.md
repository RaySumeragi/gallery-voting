# Gallery Voting App

Eine vollständige Galerie-Anwendung mit Voting-System (Like/Love), View-Tracking und Download-Funktionalität.

## Features

### Frontend
- ✅ Responsive Bildgrid (konfigurierbar: 2x2, 3x3, 4x4, 5x5)
- ✅ Unterstützung verschiedener Bildformate (1:1, 9:16, etc.)
- ✅ Like & Love Buttons (nur einmalig pro User)
- ✅ View Counter mit Lightbox
- ✅ Download-Funktion mit Tracking
- ✅ Filter nach: Likes, Loves, Downloads, Views
- ✅ Kategoriefilterung
- ✅ Manipulationssicher durch localStorage + Server-Validierung
- ✅ Elegantes Design mit Hover-Effekten

### Backend
- ✅ **SQL-Variante** (Node.js + Express + SQLite)
- ✅ **Airtable-Variante** (Node.js + Express + Airtable API)
- ✅ RESTful API
- ✅ User Action Tracking (verhindert Mehrfach-Voting)

### Admin Interface
- ✅ Bilder per URL hinzufügen
- ✅ Kategorien verwalten
- ✅ Bilder löschen
- ✅ Statistiken einsehen
- ✅ Backend-Auswahl (SQL/Airtable)

## Installation

### 1. SQL Backend (Empfohlen für Start)

```bash
cd backend-sql
npm install
npm start
```

Server läuft auf: `http://localhost:3000`

### 2. Airtable Backend

#### Airtable Setup

1. Erstelle eine neue Base in Airtable
2. Erstelle folgende Tabellen:

**Tabelle: Images**
- `url` (Single line text)
- `category` (Single line text)
- `likes` (Number, default: 0)
- `loves` (Number, default: 0)
- `views` (Number, default: 0)
- `downloads` (Number, default: 0)
- `created_at` (Date)

**Tabelle: UserActions**
- `user_fingerprint` (Single line text)
- `image_id` (Single line text)
- `action_type` (Single select: like, love)
- `created_at` (Date)

3. Hole deine API-Credentials:
   - API Key: https://airtable.com/account
   - Base ID: Aus der URL deiner Base

#### Installation

```bash
cd backend-airtable
cp .env.example .env
# Bearbeite .env und füge deine Airtable-Credentials ein
npm install
npm start
```

## Nutzung

### Frontend einbinden

#### Vollständige Galerie

```html
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <!-- Gallery Container -->
    <div id="gallery-container"></div>

    <!-- Lightbox -->
    <div id="lightbox" class="lightbox">
        <div class="lightbox-content">
            <span class="close">&times;</span>
            <img id="lightbox-image" src="" alt="">
            <div class="lightbox-actions">
                <button id="lightbox-download" class="btn-download">Download</button>
            </div>
            <div class="lightbox-stats">
                <span class="stat">👍 <span id="lb-likes">0</span></span>
                <span class="stat">❤️ <span id="lb-loves">0</span></span>
                <span class="stat">👁️ <span id="lb-views">0</span></span>
                <span class="stat">⬇️ <span id="lb-downloads">0</span></span>
            </div>
        </div>
    </div>

    <script src="gallery.js"></script>
</body>
</html>
```

#### Mit Kategoriefilter

```html
<!-- Nur ANIME-Bilder anzeigen -->
<div id="gallery-container" data-category="ANIME"></div>
```

#### Backend-Konfiguration

In `gallery.js`:

```javascript
const CONFIG = {
    // 'sql' oder 'airtable'
    backend: 'sql',

    sqlApiUrl: '/api',
    airtableApiUrl: '/api/airtable',
};
```

## Admin Panel

Nach dem Start des Servers:

```
http://localhost:3000/admin.html
```

Funktionen:
- Bilder hinzufügen (URL + Kategorie)
- Bilder löschen
- Statistiken einsehen
- Backend wechseln (SQL/Airtable)

## API Endpoints

### Bilder

- `GET /api/images` - Alle Bilder abrufen
- `GET /api/images?category=ANIME` - Bilder nach Kategorie
- `GET /api/images/:id` - Einzelnes Bild
- `POST /api/images` - Bild hinzufügen
- `DELETE /api/images/:id` - Bild löschen

### Kategorien

- `GET /api/categories` - Alle Kategorien

### Aktionen

- `POST /api/action` - Like/Love (Body: `{imageId, action, delta}`)
- `POST /api/view` - View tracken (Body: `{imageId}`)
- `POST /api/download` - Download tracken (Body: `{imageId}`)

## Manipulationsschutz

Die App nutzt mehrere Sicherheitsmechanismen:

1. **Client-Side**: localStorage speichert User-Aktionen
2. **Server-Side**: User-Fingerprint (IP + User-Agent) verhindert Mehrfach-Voting
3. **Validierung**: Server prüft jede Aktion gegen die Datenbank

## Projektstruktur

```
gallery-voting/
├── public/
│   ├── index.html          # Haupt-Galerie
│   ├── admin.html          # Admin Interface
│   ├── embed-example.html  # Beispiele
│   ├── styles.css          # Styles
│   └── gallery.js          # Frontend Logic
├── backend-sql/
│   ├── server.js           # SQL Backend
│   ├── package.json
│   └── gallery.db          # SQLite Datenbank
├── backend-airtable/
│   ├── server.js           # Airtable Backend
│   ├── package.json
│   └── .env.example
└── README.md
```

## Technologien

### Frontend
- Vanilla JavaScript
- CSS3 (Grid, Flexbox, Animations)
- LocalStorage API

### Backend
- Node.js
- Express.js
- SQLite3 (SQL-Variante)
- Airtable API (Airtable-Variante)

## Browser-Support

- Chrome/Edge (neueste Version)
- Firefox (neueste Version)
- Safari (neueste Version)
- Mobile Browser (iOS Safari, Chrome Mobile)

## Performance

- Lazy Loading für Bilder
- Optimierte Grid-Layouts
- Caching der User-Aktionen
- Minimale API-Calls

## Lizenz

MIT

## Support

Bei Fragen oder Problemen, erstelle ein Issue im Repository.
