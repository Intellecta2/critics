// Optional initial import. Never overwrite a title or clear an existing collection.
require('dotenv').config();
const mongoose = require('mongoose');
const Content = require('./models/Content');
const catalog = require('../my-app/src/data/catalog.json');

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('Missing database configuration');
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB || 'critics' });
  const result = await Content.bulkWrite(catalog.map(item => ({
    updateOne: {
      filter: { title: item.title, year: item.year },
      update: { $setOnInsert: item }, upsert: true, timestamps: false
    }
  })));
  console.log('Added %d titles', result.upsertedCount);
}
seed().catch(err => {
  console.error('Catalog import failed', err.name);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
