import { Router, Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { getDatabase } from '../db.js';
import { validateHouse, validateRoom, validatePayment, validateMonthKey, House, Room } from '../models/schemas.js';

const router = Router();

// GET /api/houses - Retrieve all houses for a user
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const db = getDatabase();
    const houses = await db.collection('houses').find({ userId }).toArray();
    
    // Convert _id to string for frontend compatibility
    const formattedHouses = houses.map(house => ({
      ...house,
      id: house._id.toString(),
      _id: house._id.toString()
    }));
    
    res.json(formattedHouses);
  } catch (error) {
    console.error('Error fetching houses:', error);
    res.status(500).json({ error: 'Failed to fetch houses' });
  }
});

// POST /api/houses - Create a new house
router.post('/', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string;
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }

    const validation = validateHouse(req.body);
    
    if (!validation.valid) {
      return res.status(400).json({ error: 'Validation failed', details: validation.errors });
    }

    const db = getDatabase();
    const house: any = {
      name: req.body.name,
      totalRoomsAllowed: req.body.totalRoomsAllowed,
      userId: userId,
      rooms: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection('houses').insertOne(house);
    
    const createdHouse = {
      ...house,
      _id: result.insertedId.toString(),
      id: result.insertedId.toString()
    };

    res.status(201).json(createdHouse);
  } catch (error) {
    console.error('Error creating house:', error);
    res.status(500).json({ error: 'Failed to create house' });
  }
});

// GET /api/houses/:id - Get a specific house
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    let objectId: ObjectId;
    
    try {
      objectId = new ObjectId(req.params.id);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid house ID format' });
    }

    const house = await db.collection('houses').findOne({ _id: objectId });
    
    if (!house) {
      return res.status(404).json({ error: 'House not found' });
    }

    const formattedHouse = {
      ...house,
      id: house._id.toString(),
      _id: house._id.toString()
    };

    res.json(formattedHouse);
  } catch (error) {
    console.error('Error fetching house:', error);
    res.status(500).json({ error: 'Failed to fetch house' });
  }
});

// PUT /api/houses/:id - Update a house
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const validation = validateHouse(req.body);
    
    if (!validation.valid) {
      return res.status(400).json({ error: 'Validation failed', details: validation.errors });
    }

    const db = getDatabase();
    let objectId: ObjectId;
    
    try {
      objectId = new ObjectId(req.params.id);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid house ID format' });
    }

    const updateData = {
      name: req.body.name,
      totalRoomsAllowed: req.body.totalRoomsAllowed,
      updatedAt: new Date()
    };

    const result = await db.collection('houses').findOneAndUpdate(
      { _id: objectId },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'House not found' });
    }

    const formattedHouse = {
      ...result,
      id: result._id.toString(),
      _id: result._id.toString()
    };

    res.json(formattedHouse);
  } catch (error) {
    console.error('Error updating house:', error);
    res.status(500).json({ error: 'Failed to update house' });
  }
});

// DELETE /api/houses/:id - Delete a house
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    let objectId: ObjectId;
    
    try {
      objectId = new ObjectId(req.params.id);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid house ID format' });
    }

    const result = await db.collection('houses').deleteOne({ _id: objectId });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'House not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting house:', error);
    res.status(500).json({ error: 'Failed to delete house' });
  }
});

export default router;

// POST /api/houses/:houseId/rooms - Add a room to a house
router.post('/:houseId/rooms', async (req: Request, res: Response) => {
  try {
    const validation = validateRoom(req.body);
    
    if (!validation.valid) {
      return res.status(400).json({ error: 'Validation failed', details: validation.errors });
    }

    const db = getDatabase();
    let objectId: ObjectId;
    
    try {
      objectId = new ObjectId(req.params.houseId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid house ID format' });
    }

    const house = await db.collection('houses').findOne({ _id: objectId });
    
    if (!house) {
      return res.status(404).json({ error: 'House not found' });
    }

    // Check room limit
    if (house.rooms && house.rooms.length >= house.totalRoomsAllowed) {
      return res.status(400).json({ 
        error: 'Room limit reached', 
        details: [{ field: 'rooms', message: 'Maximum room limit reached for this house' }]
      });
    }

    const newRoom: Room = {
      id: crypto.randomUUID(),
      name: req.body.name,
      rentAmount: req.body.rentAmount,
      tenantPhone: req.body.tenantPhone,
      startDate: req.body.startDate,
      notes: req.body.notes,
      payments: {}
    };

    const result = await db.collection('houses').findOneAndUpdate(
      { _id: objectId },
      { 
        $push: { rooms: newRoom as any },
        $set: { updatedAt: new Date() }
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'House not found' });
    }

    const formattedHouse = {
      ...result,
      id: result._id.toString(),
      _id: result._id.toString()
    };

    res.status(201).json(formattedHouse);
  } catch (error) {
    console.error('Error adding room:', error);
    res.status(500).json({ error: 'Failed to add room' });
  }
});

