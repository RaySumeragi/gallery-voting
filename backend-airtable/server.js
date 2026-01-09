require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Airtable = require('airtable');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

// Airtable konfigurieren
const base = new Airtable({
    apiKey: process.env.AIRTABLE_API_KEY
}).base(process.env.AIRTABLE_BASE_ID);

// Tabellennamen
const IMAGES_TABLE = 'Images';
const ACTIONS_TABLE = 'UserActions';

// Helper: User Fingerprint
function getUserFingerprint(req) {
    const ip = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('user-agent') || '';
    return Buffer.from(`${ip}-${userAgent}`).toString('base64');
}

// Helper: Airtable Record zu JSON konvertieren
function recordToJson(record) {
    return {
        id: record.id,
        ...record.fields
    };
}

// API Routes

// Alle Kategorien abrufen
app.get('/api/airtable/categories', async (req, res) => {
    try {
        const records = await base(IMAGES_TABLE)
            .select({
                fields: ['category'],
                filterByFormula: '{category} != ""'
            })
            .all();

        const categories = [...new Set(records.map(r => r.fields.category).filter(Boolean))];
        res.json(categories.sort());
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: error.message });
    }
});

// Alle Bilder abrufen
app.get('/api/airtable/images', async (req, res) => {
    try {
        const { category } = req.query;

        let filterFormula = '';
        if (category) {
            filterFormula = `{category} = '${category}'`;
        }

        const records = await base(IMAGES_TABLE)
            .select({
                sort: [{ field: 'created_at', direction: 'desc' }],
                ...(filterFormula && { filterByFormula: filterFormula })
            })
            .all();

        const images = records.map(record => ({
            id: record.id,
            url: record.fields.url || '',
            category: record.fields.category || '',
            likes: record.fields.likes || 0,
            loves: record.fields.loves || 0,
            views: record.fields.views || 0,
            downloads: record.fields.downloads || 0,
            created_at: record.fields.created_at || new Date().toISOString()
        }));

        res.json(images);
    } catch (error) {
        console.error('Error fetching images:', error);
        res.status(500).json({ error: error.message });
    }
});

// Einzelnes Bild abrufen
app.get('/api/airtable/images/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const record = await base(IMAGES_TABLE).find(id);

        res.json({
            id: record.id,
            url: record.fields.url || '',
            category: record.fields.category || '',
            likes: record.fields.likes || 0,
            loves: record.fields.loves || 0,
            views: record.fields.views || 0,
            downloads: record.fields.downloads || 0,
            created_at: record.fields.created_at || new Date().toISOString()
        });
    } catch (error) {
        console.error('Error fetching image:', error);
        res.status(500).json({ error: error.message });
    }
});

// Bild hinzufügen (Admin)
app.post('/api/airtable/images', async (req, res) => {
    try {
        const { url, category } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }

        const record = await base(IMAGES_TABLE).create({
            url,
            category: category || '',
            likes: 0,
            loves: 0,
            views: 0,
            downloads: 0,
            created_at: new Date().toISOString()
        });

        res.json({
            id: record.id,
            url: record.fields.url,
            category: record.fields.category,
            likes: 0,
            loves: 0,
            views: 0,
            downloads: 0
        });
    } catch (error) {
        console.error('Error creating image:', error);
        res.status(500).json({ error: error.message });
    }
});

// Bild löschen (Admin)
app.delete('/api/airtable/images/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await base(IMAGES_TABLE).destroy(id);
        res.json({ message: 'Image deleted successfully' });
    } catch (error) {
        console.error('Error deleting image:', error);
        res.status(500).json({ error: error.message });
    }
});

// Like/Love Aktion
app.post('/api/airtable/action', async (req, res) => {
    try {
        const { imageId, action, delta } = req.body;
        const fingerprint = getUserFingerprint(req);

        if (!imageId || !action || delta === undefined) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (!['like', 'love'].includes(action)) {
            return res.status(400).json({ error: 'Invalid action' });
        }

        const field = action === 'like' ? 'likes' : 'loves';

        if (delta > 0) {
            // Prüfe ob bereits existiert
            const existing = await base(ACTIONS_TABLE)
                .select({
                    filterByFormula: `AND({user_fingerprint} = '${fingerprint}', {image_id} = '${imageId}', {action_type} = '${action}')`,
                    maxRecords: 1
                })
                .firstPage();

            if (existing.length > 0) {
                return res.status(400).json({ error: 'Action already recorded' });
            }

            // Aktion speichern
            await base(ACTIONS_TABLE).create({
                user_fingerprint: fingerprint,
                image_id: imageId,
                action_type: action,
                created_at: new Date().toISOString()
            });

            // Counter erhöhen
            const image = await base(IMAGES_TABLE).find(imageId);
            const currentValue = image.fields[field] || 0;

            await base(IMAGES_TABLE).update(imageId, {
                [field]: currentValue + 1
            });

            res.json({ success: true });
        } else {
            // Aktion entfernen
            const existing = await base(ACTIONS_TABLE)
                .select({
                    filterByFormula: `AND({user_fingerprint} = '${fingerprint}', {image_id} = '${imageId}', {action_type} = '${action}')`,
                    maxRecords: 1
                })
                .firstPage();

            if (existing.length > 0) {
                await base(ACTIONS_TABLE).destroy(existing[0].id);
            }

            // Counter reduzieren
            const image = await base(IMAGES_TABLE).find(imageId);
            const currentValue = image.fields[field] || 0;

            await base(IMAGES_TABLE).update(imageId, {
                [field]: Math.max(0, currentValue - 1)
            });

            res.json({ success: true });
        }
    } catch (error) {
        console.error('Error updating action:', error);
        res.status(500).json({ error: error.message });
    }
});

// View tracken
app.post('/api/airtable/view', async (req, res) => {
    try {
        const { imageId } = req.body;

        if (!imageId) {
            return res.status(400).json({ error: 'imageId is required' });
        }

        const image = await base(IMAGES_TABLE).find(imageId);
        const currentViews = image.fields.views || 0;

        await base(IMAGES_TABLE).update(imageId, {
            views: currentViews + 1
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Error tracking view:', error);
        res.status(500).json({ error: error.message });
    }
});

// Download tracken
app.post('/api/airtable/download', async (req, res) => {
    try {
        const { imageId } = req.body;

        if (!imageId) {
            return res.status(400).json({ error: 'imageId is required' });
        }

        const image = await base(IMAGES_TABLE).find(imageId);
        const currentDownloads = image.fields.downloads || 0;

        await base(IMAGES_TABLE).update(imageId, {
            downloads: currentDownloads + 1
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Error tracking download:', error);
        res.status(500).json({ error: error.message });
    }
});

// Server starten
app.listen(PORT, () => {
    console.log(`Airtable Backend running on http://localhost:${PORT}`);
    console.log(`Frontend: http://localhost:${PORT}`);
    console.log(`Admin: http://localhost:${PORT}/admin.html`);
});
