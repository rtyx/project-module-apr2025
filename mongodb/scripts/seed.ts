#!/usr/bin/env node

// Environment variables are loaded automatically by Node.js --env-file flag
import fs from 'fs';
import path from 'path';
import { zetcomClient } from '../../app/lib/zetcom/client';
import { clientPromise, getCollection } from '../config';

interface SeedOptions {
  artworks?: boolean;
  persons?: boolean;
  fetch?: boolean;
}

async function seedDatabase(options: SeedOptions = {}) {
  const { artworks = true, persons = true, fetch = false } = options;

  if (fetch) {
    console.log('📥 Starting data fetch from Zetcom API...');
    console.log(`Options: artworks=${artworks}, persons=${persons}`);
  } else {
    console.log('🌱 Starting MongoDB data seeding...');
    console.log(`Options: artworks=${artworks}, persons=${persons}`);
  }

  try {
    // Validate Zetcom configuration
    const configValidation = zetcomClient.validateConfig();
    if (!configValidation.isValid) {
      console.error('❌ Zetcom configuration is invalid:');
      configValidation.errors.forEach(error => console.error(`  - ${error}`));
      return;
    }
    console.log('✅ Zetcom configuration is valid');

    if (fetch) {
      // Fetch mode: get data from API and save to JSON
      if (artworks) {
        await fetchAndSaveArtworks();
      }
      if (persons) {
        await fetchAndSavePersons();
      }
      console.log('🎉 Data fetching completed successfully!');
    } else {
      // Seed mode: load from JSON and insert into MongoDB
      if (artworks) {
        await seedArtworksFromJson();
        await seedCategoriesFromArtworks();
        await seedArtisticMovementsFromArtworks();
        await seedKeywordsFromArtworks();
      }
      if (persons) {
        await seedPersonsFromJson();
      }
      console.log('🎉 Database seeding completed successfully!');
    }
  } catch (error) {
    console.error('❌ Error during operation:', error);
    process.exit(1);
  } finally {
    // Always close the MongoDB connection
    try {
      const client = await clientPromise;
      await client.close();
      console.log('🔌 MongoDB connection closed');
    } catch (closeError) {
      console.log('⚠️  Error closing MongoDB connection:', closeError);
    }
    process.exit(0);
  }
}

async function fetchAndSaveArtworks() {
  console.log('\n🖼️  Fetching artworks from Zetcom API...');

  try {
    // Get all artworks from Zetcom
    const artworksData = await zetcomClient.exportMultipleObjects(
      undefined, // Use default export ID
      `<application xmlns="http://www.zetcom.com/ria/ws/module/search" version="1.1">
        <modules>
          <module name="Object">
            <search>
              <!-- Get all artworks -->
            </search>
          </module>
        </modules>
      </application>`
    );

    // Convert ArrayBuffer to string (assuming JSON format)
    const artworksJson = new TextDecoder().decode(artworksData);
    const artworks = JSON.parse(artworksJson);

    if (Array.isArray(artworks)) {
      // Save to JSON file
      const jsonPath = path.join(__dirname, '../init/eMP_Object_Export.json');
      fs.writeFileSync(jsonPath, JSON.stringify(artworks, null, 2));
      console.log(
        `✅ Fetched and saved ${artworks.length} artworks to init/eMP_Object_Export.json`
      );
      return artworks;
    } else {
      console.log('⚠️  Received non-array data from Zetcom API');
      console.log('Data structure:', Object.keys(artworks));
      return null;
    }
  } catch (error) {
    console.error('❌ Error fetching artworks:', error);
    throw error;
  }
}

async function seedArtworksFromJson() {
  console.log('\n🖼️  Seeding artworks from JSON file...');

  try {
    const jsonPath = path.join(__dirname, '../init/eMP_Object_Export.json');

    if (!fs.existsSync(jsonPath)) {
      throw new Error(
        'eMP_Object_Export.json not found. Run fetch step first.'
      );
    }

    // Read and parse the JSON file
    const jsonData = fs.readFileSync(jsonPath, 'utf8');
    const artworks = JSON.parse(jsonData);

    if (Array.isArray(artworks)) {
      // Insert artworks into MongoDB
      const collection = await getCollection('artworks');

      // Clear existing artworks
      await collection.deleteMany({});
      console.log('🗑️  Cleared existing artworks');

      // Insert new artworks
      const result = await collection.insertMany(artworks);
      console.log(
        `✅ Inserted ${Object.keys(result.insertedIds).length} artworks from JSON file`
      );
    } else {
      console.log('⚠️  JSON file does not contain an array of artworks');
      console.log('Data structure:', Object.keys(artworks));
    }
  } catch (error) {
    console.error('❌ Error seeding artworks from JSON:', error);
    throw error;
  }
}

