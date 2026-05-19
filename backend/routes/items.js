const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../db');

const router = express.Router();

const allowedStatuses = ['lost', 'found', 'claimed'];

// Multer configuration for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Validation helper function
const validateItemInput = (data) => {
  const errors = [];
  
  if (!data.type || !['lost', 'found'].includes(data.type)) {
    errors.push('Type must be either "lost" or "found"');
  }
  if (!data.name || data.name.trim().length === 0) {
    errors.push('Item name is required');
  }
  if (!data.category || data.category.trim().length === 0) {
    errors.push('Category is required');
  }
  if (!data.location || data.location.trim().length === 0) {
    errors.push('Location is required');
  }
  if (!data.contact || data.contact.trim().length === 0) {
    errors.push('Contact information is required');
  }
  if (data.contact && !/^[\w\s\-\.@+()]+$/.test(data.contact)) {
    errors.push('Invalid contact format');
  }
  if (!data.description || data.description.trim().length === 0) {
    errors.push('Description is required');
  }
  if (data.status && !allowedStatuses.includes(data.status)) {
    errors.push('Status must be one of lost, found, or claimed');
  }
  
  return errors;
};

// GET all items
router.get('/', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [items] = await connection.query(
      'SELECT * FROM items ORDER BY created_at DESC'
    );
    connection.release();
    
    res.json({
      success: true,
      data: items,
      total: items.length
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch items',
      error: error.message
    });
  }
});

// GET items with search
router.get('/search', async (req, res) => {
  try {
    const { q, category, location, type } = req.query;
    let query = 'SELECT * FROM items WHERE 1=1';
    const params = [];
    
    if (q) {
      query += ' AND (name LIKE ? OR description LIKE ?)';
      const searchTerm = `%${q}%`;
      params.push(searchTerm, searchTerm);
    }
    
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    
    if (location) {
      query += ' AND location LIKE ?';
      params.push(`%${location}%`);
    }
    
    if (type && ['lost', 'found'].includes(type)) {
      query += ' AND type = ?';
      params.push(type);
    }
    
    query += ' ORDER BY created_at DESC';
    
    const connection = await pool.getConnection();
    const [items] = await connection.query(query, params);
    connection.release();
    
    res.json({
      success: true,
      data: items,
      total: items.length
    });
  } catch (error) {
    console.error('Error searching items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search items',
      error: error.message
    });
  }
});

// POST create new item
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { type, name, category, description, location, contact, status } = req.body;
    
    // Validate input
    const validationErrors = validateItemInput(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }
    
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;
    const itemStatus = status || type;
    
    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'INSERT INTO items (type, name, category, description, location, contact, image, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
      [type, name, category, description, location, contact, imagePath, itemStatus]
    );
    connection.release();
    
    res.status(201).json({
      success: true,
      message: 'Item reported successfully',
      data: {
        id: result.insertId,
        type,
        name,
        category,
        description,
        location,
        contact,
        image: imagePath,
        status: itemStatus
      }
    });
  } catch (error) {
    console.error('Error creating item:', error);
    
    // Clean up uploaded file if there's an error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create item',
      error: error.message
    });
  }
});

// GET item by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID'
      });
    }
    
    const connection = await pool.getConnection();
    const [items] = await connection.query(
      'SELECT * FROM items WHERE id = ?',
      [id]
    );
    connection.release();
    
    if (items.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    res.json({
      success: true,
      data: items[0]
    });
  } catch (error) {
    console.error('Error fetching item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch item',
      error: error.message
    });
  }
});

// PUT update item
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { type, name, category, description, location, contact, status } = req.body;
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID'
      });
    }
    
    // Get existing item
    const connection = await pool.getConnection();
    const [existingItems] = await connection.query(
      'SELECT * FROM items WHERE id = ?',
      [id]
    );
    connection.release();
    
    if (existingItems.length === 0) {
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Error deleting file:', err);
        });
      }
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    // Validate input if provided
    if (type || name || category || description || location || contact || status) {
      const updateData = {
        type: type || existingItems[0].type,
        name: name || existingItems[0].name,
        category: category || existingItems[0].category,
        description: description || existingItems[0].description,
        location: location || existingItems[0].location,
        contact: contact || existingItems[0].contact,
        status: status || existingItems[0].status
      };
      
      const validationErrors = validateItemInput(updateData);
      if (validationErrors.length > 0) {
        if (req.file) {
          fs.unlink(req.file.path, (err) => {
            if (err) console.error('Error deleting file:', err);
          });
        }
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validationErrors
        });
      }
    }
    
    // Handle image
    let imagePath = existingItems[0].image;
    if (req.file) {
      if (existingItems[0].image) {
        const safelyRelativeImage = existingItems[0].image.replace(/^\//, '');
        const oldImagePath = path.join(__dirname, '../..', safelyRelativeImage);
        fs.unlink(oldImagePath, (err) => {
          if (err) console.error('Error deleting old image:', err);
        });
      }
      imagePath = `/uploads/${req.file.filename}`;
    }
    
    const connection2 = await pool.getConnection();
    await connection2.query(
      'UPDATE items SET type = ?, name = ?, category = ?, description = ?, location = ?, contact = ?, image = ?, status = ?, updated_at = NOW() WHERE id = ?',
      [
        type || existingItems[0].type,
        name || existingItems[0].name,
        category || existingItems[0].category,
        description || existingItems[0].description,
        location || existingItems[0].location,
        contact || existingItems[0].contact,
        imagePath,
        status || existingItems[0].status,
        id
      ]
    );
    connection2.release();
    
    res.json({
      success: true,
      message: 'Item updated successfully',
      data: {
        id,
        type: type || existingItems[0].type,
        name: name || existingItems[0].name,
        category: category || existingItems[0].category,
        description: description || existingItems[0].description,
        location: location || existingItems[0].location,
        contact: contact || existingItems[0].contact,
        image: imagePath,
        status: status || existingItems[0].status
      }
    });
  } catch (error) {
    console.error('Error updating item:', error);
    
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to update item',
      error: error.message
    });
  }
});

// Update item status
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID'
      });
    }
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const connection = await pool.getConnection();
    const [items] = await connection.query('SELECT * FROM items WHERE id = ?', [id]);

    if (items.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    await connection.query(
      'UPDATE items SET status = ?, updated_at = NOW() WHERE id = ?',
      [status, id]
    );
    connection.release();

    res.json({
      success: true,
      message: 'Item status updated successfully',
      data: {
        id,
        status
      }
    });
  } catch (error) {
    console.error('Error updating item status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update item status',
      error: error.message
    });
  }
});

// DELETE item
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item ID'
      });
    }
    
    const connection = await pool.getConnection();
    const [items] = await connection.query(
      'SELECT * FROM items WHERE id = ?',
      [id]
    );
    
    if (items.length === 0) {
      connection.release();
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }
    
    // Delete image if it exists
    if (items[0].image) {
      const safelyRelativeImage = items[0].image.replace(/^\//, '');
      const imagePath = path.join(__dirname, '../..', safelyRelativeImage);
      fs.unlink(imagePath, (err) => {
        if (err) console.error('Error deleting image:', err);
      });
    }
    
    await connection.query('DELETE FROM items WHERE id = ?', [id]);
    connection.release();
    
    res.json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete item',
      error: error.message
    });
  }
});

module.exports = router;
