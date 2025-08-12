const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(process.cwd(), 'data', 'maps.json');

// Убеждаемся, что файл существует с базовыми картами
if (!fs.existsSync(DATA_FILE)) {
  const defaultMaps = [
    { id: 'dust2', name: 'Dust2', logo: null, preview: null, isDefault: true },
    { id: 'mirage', name: 'Mirage', logo: null, preview: null, isDefault: true },
    { id: 'inferno', name: 'Inferno', logo: null, preview: null, isDefault: true },
    { id: 'nuke', name: 'Nuke', logo: null, preview: null, isDefault: true },
    { id: 'vertigo', name: 'Vertigo', logo: null, preview: null, isDefault: true },
    { id: 'overpass', name: 'Overpass', logo: null, preview: null, isDefault: true },
    { id: 'ancient', name: 'Ancient', logo: null, preview: null, isDefault: true },
    { id: 'anubis', name: 'Anubis', logo: null, preview: null, isDefault: true }
  ];
  
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(defaultMaps, null, 2));
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const maps = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

    switch (req.method) {
      case 'GET':
        return res.status(200).json({ success: true, data: maps });

      case 'POST':
        const newMap = {
          id: req.body.id || `custom_${Date.now()}`,
          ...req.body,
          isDefault: false,
          createdAt: new Date().toISOString()
        };
        
        maps.push(newMap);
        fs.writeFileSync(DATA_FILE, JSON.stringify(maps, null, 2));
        
        return res.status(201).json({ success: true, data: newMap });

      case 'PUT':
        const { id } = req.query;
        const index = maps.findIndex(m => m.id === id);
        
        if (index === -1) {
          return res.status(404).json({ success: false, error: 'Map not found' });
        }
        
        maps[index] = { ...maps[index], ...req.body, updatedAt: new Date().toISOString() };
        fs.writeFileSync(DATA_FILE, JSON.stringify(maps, null, 2));
        
        return res.status(200).json({ success: true, data: maps[index] });

      case 'DELETE':
        const { id: deleteId } = req.query;
        const filteredMaps = maps.filter(m => m.id !== deleteId);
        
        fs.writeFileSync(DATA_FILE, JSON.stringify(filteredMaps, null, 2));
        
        return res.status(200).json({ success: true });

      default:
        return res.status(405).json({ success: false, error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Maps API Error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
}