async function fetchAndSavePersons() {
  console.log('\n👥 Fetching persons from Zetcom API...');

  try {
    // Get all persons from Zetcom
    const personsData = await zetcomClient.exportMultiplePersons(
      undefined, // Use default export ID
      `<application xmlns="http://www.zetcom.com/ria/ws/module/search" version="1.1">
        <modules>
          <module name="Person">
            <search>
              <!-- Get all persons -->
            </search>
          </module>
        </modules>
      </application>`
    );

    // Convert ArrayBuffer to string (assuming JSON format)
    const personsJson = new TextDecoder().decode(personsData);
    const persons = JSON.parse(personsJson);

    if (Array.isArray(persons)) {
      // Save to JSON file
      const jsonPath = path.join(__dirname, '../init/eMP_Person_Export.json');
      fs.writeFileSync(jsonPath, JSON.stringify(persons, null, 2));
      console.log(
        `✅ Fetched and saved ${persons.length} persons to init/eMP_Person_Export.json`
      );
      return persons;
    } else {
      console.log('⚠️  Received non-array data from Zetcom API');
      console.log('Data structure:', Object.keys(persons));
      return null;
    }
  } catch (error) {
    console.error('❌ Error fetching persons:', error);
    throw error;
  }
}

async function seedPersonsFromJson() {
  console.log('\n👥 Seeding persons from JSON file...');

  try {
    const jsonPath = path.join(__dirname, '../init/eMP_Person_Export.json');

    if (!fs.existsSync(jsonPath)) {
      throw new Error(
        'eMP_Person_Export.json not found. Run fetch step first.'
      );
    }

    // Read and parse the JSON file
    const jsonData = fs.readFileSync(jsonPath, 'utf8');
    const persons = JSON.parse(jsonData);

    if (Array.isArray(persons)) {
      // Insert persons into MongoDB
      const collection = await getCollection('persons');

      // Clear existing persons
      await collection.deleteMany({});
      console.log('🗑️  Cleared existing persons');

      // Insert new persons
      const result = await collection.insertMany(persons);
      console.log(
        `✅ Inserted ${Object.keys(result.insertedIds).length} persons from JSON file`
      );
    } else {
      console.log('⚠️  JSON file does not contain an array of persons');
      console.log('Data structure:', Object.keys(persons));
    }
  } catch (error) {
    console.error('❌ Error seeding persons from JSON:', error);
    throw error;
  }
}

async function seedCategoriesFromArtworks() {
  console.log('\n🏷️  Seeding categories from artworks data...');

  try {
    const artworksCollection = await getCollection('artworks');
    const categoriesCollection = await getCollection('categories');

    // Clear existing categories
    await categoriesCollection.deleteMany({});
    console.log('🗑️  Cleared existing categories');

    // Extract unique categories from artworks (both German and English)
    const categories = await artworksCollection
      .aggregate([
        {
          $match: {
            'ObjCategoryVoc.LabelTxt_en': { $exists: true, $ne: null },
          },
        },
        {
          $group: {
            _id: '$ObjCategoryVoc.LabelTxt_en',
            name_en: { $first: '$ObjCategoryVoc.LabelTxt_en' },
            name_de: { $first: '$ObjCategoryVoc.LabelTxt_de' },
            nodeId: { $first: '$ObjCategoryVoc.NodeId' },
          },
        },
        { $project: { name_en: 1, name_de: 1, nodeId: 1, _id: 0 } },
      ])
      .toArray();

    if (categories.length > 0) {
      const result = await categoriesCollection.insertMany(categories as any[]);
      console.log(
        `✅ Inserted ${Object.keys(result.insertedIds).length} categories from artworks data`
      );
    } else {
      console.log('⚠️  No categories found in artworks data');
    }
  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    throw error;
  }
}

