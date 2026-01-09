# Airtable Setup-Anleitung

## Schritt 1: Airtable Base erstellen 

1. Gehe zu [Airtable](https://airtable.com)
2. Erstelle eine neue Base (z.B. "Gallery Voting")

## Schritt 2: Tabellen erstellen

### Tabelle 1: Images

Erstelle eine Tabelle namens **"Images"** mit folgenden Feldern:

| Feldname | Feldtyp | Einstellungen |
|----------|---------|---------------|
| url | Single line text | Required |
| category | Single line text | Optional |
| likes | Number | Default: 0, Integer |
| loves | Number | Default: 0, Integer |
| views | Number | Default: 0, Integer |
| downloads | Number | Default: 0, Integer |
| created_at | Date | Include time |

**So erstellst du die Felder:**

1. Klicke auf "+" neben dem letzten Feld
2. Wähle den Feldtyp
3. Benenne das Feld
4. Setze die Einstellungen (z.B. bei Number: "Integer" aktivieren)

### Tabelle 2: UserActions

Erstelle eine Tabelle namens **"UserActions"** mit folgenden Feldern:

| Feldname | Feldtyp | Einstellungen |
|----------|---------|---------------|
| user_fingerprint | Single line text | - |
| image_id | Single line text | - |
| action_type | Single select | Options: "like", "love" |
| created_at | Date | Include time |

## Schritt 3: API-Credentials holen

### API Key

1. Gehe zu [Airtable Account](https://airtable.com/account)
2. Klicke auf "Generate API key" (falls noch nicht vorhanden)
3. Kopiere den API Key

### Base ID

1. Gehe zu [Airtable API](https://airtable.com/api)
2. Wähle deine Base aus
3. Die Base ID steht oben in der URL und Dokumentation
   - Format: `appXXXXXXXXXXXXXX`
   - Beispiel: `appAbc123Def456Ghi`

## Schritt 4: Backend konfigurieren

1. Kopiere `.env.example` zu `.env`:
   ```bash
   cd backend-airtable
   cp .env.example .env
   ```

2. Bearbeite `.env`:
   ```env
   AIRTABLE_API_KEY=keyYourApiKeyHere
   AIRTABLE_BASE_ID=appYourBaseIdHere
   PORT=3000
   ```

## Schritt 5: Backend starten

```bash
npm install
npm start
```

## Testdaten hinzufügen

1. Öffne `http://localhost:3000/admin.html`
2. Wähle "Airtable" als Backend
3. Füge Test-Bilder hinzu:
   - URL: `https://picsum.photos/800/800?random=1`
   - Kategorie: `LANDSCAPE`

## Tabellen-Ansichten (Optional)

### In der Images-Tabelle:

**Grid View** - Standard-Ansicht
- Zeigt alle Felder

**Gallery View** - Bild-Galerie
- Primary field: `url`
- Card cover: `url`
- Visible fields: `category`, `likes`, `loves`, `views`, `downloads`

**Top Liked** - Filter-Ansicht
- Sort by: `likes` (descending)

**Top Loved** - Filter-Ansicht
- Sort by: `loves` (descending)

## Permissions

Für Production:
- Erstelle einen Personal Access Token statt API Key
- Setze read/write Permissions nur auf die benötigten Tabellen
- Verwende Airtable Webhooks für Real-Time Updates (optional)

## Troubleshooting

### "Invalid API key"
- Prüfe ob der API Key korrekt kopiert wurde
- Stelle sicher, dass keine Leerzeichen vor/nach dem Key stehen

### "Table not found"
- Die Tabellennamen müssen EXAKT "Images" und "UserActions" heißen
- Achte auf Groß-/Kleinschreibung

### "Field not found"
- Prüfe alle Feldnamen auf Tippfehler
- Feldnamen müssen exakt übereinstimmen (z.B. "created_at" nicht "Created At")

## API Limits

Airtable Free Plan:
- 1,200 Records pro Base
- 5 API requests/second
- 100,000 API calls/month

Für mehr Limits: Upgrade auf Pro Plan

## Vorteile Airtable

✅ Keine eigene Datenbank-Verwaltung
✅ Visuelles Interface zum Verwalten der Daten
✅ Automatische Backups
✅ Team-Collaboration möglich
✅ Webhooks für Automatisierung
✅ Mobile App verfügbar

## Nachteile Airtable

❌ API Limits
❌ Kosten bei vielen Daten
❌ Abhängigkeit von externem Service
❌ Langsamer als lokale SQL-Datenbank

Für kleine bis mittlere Projekte ist Airtable ideal. Für große Projekte empfehlen wir die SQL-Variante.