// PUT /api/houses/:houseId/rooms/:roomId - Update a room
router.put('/:houseId/rooms/:roomId', async (req: Request, res: Response) => {
  try {
    const validation = validateRoom(req.body);
    
    if (!validation.valid) {
      return res.status(400).json({ error: 'Validation failed', details: validation.errors });
    }

    const db = getDatabase();
    let objectId: ObjectId;
    
    try {
      objectId = new ObjectId(req.params.houseId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid house ID format' });
    }

    const result = await db.collection('houses').findOneAndUpdate(
      { _id: objectId, 'rooms.id': req.params.roomId },
      { 
        $set: {
          'rooms.$.name': req.body.name,
          'rooms.$.rentAmount': req.body.rentAmount,
          'rooms.$.tenantPhone': req.body.tenantPhone,
          'rooms.$.startDate': req.body.startDate,
          'rooms.$.notes': req.body.notes,
          updatedAt: new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'House or room not found' });
    }

    const formattedHouse = {
      ...result,
      id: result._id.toString(),
      _id: result._id.toString()
    };

    res.json(formattedHouse);
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).json({ error: 'Failed to update room' });
  }
});

// PUT /api/houses/:houseId/rooms/:roomId/payment - Update payment status
router.put('/:houseId/rooms/:roomId/payment', async (req: Request, res: Response) => {
  try {
    const { monthKey, ...paymentData } = req.body;

    if (!monthKey || !validateMonthKey(monthKey)) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: [{ field: 'monthKey', message: 'Month key must be in YYYY-MM format' }]
      });
    }

    const validation = validatePayment(paymentData);
    
    if (!validation.valid) {
      return res.status(400).json({ error: 'Validation failed', details: validation.errors });
    }

    const db = getDatabase();
    let objectId: ObjectId;
    
    try {
      objectId = new ObjectId(req.params.houseId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid house ID format' });
    }

    const updateField = `rooms.$.payments.${monthKey}`;
    
    const result = await db.collection('houses').findOneAndUpdate(
      { _id: objectId, 'rooms.id': req.params.roomId },
      { 
        $set: {
          [updateField]: paymentData,
          updatedAt: new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'House or room not found' });
    }

    const formattedHouse = {
      ...result,
      id: result._id.toString(),
      _id: result._id.toString()
    };

    res.json(formattedHouse);
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ error: 'Failed to update payment' });
  }
});

// PUT /api/houses/:houseId/rooms/:roomId/notes - Update room notes
router.put('/:houseId/rooms/:roomId/notes', async (req: Request, res: Response) => {
  try {
    const { notes } = req.body;

    if (notes !== undefined && typeof notes !== 'string') {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: [{ field: 'notes', message: 'Notes must be a string' }]
      });
    }

    const db = getDatabase();
    let objectId: ObjectId;
    
    try {
      objectId = new ObjectId(req.params.houseId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid house ID format' });
    }

    const result = await db.collection('houses').findOneAndUpdate(
      { _id: objectId, 'rooms.id': req.params.roomId },
      { 
        $set: {
          'rooms.$.notes': notes,
          updatedAt: new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'House or room not found' });
    }

    const formattedHouse = {
      ...result,
      id: result._id.toString(),
      _id: result._id.toString()
    };

    res.json(formattedHouse);
  } catch (error) {
    console.error('Error updating notes:', error);
    res.status(500).json({ error: 'Failed to update notes' });
  }
});

// DELETE /api/houses/:houseId/rooms/:roomId - Delete a room
router.delete('/:houseId/rooms/:roomId', async (req: Request, res: Response) => {
  try {
    const db = getDatabase();
    let objectId: ObjectId;
    
    try {
      objectId = new ObjectId(req.params.houseId);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid house ID format' });
    }

    const result = await db.collection('houses').findOneAndUpdate(
      { _id: objectId },
      { 
        $pull: { rooms: { id: req.params.roomId } as any },
        $set: { updatedAt: new Date() }
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ error: 'House not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({ error: 'Failed to delete room' });
  }
});
