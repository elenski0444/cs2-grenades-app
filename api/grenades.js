const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(process.cwd(), 'data', 'grenades.json');

// Убеждаемся, что директория data существует
if (!fs.existsSync(path.dirname(DATA_FILE))) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}

// Инициализируем файл если он не существует
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    switch (req.method) {
      case 'GET':
        const grenades = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        return res.status(200).json({ success: true, data: grenades });

      case 'POST':
        const newGrenade = {
          id: Date.now(),
          ...req.body,
          createdAt: new Date().toISOString()
        };
        
        const grenadesData = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        grenadesData.push(newGrenade);
        fs.writeFileSync(DATA_FILE, JSON.stringify(grenadesData, null, 2));
        
        return res.status(201).json({ success: true, data: newGrenade });

      case 'PUT':
        const { id } = req.query;
        const updatedData = req.body;
        
        const currentGrenades = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        const index = currentGrenades.findIndex(g => g.id === parseInt(id));
        
        if (index === -1) {
          return res.status(404).json({ success: false, error: 'Grenade not found' });
        }
        
        currentGrenades[index] = { ...currentGrenades[index], ...updatedData, updatedAt: new Date().toISOString() };
        fs.writeFileSync(DATA_FILE, JSON.stringify(currentGrenades, null, 2));
        
        return res.status(200).json({ success: true, data: currentGrenades[index] });

      case 'DELETE':
        const { id: deleteId } = req.query;
        const grenadesList = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        const filteredGrenades = grenadesList.filter(g => g.id !== parseInt(deleteId));
        
        fs.writeFileSync(DATA_FILE, JSON.stringify(filteredGrenades, null, 2));
        
        return res.status(200).json({ success: true });

      default:
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
}
