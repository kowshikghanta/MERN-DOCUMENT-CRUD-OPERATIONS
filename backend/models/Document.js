import mongoose from 'mongoose';

// Define the schema for the Document collection
const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Document title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Document content is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Work', 'Personal', 'Ideas', 'Research', 'Templates'],
    default: 'Work'
  },
  status: {
    type: String,
    required: true,
    enum: ['Draft', 'Published', 'Archived'],
    default: 'Draft'
  },
  priority: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium'
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  // Automatically manages createdAt and updatedAt fields
  timestamps: true
});

// Enable text indexing on title and content for dynamic search capabilities
documentSchema.index({ title: 'text', content: 'text' });

// Create the model
const Document = mongoose.model('Document', documentSchema);

export default Document;
