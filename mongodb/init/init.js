// MongoDB initialization script for Gazing Head project
// This script runs when the MongoDB container starts for the first time

// Switch to the gazing_head database
const gazingHeadDb = db.getSiblingDB('gazing_head');

// Create collections
gazingHeadDb.createCollection('artworks');
gazingHeadDb.createCollection('persons');
gazingHeadDb.createCollection('categories');
gazingHeadDb.createCollection('artistic_movements');
gazingHeadDb.createCollection('keywords');

// Create indexes for better performance based on actual Zetcom data structure
gazingHeadDb.artworks.createIndex({ Id: 1 }, { unique: true });
gazingHeadDb.artworks.createIndex({ ObjTitleTxt: 1 });
gazingHeadDb.artworks.createIndex({ ObjPersonSortTxt: 1 });
gazingHeadDb.artworks.createIndex({ ObjDateSortTxt: 1 });
gazingHeadDb.artworks.createIndex({ 'ObjCategoryVoc.LabelTxt_en': 1 });
gazingHeadDb.artworks.createIndex({ ObjCurrentLocationTxt: 1 });
gazingHeadDb.artworks.createIndex({ ObjAcquisitionYearTxt: 1 });

gazingHeadDb.persons.createIndex({ Id: 1 }, { unique: true });
gazingHeadDb.persons.createIndex({ PerPersonSortTxt: 1 });
gazingHeadDb.persons.createIndex({ PerBirthYearTxt: 1 });
gazingHeadDb.persons.createIndex({ PerPersonTxt_en: 1 });
gazingHeadDb.persons.createIndex({ PerPersonTxt_de: 1 });

gazingHeadDb.categories.createIndex({ name_en: 1 });
gazingHeadDb.categories.createIndex({ name_de: 1 });

gazingHeadDb.artistic_movements.createIndex({ name_en: 1 });
gazingHeadDb.artistic_movements.createIndex({ name_de: 1 });

gazingHeadDb.keywords.createIndex({ name_en: 1 });
gazingHeadDb.keywords.createIndex({ name_de: 1 });

// Database structure is ready for data seeding
// Sample data will be loaded via the data seeding script

print('MongoDB initialization completed successfully!');
print('Database: gazing_head');
print(
  'Collections created: artworks, persons, categories, artistic_movements, keywords'
);
