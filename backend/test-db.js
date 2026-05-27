import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Document from './models/Document.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/synapse_docs';

async function runTest() {
  console.log('==================================================');
  console.log('🧪 Mongoose CRUD Operations Test Script starting...');
  console.log('==================================================');

  try {
    // 1. Establish Database Connection
    console.log('\n[1/5] Connection test...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Successfully connected to MongoDB!');

    // Clean up any existing test documents first
    await Document.deleteMany({ title: /Assessment Test/ });

    // 2. CREATE (Insert Document)
    console.log('\n[2/5] Testing Mongoose CREATE operation...');
    const testDoc = new Document({
      title: 'Assessment Test: Intro to Mongoose',
      content: 'This document was inserted automatically by the test script to verify Mongoose query execution.',
      category: 'Research',
      status: 'Draft',
      priority: 'High',
      tags: ['test', 'database', 'cli']
    });

    const savedDoc = await testDoc.save();
    console.log('✅ CREATE Success!');
    console.log('Inserted Document Details:', {
      _id: savedDoc._id,
      title: savedDoc.title,
      category: savedDoc.category,
      status: savedDoc.status,
      createdAt: savedDoc.createdAt
    });

    // 3. READ (Fetch Document)
    console.log('\n[3/5] Testing Mongoose READ operation...');
    const fetchedDoc = await Document.findById(savedDoc._id);
    if (!fetchedDoc) throw new Error('Could not find the inserted document!');
    console.log('✅ READ Success!');
    console.log('Fetched Title:', fetchedDoc.title);
    console.log('Fetched tags:', fetchedDoc.tags);

    // 4. UPDATE (Modify Document)
    console.log('\n[4/5] Testing Mongoose UPDATE operation...');
    // We update the status to 'Published' and append a new tag
    const updatedDoc = await Document.findByIdAndUpdate(
      savedDoc._id,
      { 
        status: 'Published',
        $push: { tags: 'updated-via-mongoose' } 
      },
      { new: true, runValidators: true }
    );
    console.log('✅ UPDATE Success!');
    console.log('Updated Status:', updatedDoc.status);
    console.log('Updated Tags Array:', updatedDoc.tags);

    // 5. DELETE (Remove Document)
    console.log('\n[5/5] Testing Mongoose DELETE operation...');
    const deletedDoc = await Document.findByIdAndDelete(savedDoc._id);
    if (!deletedDoc) throw new Error('Could not delete the document!');
    console.log('✅ DELETE Success!');
    console.log('Deleted Document ID:', deletedDoc._id);

    // Confirm it's gone
    const verifyDeletion = await Document.findById(savedDoc._id);
    console.log('Deletion verification check:', verifyDeletion === null ? '🧹 Document confirmed deleted!' : '❌ Document still exists!');

  } catch (error) {
    console.error('\n❌ CRUD Operation Failed with error:', error);
  } finally {
    // Gracefully terminate the mongoose connection
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed. Test completed.');
    console.log('==================================================');
  }
}

runTest();
