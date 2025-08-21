// MongoDB initialization script for Gazing Head project
// This script runs when the MongoDB container starts for the first time

// Switch to the gazing_head database
db = db.getSiblingDB('gazing_head');

// Create collections
db.createCollection('artworks');
db.createCollection('persons');
db.createCollection('categories');
db.createCollection('artistic_movements');
db.createCollection('keywords');

// Create indexes for better performance based on actual Zetcom data structure
db.artworks.createIndex({ "Id": 1 }, { unique: true });
db.artworks.createIndex({ "ObjTitleTxt": 1 });
db.artworks.createIndex({ "ObjPersonSortTxt": 1 });
db.artworks.createIndex({ "ObjDateSortTxt": 1 });
db.artworks.createIndex({ "ObjCategoryVoc.LabelTxt_en": 1 });
db.artworks.createIndex({ "ObjCurrentLocationTxt": 1 });
db.artworks.createIndex({ "ObjAcquisitionYearTxt": 1 });

db.persons.createIndex({ "Id": 1 }, { unique: true });
db.persons.createIndex({ "PerPersonSortTxt": 1 });
db.persons.createIndex({ "PerBirthYearTxt": 1 });
db.persons.createIndex({ "PerPersonTxt_en": 1 });
db.persons.createIndex({ "PerPersonTxt_de": 1 });

db.categories.createIndex({ "name_en": 1 });
db.categories.createIndex({ "name_de": 1 });

db.artistic_movements.createIndex({ "name_en": 1 });
db.artistic_movements.createIndex({ "name_de": 1 });

db.keywords.createIndex({ "name_en": 1 });
db.keywords.createIndex({ "name_de": 1 });

// Database structure is ready for data seeding
// Sample data will be loaded via the data seeding script

print('MongoDB initialization completed successfully!');
print('Database: gazing_head');
print('Collections created: artworks, persons, categories, artistic_movements, keywords');