async function seedArtisticMovementsFromArtworks() {
  console.log('\n🎨 Seeding artistic movements from artworks data...');

  try {
    const artworksCollection = await getCollection('artworks');
    const movementsCollection = await getCollection('artistic_movements');

    // Clear existing artistic movements
    await movementsCollection.deleteMany({});
    console.log('🗑️  Cleared existing artistic movements');

    // Extract unique artistic movements from artworks (both German and English)
    const movements = await artworksCollection
      .aggregate([
        { $unwind: '$ObjContentDescriptionGrp' },
        {
          $match: {
            'ObjContentDescriptionGrp.ObjArtisticCurrencVoc.LabelTxt_en': {
              $exists: true,
              $ne: null,
            },
          },
        },
        {
          $group: {
            _id: '$ObjContentDescriptionGrp.ObjArtisticCurrencVoc.LabelTxt_en',
            name_en: {
              $first:
                '$ObjContentDescriptionGrp.ObjArtisticCurrencVoc.LabelTxt_en',
            },
            name_de: {
              $first:
                '$ObjContentDescriptionGrp.ObjArtisticCurrencVoc.LabelTxt_de',
            },
            nodeId: {
              $first: '$ObjContentDescriptionGrp.ObjArtisticCurrencVoc.NodeId',
            },
          },
        },
        { $project: { name_en: 1, name_de: 1, nodeId: 1, _id: 0 } },
      ])
      .toArray();

    if (movements.length > 0) {
      const result = await movementsCollection.insertMany(movements as any[]);
      console.log(
        `✅ Inserted ${Object.keys(result.insertedIds).length} artistic movements from artworks data`
      );
    } else {
      console.log('⚠️  No artistic movements found in artworks data');
    }
  } catch (error) {
    console.error('❌ Error seeding artistic movements:', error);
    throw error;
  }
}

async function seedKeywordsFromArtworks() {
  console.log('\n🔑 Seeding keywords from artworks data...');

  try {
    const artworksCollection = await getCollection('artworks');
    const keywordsCollection = await getCollection('keywords');

    // Clear existing keywords
    await keywordsCollection.deleteMany({});
    console.log('🗑️  Cleared existing keywords');

    // Extract unique keywords from artworks (both German and English)
    const keywords = await artworksCollection
      .aggregate([
        { $unwind: '$ObjContentDescriptionGrp' },
        {
          $match: {
            'ObjContentDescriptionGrp.ObjKeyWordVoc.LabelTxt_en': {
              $exists: true,
              $ne: null,
            },
          },
        },
        {
          $group: {
            _id: '$ObjContentDescriptionGrp.ObjKeyWordVoc.LabelTxt_en',
            name_en: {
              $first: '$ObjContentDescriptionGrp.ObjKeyWordVoc.LabelTxt_en',
            },
            name_de: {
              $first: '$ObjContentDescriptionGrp.ObjKeyWordVoc.LabelTxt_de',
            },
            nodeId: {
              $first: '$ObjContentDescriptionGrp.ObjKeyWordVoc.NodeId',
            },
          },
        },
        { $project: { name_en: 1, name_de: 1, nodeId: 1, _id: 0 } },
      ])
      .toArray();

    if (keywords.length > 0) {
      const result = await keywordsCollection.insertMany(keywords as any[]);
      console.log(
        `✅ Inserted ${Object.keys(result.insertedIds).length} keywords from artworks data`
      );
    } else {
      console.log('⚠️  No keywords found in artworks data');
    }
  } catch (error) {
    console.error('❌ Error seeding keywords:', error);
    throw error;
  }
}

// CLI handling
async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: pnpm seed [options]

Options:
  --fetch              Fetch data from Zetcom API and save to JSON files
  --artworks-only     Seed/fetch only artworks
  --persons-only      Seed/fetch only persons
  --help, -h          Show this help message

Examples:
  pnpm fetch                    # Fetch both artworks and persons from API
  pnpm fetch --artworks-only   # Fetch only artworks from API
  pnpm seed                    # Seed both artworks and persons from JSON (default)
  pnpm seed --artworks-only   # Seed only artworks from JSON
    `);
    return;
  }

  const options: SeedOptions = {
    artworks: !args.includes('--persons-only'),
    persons: !args.includes('--artworks-only'),
    fetch: args.includes('--fetch'),
  };

  await seedDatabase(options);
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

export {
  fetchAndSaveArtworks,
  fetchAndSavePersons,
  seedArtworksFromJson,
  seedDatabase,
  seedPersonsFromJson,
};
