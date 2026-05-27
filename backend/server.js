import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Document from './models/Document.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/synapse_docs';

// Middleware configuration
app.use(cors());
app.use(express.json()); // Parses incoming JSON requests

// ==========================================
// 1. MONGOOSE DATABASE CONNECTION
// ==========================================
console.log('Connecting to MongoDB...');
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB via Mongoose successfully!');
  })
  .catch((error) => {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.log('👉 Please make sure local MongoDB is running or update MONGO_URI in backend/.env');
  });

// Debug connection events
mongoose.connection.on('disconnected', () => {
  console.log('⚠️ Mongoose connection disconnected.');
});

// ==========================================
// 2. MONGOOSE CRUD REST API ENDPOINTS
// ==========================================

/**
 * 🚀 CREATE: Insert a new document
 * Endpoint: POST /api/documents
 */
app.post('/api/documents', async (req, res, next) => {
  try {
    const { title, content, category, status, priority, tags } = req.body;

    // Operation: Instantiate a new document from the model and save it to the DB.
    // Validation is run automatically against our schema constraints.
    const newDocument = new Document({
      title,
      content,
      category,
      status,
      priority,
      tags
    });

    const savedDocument = await newDocument.save();
    
    console.log(`✨ Document created successfully with ID: ${savedDocument._id}`);
    res.status(201).json({
      success: true,
      message: 'Document created successfully!',
      data: savedDocument
    });
  } catch (error) {
    next(error); // Forward to global error handler
  }
});

/**
 * 🔍 READ ALL: Fetch documents with optional filtering, search, and sorting
 * Endpoint: GET /api/documents
 */
app.get('/api/documents', async (req, res, next) => {
  try {
    const { search, category, status, sortBy } = req.query;
    
    // Build a dynamic filter object
    const filter = {};

    // 1. Text Search Filter: Using text index created in schema
    if (search) {
      // $regex search for case-insensitive partial matches
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    // 2. Category Filter
    if (category && category !== 'All') {
      filter.category = category;
    }

    // 3. Status Filter
    if (status && status !== 'All') {
      filter.status = status;
    }

    // Dynamic sorting: Default to newest first
    let sortOption = { createdAt: -1 };
    if (sortBy === 'oldest') {
      sortOption = { createdAt: 1 };
    } else if (sortBy === 'updated') {
      sortOption = { updatedAt: -1 };
    } else if (sortBy === 'alphabetical') {
      sortOption = { title: 1 };
    }

    // Operation: Find multiple documents matching the filter object, then sort the results.
    const documents = await Document.find(filter).sort(sortOption);

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents
    });
  } catch (error) {
    next(error);
  }
});

/**
 * 🔍 READ ONE: Fetch a single document by ID
 * Endpoint: GET /api/documents/:id
 */
app.get('/api/documents/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Operation: Query document directly using Mongoose's findById helper.
    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    next(error);
  }
});

/**
 * ✏️ UPDATE: Modify an existing document by ID
 * Endpoint: PUT /api/documents/:id
 */
app.put('/api/documents/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, category, status, priority, tags } = req.body;

    // Operation: Find a document and update it in a single step.
    // Parameters:
    // - { new: true }: Returns the updated document instead of the old one.
    // - { runValidators: true }: Runs schema validation triggers for modified fields.
    const updatedDocument = await Document.findByIdAndUpdate(
      id,
      { title, content, category, status, priority, tags },
      { new: true, runValidators: true }
    );

    if (!updatedDocument) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or could not be updated'
      });
    }

    console.log(`✏️ Document updated successfully: ${updatedDocument._id}`);
    res.status(200).json({
      success: true,
      message: 'Document updated successfully!',
      data: updatedDocument
    });
  } catch (error) {
    next(error);
  }
});

/**
 * 🗑️ DELETE: Remove a document by ID
 * Endpoint: DELETE /api/documents/:id
 */
app.delete('/api/documents/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Operation: Locate a document and delete it from the collection.
    const deletedDocument = await Document.findByIdAndDelete(id);

    if (!deletedDocument) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or could not be deleted'
      });
    }

    console.log(`🗑️ Document deleted successfully: ${deletedDocument._id}`);
    res.status(200).json({
      success: true,
      message: 'Document deleted successfully!',
      data: deletedDocument
    });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// 3. GLOBAL ERROR HANDLER MIDDLEWARE
// ==========================================

app.use((err, req, res, next) => {
  console.error('❌ Error Intercepted:', err);

  // Check if error is a Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: messages
    });
  }

  // Check if error is a Mongoose Cast Error (Invalid MongoDB Object ID format)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({
      success: false,
      message: 'Invalid Database ID format'
    });
  }

  // Fallback for generic server errors
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: err.message
  });
});

// Start Express server listening
app.listen(PORT, () => {
  console.log(`🚀 Synapse Docs server running on http://localhost:${PORT}`);
});
