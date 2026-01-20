import { Router, Request, Response } from 'express';
import { getDatabase } from '../db.js';
import { validateHouse, House } from '../models/schemas.js';

const router = Router();

// POST /api/migrate - Migrate localStorage data to MongoDB
router.post('/', async (req: Request, res: Response) => {
  try {
    const { houses } = req.body;

    if (!Array.isArray(houses)) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: [{ field: 'houses', message: 'Houses must be an array' }]
      });
    }

    const db = getDatabase();
    let successCount = 0;
    const errors: any[] = [];

    for (const house of houses) {
      try {
        // Validate house data
        const validation = validateHouse(house);
        
        if (!validation.valid) {
          errors.push({ house: house.name, errors: validation.errors });
          continue;
        }

        // Prepare house document
        const houseDoc: any = {
          name: house.name,
          totalRoomsAllowed: house.totalRoomsAllowed,
          rooms: house.rooms || [],
          createdAt: new Date(),
          updatedAt: new Date()
        };

        // Insert into database
        await db.collection('houses').insertOne(houseDoc);
        successCount++;
      } catch (error) {
        console.error('Failed to migrate house:', house.name, error);
        errors.push({ house: house.name, error: 'Database insertion failed' });
      }
    }

    res.json({
      success: successCount > 0,
      count: successCount,
      total: houses.length,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Migration error:', error);
    res.status(500).json({ error: 'Migration failed' });
  }
});

export default router;
