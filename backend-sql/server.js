const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

// Datenbank initialisieren
const db = new sqlite3.Database('./gallery.db', (err) => {
    if (err) {
        console.error('Error opening database:', err);
    } else {
        console.log('Connected to SQLite database');
        initDatabase();
    }
});

// Datenbank Schema erstellen
function initDatabase() {
    db.run(`
        CREATE TABLE IF NOT EXISTS images (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            url TEXT NOT NULL,
            category TEXT,
            likes INTEGER DEFAULT 0,
            loves INTEGER DEFAULT 0,
            views INTEGER DEFAULT 0,
            downloads INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('Error creating images table:', err);
        } else {
            console.log('Images table ready');
        }
    });

    // Tabelle für Manipulationsschutz (Server-Side Tracking)
    db.run(`
        CREATE TABLE IF NOT EXISTS user_actions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_fingerprint TEXT NOT NULL,
            image_id INTEGER NOT NULL,
            action_type TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_fingerprint, image_id, action_type)
        )
    `, (err) => {
        if (err) {
            console.error('Error creating user_actions table:', err);
        } else {
            console.log('User actions table ready');
        }
    });
}

// Helper: Einfacher User-Fingerprint (IP + User-Agent)
function getUserFingerprint(req) {
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent') || '';
    return Buffer.from(`${ip}-${userAgent}`).toString('base64');
}

// API Routes

// Alle Kategorien abrufen
app.get('/api/categories', (req, res) => {
    db.all('SELECT DISTINCT category FROM images WHERE category IS NOT NULL ORDER BY category', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        const categories = rows.map(row => row.category);
        res.json(categories);
    });
});

// Alle Bilder abrufen (mit optionalem Kategorie-Filter)
app.get('/api/images', (req, res) => {
    const { category } = req.query;

    let query = 'SELECT * FROM images';
    let params = [];

    if (category) {
        query += ' WHERE category = ?';
        params.push(category);
    }

    query += ' ORDER BY created_at DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Einzelnes Bild abrufen
app.get('/api/images/:id', (req, res) => {
    const { id } = req.params;

    db.get('SELECT * FROM images WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Image not found' });
            return;
        }
        res.json(row);
    });
});

// Bild hinzufügen (Admin)
app.post('/api/images', (req, res) => {
    const { url, category } = req.body;

    if (!url) {
        res.status(400).json({ error: 'URL is required' });
        return;
    }

    db.run(
        'INSERT INTO images (url, category) VALUES (?, ?)',
        [url, category || null],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                id: this.lastID,
                url,
                category,
                likes: 0,
                loves: 0,
                views: 0,
                downloads: 0
            });
        }
    );
});

// Bild löschen (Admin)
app.delete('/api/images/:id', (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM images WHERE id = ?', [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            res.status(404).json({ error: 'Image not found' });
            return;
        }
        res.json({ message: 'Image deleted successfully' });
    });
});

// Like/Love Aktion
app.post('/api/action', (req, res) => {
    const { imageId, action, delta } = req.body;
    const fingerprint = getUserFingerprint(req);

    if (!imageId || !action || delta === undefined) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
    }

    // Validierung: nur 'like' oder 'love'
    if (!['like', 'love'].includes(action)) {
        res.status(400).json({ error: 'Invalid action' });
        return;
    }

    const field = action === 'like' ? 'likes' : 'loves';

    if (delta > 0) {
        // Hinzufügen - prüfe ob bereits existiert
        db.get(
            'SELECT * FROM user_actions WHERE user_fingerprint = ? AND image_id = ? AND action_type = ?',
            [fingerprint, imageId, action],
            (err, row) => {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }

                if (row) {
                    // Bereits vorhanden - keine Änderung
                    res.status(400).json({ error: 'Action already recorded' });
                    return;
                }

                // Aktion hinzufügen
                db.run(
                    'INSERT INTO user_actions (user_fingerprint, image_id, action_type) VALUES (?, ?, ?)',
                    [fingerprint, imageId, action],
                    (err) => {
                        if (err) {
                            res.status(500).json({ error: err.message });
                            return;
                        }

                        // Counter erhöhen
                        db.run(
                            `UPDATE images SET ${field} = ${field} + 1 WHERE id = ?`,
                            [imageId],
                            (err) => {
                                if (err) {
                                    res.status(500).json({ error: err.message });
                                    return;
                                }
                                res.json({ success: true });
                            }
                        );
                    }
                );
            }
        );
    } else {
        // Entfernen
        db.run(
            'DELETE FROM user_actions WHERE user_fingerprint = ? AND image_id = ? AND action_type = ?',
            [fingerprint, imageId, action],
            function(err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }

                // Counter reduzieren
                db.run(
                    `UPDATE images SET ${field} = MAX(0, ${field} - 1) WHERE id = ?`,
                    [imageId],
                    (err) => {
                        if (err) {
                            res.status(500).json({ error: err.message });
                            return;
                        }
                        res.json({ success: true });
                    }
                );
            }
        );
    }
});

// View tracken
app.post('/api/view', (req, res) => {
    const { imageId } = req.body;

    if (!imageId) {
        res.status(400).json({ error: 'imageId is required' });
        return;
    }

    db.run(
        'UPDATE images SET views = views + 1 WHERE id = ?',
        [imageId],
        (err) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ success: true });
        }
    );
});

// Download tracken
app.post('/api/download', (req, res) => {
    const { imageId } = req.body;

    if (!imageId) {
        res.status(400).json({ error: 'imageId is required' });
        return;
    }

    db.run(
        'UPDATE images SET downloads = downloads + 1 WHERE id = ?',
        [imageId],
        (err) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ success: true });
        }
    );
});

// Server starten
app.listen(PORT, () => {
    console.log(`SQL Backend running on http://localhost:${PORT}`);
    console.log(`Frontend: http://localhost:${PORT}`);
    console.log(`Admin: http://localhost:${PORT}/admin.html`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});
