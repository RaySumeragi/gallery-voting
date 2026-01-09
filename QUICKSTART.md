# Schnellstart-Anleitung

## 🚀 In 3 Minuten starten

### Option 1: SQL Backend (Empfohlen)

```bash
# 1. Backend starten
cd backend-sql
npm install
npm start

# 2. Browser öffnen
# http://localhost:3000
```

Das war's! 🎉

### Option 2: Airtable Backend

```bash
# 1. Airtable Base einrichten (siehe AIRTABLE_SETUP.md)

# 2. Environment konfigurieren
cd backend-airtable
cp .env.example .env
# Bearbeite .env mit deinen Airtable-Credentials

# 3. Backend starten
npm install
npm start

# 4. Browser öffnen
# http://localhost:3000
```

## 📝 Erste Schritte

### 1. Bilder hinzufügen

Öffne das Admin-Panel:
```
http://localhost:3000/admin.html
```

Füge Test-Bilder hinzu:
- **URL**: `https://picsum.photos/800/800?random=1`
- **Kategorie**: `LANDSCAPE`

Füge mehr hinzu:
- `https://picsum.photos/800/800?random=2` - Kategorie: `NATURE`
- `https://picsum.photos/800/800?random=3` - Kategorie: `CITY`
- `https://picsum.photos/800/800?random=4` - Kategorie: `ANIME`

### 2. Galerie ansehen

Hauptseite:
```
http://localhost:3000
```

Funktionen testen:
- ✅ Like/Love Buttons (nur einmal klickbar)
- ✅ Bild anklicken → Lightbox öffnet
- ✅ Download-Button in Lightbox
- ✅ Filter ändern (Likes, Loves, Downloads, Views)
- ✅ Grid-Größe ändern (2x2, 3x3, 4x4, 5x5)

### 3. Einbindung testen

Beispiele ansehen:
```
http://localhost:3000/embed-example.html
```

## 🎨 Anpassungen

### Grid-Größe ändern

Im HTML:
```javascript
document.getElementById('gridSize').value = '4'; // 4x4 Grid
```

### Kategorie filtern

Im HTML:
```html
<div id="gallery-container" data-category="ANIME"></div>
```

### Backend wechseln

In `public/gallery.js`:
```javascript
const CONFIG = {
    backend: 'airtable', // oder 'sql'
    // ...
};
```

## 📱 Mobile testen

Der Server ist erreichbar unter:
```
http://[DEINE-IP]:3000
```

Finde deine IP:
```bash
# Mac/Linux
ifconfig | grep inet

# Windows
ipconfig
```

## 🔧 Troubleshooting

### Port bereits belegt?

Ändere den Port:
```bash
PORT=3001 npm start
```

### SQLite Fehler?

Lösche die DB und starte neu:
```bash
cd backend-sql
rm gallery.db
npm start
```

### Frontend lädt nicht?

Prüfe die Browser-Konsole (F12):
- Läuft der Server?
- Ist die API erreichbar?
- Gibt es CORS-Fehler?

## 📚 Nächste Schritte

1. Lies die vollständige [README.md](README.md)
2. Sieh dir die [Airtable Setup-Anleitung](AIRTABLE_SETUP.md) an
3. Passe das Design in `public/styles.css` an
4. Erweitere die API nach Bedarf

## 🎯 Features testen

### Like/Love System
1. Like ein Bild
2. Öffne ein privates Browserfenster
3. Versuche das gleiche Bild nochmal zu liken
4. ✅ Server sollte es ablehnen (Manipulationsschutz)

### Download Tracking
1. Öffne ein Bild in der Lightbox
2. Klicke "Download"
3. Aktualisiere die Seite
4. ✅ Download-Counter sollte erhöht sein

### View Tracking
1. Öffne ein Bild in der Lightbox
2. Schließe es
3. Aktualisiere die Seite
4. ✅ View-Counter sollte erhöht sein

## 💡 Tipps

- **Performance**: Bei >100 Bildern lazy loading aktivieren
- **Sicherheit**: In Production einen Auth-Layer für Admin hinzufügen
- **Backup**: Regelmäßig `gallery.db` sichern (SQL) oder Airtable nutzen (Auto-Backup)
- **Analytics**: Erweitere das Tracking um Timestamps für Trend-Analyse

Viel Erfolg! 🚀
