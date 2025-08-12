import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

// Type for the JSON data structure
type ArtworkJsonData = {
  Id: number;
  "Inv. Nr.": string;
  ObjTitleTxt: string;
  ObjTitleDateTxt_en: string;
  ObjTitleDateTxt_de: string;
  ObjTitleFurtherTxt_en: string;
  ObjTitleFurtherTxt_de: string;
  ObjDateTxt_en: string;
  ObjDateTxt_de: string;
  ObjDateSortTxt: string;
  ObjBriefDescriptionTxt_en: string;
  ObjBriefDescriptionTxt_de: string;
  ObjBriefDescriptionSourceTxt_en: string;
  ObjBriefDescriptionSourceTxt_de: string;
  ObjMaterialTechniqueTxt_en: string;
  ObjMaterialTechniqueTxt_de: string;
  ObjDimensionsTxt_en: string;
  ObjDimensionsTxt_de: string;
  ObjDurationTxt_en: string;
  ObjDurationTxt_de: string;
  ObjCreditlineTxt_en: string;
  ObjCreditlineTxt_de: string;
  ObjInscriptionTxt_en: string;
  ObjInscriptionTxt_de: string;
  ObjInscriptionsMarks_en: string;
  ObjInscriptionsMarks_de: string;
  ObjLiteratureTxt: string;
  ObjOnViewTxt_en: string;
  ObjOnViewTxt_de: string;
  ObjBernerAmpelTxt_en: string;
  ObjBernerAmpelTxt_de: string;
  ObjAboutProvenanceTxt_en: string;
  ObjAboutProvenanceTxt_de: string;
  ObjProvenanceCategoryTxt_en: string;
  ObjProvenanceCategoryTxt_de: string;
  ObjProvenancePlaceholderTxt_en: string;
  ObjProvenancePlaceholderTxt_de: string;
  ObjProvenanceWithoutDateTxt_en: string;
  ObjProvenanceWithoutDateTxt_de: string;
  ObjProvenanceLitTxt: string;
  ObjProvenanceInternetPublicBoo: boolean;
  ObjRecentAcquisitionBoo: boolean;
  ObjMultiplePersonsBoo: boolean;
  ObjLocationCountTxt: number;
  ObjObjectNumberTxt: string;
  ObjOtherNumberTxt: string;
  ObjEncodedIdTxt: string;
  ObjPersonSortTxt: string;
  ObjPersonListTxt_en: string;
  ObjPersonListTxt_de: string;
  ObjPersonMasonryTxt_en: string;
  ObjPersonMasonryTxt_de: string;
  ObjPersonWorksCountTxt_en: string;
  ObjPersonWorksCountTxt_de: string;
  ObjWorksCountTxt_en: string;
  ObjWorksCountTxt_de: string;
  ObjCurrentLocationTxt: string;
  ObjAcquisitionYearTxt: string;
  ObjCategoryVoc: any;
  ObjSystematicsVoc: any;
  ObjContentDescriptionGrp: any[];
  ObjMultimediaRef: any;
  ObjMultimediaMainImageRef: any;
  ObjPersonRef: any;
  ObjPersonMultipleRef: any;
  ObjObjectARef: any;
  ObjObjectBRef: any;
  ObjObjectGroupRef: any;
  ObjCurrentLocationGrp: any[];
  ObjOwnershipGrp: any[];
  ObjOwnershipStatusGrp: any[];
  ObjOnlineCollectionRef: any;
  ObjObjectAMulRef: any[];
  ObjObjectBMulRef: any[];
  __lastModified: string;
};

// Type for the persons JSON data structure
type PersonJsonData = {
  Id: number;
  PerBirthYearTxt: number;
  PerDateTxt_de: string;
  PerDateTxt_en: string;
  PerGNDLinkTxt: string;
  PerObjectRef: any;
  PerPersonSortTxt: string;
  PerPersonTxt_de: string;
  PerPersonTxt_en: string;
  PerURLGrp: any[];
  __lastModified: string;
};

export async function seedConsolidated() {
  console.log('🚀 Starting consolidated seeding process...');
  
  try {
    // Read the JSON data once
    console.log('📖 Reading JSON data...');
    const artworksPath = path.join(__dirname, 'eMP_Object_Export.json');
    const personsPath = path.join(__dirname, 'eMP_Person_Export.json');
    
    const artworks: ArtworkJsonData[] = JSON.parse(fs.readFileSync(artworksPath, 'utf8'));
    const persons: PersonJsonData[] = JSON.parse(fs.readFileSync(personsPath, 'utf8'));
    
    console.log(`📊 Loaded ${artworks.length} artworks from JSON`);
    console.log(`👥 Loaded ${persons.length} persons from JSON`);

    console.log('\n🧹 Clearing existing data...');
    
    // Clear all tables in reverse dependency order
    await prisma.contentDescription.deleteMany();
    await prisma.multimediaObjectReference.deleteMany();
    await prisma.multimediaItem.deleteMany();
    await prisma.personReference.deleteMany();
    await prisma.objectReference.deleteMany();
    await prisma.objectGroupReference.deleteMany();
    await prisma.currentLocationReference.deleteMany();
    await prisma.ownershipStatusReference.deleteMany();
    await prisma.ownershipEntry.deleteMany();
    await prisma.onlineCollectionReference.deleteMany();
    await prisma.object.deleteMany();
    await prisma.artisticMovement.deleteMany();
    await prisma.keyword.deleteMany();
    await prisma.place.deleteMany();
    await prisma.contentType.deleteMany();
    await prisma.person.deleteMany();
    await prisma.currentLocation.deleteMany();
    await prisma.ownershipStatusCategory.deleteMany();
    await prisma.multimediaInternetVoc.deleteMany();
    await prisma.category.deleteMany();
    await prisma.systematic.deleteMany();
    
    console.log('✅ All existing data cleared');

    // Step 1: Extract and insert reference entities (no foreign key dependencies)
    console.log('\n📚 Step 1: Seeding reference entities...');
    
    // Extract categories
    const uniqueCategories = new Map();
    artworks.forEach(artwork => {
      if (artwork.ObjCategoryVoc?.NodeId) {
        const { NodeId, LabelTxt_en, LabelTxt_de, LabelTxt_ab, LabelTxt_aa } = artwork.ObjCategoryVoc;
        if (NodeId && LabelTxt_de) {
          uniqueCategories.set(NodeId, {
            id: NodeId,
            nameEn: LabelTxt_en || null,
            nameDe: LabelTxt_de,
            nameEnPl: LabelTxt_ab || null,
            nameDePl: LabelTxt_aa || null
          });
        }
      }
    });
    
    // Extract systematics
    const uniqueSystematics = new Map();
    artworks.forEach(artwork => {
      if (artwork.ObjSystematicsVoc?.NodeId) {
        const { NodeId, LabelTxt_en, LabelTxt_de } = artwork.ObjSystematicsVoc;
        if (NodeId && LabelTxt_de) {
          uniqueSystematics.set(NodeId, {
            id: NodeId,
            nameEn: LabelTxt_en || null,
            nameDe: LabelTxt_de
          });
        }
      }
    });

    // Insert categories and systematics
    if (uniqueCategories.size > 0) {
      await prisma.category.createMany({
        data: Array.from(uniqueCategories.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniqueCategories.size} categories`);
    }

    if (uniqueSystematics.size > 0) {
      await prisma.systematic.createMany({
        data: Array.from(uniqueSystematics.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniqueSystematics.size} systematics`);
    }

    // Step 2: Extract and insert content-related reference entities
    console.log('\n📝 Step 2: Seeding content reference entities...');
    
    const uniqueArtisticMovements = new Map();
    const uniqueKeywords = new Map();
    const uniquePlaces = new Map();
    const uniqueContentTypes = new Map();
    
    artworks.forEach(artwork => {
      if (artwork.ObjContentDescriptionGrp && Array.isArray(artwork.ObjContentDescriptionGrp)) {
        artwork.ObjContentDescriptionGrp.forEach(contentDesc => {
          // Extract artistic movements
          if (contentDesc.ObjArtisticCurrencVoc?.NodeId) {
            const { NodeId, LabelTxt_en, LabelTxt_de } = contentDesc.ObjArtisticCurrencVoc;
            if (NodeId && LabelTxt_en && LabelTxt_de) {
              uniqueArtisticMovements.set(NodeId, {
                id: NodeId,
                nameEn: LabelTxt_en,
                nameDe: LabelTxt_de
              });
            }
          }
          
          // Extract keywords
          if (contentDesc.ObjKeyWordVoc?.NodeId) {
            const { NodeId, LabelTxt_en, LabelTxt_de } = contentDesc.ObjKeyWordVoc;
            if (NodeId && (LabelTxt_de || LabelTxt_en)) {
              uniqueKeywords.set(NodeId, {
                id: NodeId,
                nameEn: LabelTxt_en || null,
                nameDe: LabelTxt_de || LabelTxt_en || 'Unknown'
              });
            }
          }
          
          // Extract places
          if (contentDesc.ObjPlaceGNDVoc?.NodeId) {
            const { NodeId, LabelTxt_en, LabelTxt_de } = contentDesc.ObjPlaceGNDVoc;
            if (NodeId && LabelTxt_de) {
              uniquePlaces.set(NodeId, {
                id: NodeId,
                nameEn: LabelTxt_en || null,
                nameDe: LabelTxt_de
              });
            }
          }
          
          // Extract content types
          if (contentDesc.ObjTypeVoc?.NodeId) {
            const { NodeId, LabelTxt_en, LabelTxt_de } = contentDesc.ObjTypeVoc;
            if (NodeId && LabelTxt_de) {
              uniqueContentTypes.set(NodeId, {
                id: NodeId,
                nameEn: LabelTxt_en || null,
                nameDe: LabelTxt_de
              });
            }
          }
        });
      }
    });

    // Insert content reference entities
    if (uniqueArtisticMovements.size > 0) {
      await prisma.artisticMovement.createMany({
        data: Array.from(uniqueArtisticMovements.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniqueArtisticMovements.size} artistic movements`);
    }

    if (uniqueKeywords.size > 0) {
      await prisma.keyword.createMany({
        data: Array.from(uniqueKeywords.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniqueKeywords.size} keywords`);
    }

    if (uniquePlaces.size > 0) {
      await prisma.place.createMany({
        data: Array.from(uniquePlaces.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniquePlaces.size} places`);
    }

    if (uniqueContentTypes.size > 0) {
      await prisma.contentType.createMany({
        data: Array.from(uniqueContentTypes.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniqueContentTypes.size} content types`);
    }

    // Step 3: Extract and insert person entities
    console.log('\n👥 Step 3: Seeding person entities...');
    
    const uniquePersons = new Map();
    
    // First, extract basic person data from artworks
    artworks.forEach(artwork => {
      if (artwork.ObjPersonRef?.Items) {
        artwork.ObjPersonRef.Items.forEach((personItem: any) => {
          const referencedId = personItem.ReferencedId;
          if (!uniquePersons.has(referencedId)) {
            uniquePersons.set(referencedId, {
              id: referencedId,
              nameEn: personItem.LinkLabelTxt_en || '',
              nameDe: personItem.LinkLabelTxt_de || '',
              dateEn: personItem.PerDateTxt_en || null,
              dateDe: personItem.PerDateTxt_de || null,
              birthYear: null,
              gndLink: null,
              sortName: null,
              urls: null,
              objectReferences: null
            });
          }
        });
      }
    });
    
    // Then, enhance with detailed data from persons JSON
    persons.forEach(person => {
      const personId = person.Id;
      if (uniquePersons.has(personId)) {
        const existingPerson = uniquePersons.get(personId);
        uniquePersons.set(personId, {
          ...existingPerson,
          birthYear: person.PerBirthYearTxt || null,
          gndLink: person.PerGNDLinkTxt || null,
          sortName: person.PerPersonSortTxt || null,
          urls: person.PerURLGrp || null,
          objectReferences: person.PerObjectRef || null
        });
      } else {
        // Add persons that might not be referenced in artworks but exist in persons JSON
        uniquePersons.set(personId, {
          id: personId,
          nameEn: person.PerPersonTxt_en || '',
          nameDe: person.PerPersonTxt_de || '',
          dateEn: person.PerDateTxt_en || null,
          dateDe: person.PerDateTxt_de || null,
          birthYear: person.PerBirthYearTxt || null,
          gndLink: person.PerGNDLinkTxt || null,
          sortName: person.PerPersonSortTxt || null,
          urls: person.PerURLGrp || null,
          objectReferences: person.PerObjectRef || null
        });
      }
    });

    if (uniquePersons.size > 0) {
      await prisma.person.createMany({
        data: Array.from(uniquePersons.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniquePersons.size} persons (enhanced with detailed data)`);
    }

    // Step 4: Extract and insert current location entities
    console.log('\n📍 Step 4: Seeding current location entities...');
    
    const uniqueCurrentLocations = new Map();
    artworks.forEach(artwork => {
      if (artwork.ObjCurrentLocationGrp && Array.isArray(artwork.ObjCurrentLocationGrp)) {
        artwork.ObjCurrentLocationGrp.forEach(locationGroup => {
          if (locationGroup.LocationRoomVoc?.NodeId) {
            const { NodeId, LabelTxt_en, LabelTxt_de } = locationGroup.LocationRoomVoc;
            if (NodeId && (LabelTxt_de || LabelTxt_en)) {
              uniqueCurrentLocations.set(NodeId, {
                id: NodeId,
                nameEn: LabelTxt_en || null,
                nameDe: LabelTxt_de || LabelTxt_en || 'Unknown'
              });
            }
          }
        });
      }
    });

    if (uniqueCurrentLocations.size > 0) {
      await prisma.currentLocation.createMany({
        data: Array.from(uniqueCurrentLocations.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniqueCurrentLocations.size} current locations`);
    }

    // Step 5: Extract and insert ownership status category entities
    console.log('\n🏷️ Step 5: Seeding ownership status category entities...');
    
    const uniqueOwnershipStatusCategories = new Map();
    artworks.forEach(artwork => {
      if (artwork.ObjOwnershipStatusGrp && Array.isArray(artwork.ObjOwnershipStatusGrp)) {
        artwork.ObjOwnershipStatusGrp.forEach(statusGroup => {
          if (statusGroup.CategoryVoc?.NodeId) {
            const nodeId = statusGroup.CategoryVoc.NodeId;
            if (!uniqueOwnershipStatusCategories.has(nodeId)) {
              uniqueOwnershipStatusCategories.set(nodeId, {
                id: nodeId,
                nameEn: statusGroup.CategoryVoc.LabelTxt_en || null,
                nameDe: statusGroup.CategoryVoc.LabelTxt_de || null
              });
            }
          }
        });
      }
    });

    if (uniqueOwnershipStatusCategories.size > 0) {
      await prisma.ownershipStatusCategory.createMany({
        data: Array.from(uniqueOwnershipStatusCategories.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniqueOwnershipStatusCategories.size} ownership status categories`);
    }

    // Step 6: Extract and insert multimedia internet vocabulary entities
    console.log('\n🌐 Step 6: Seeding multimedia internet vocabulary entities...');
    
    const uniqueMultimediaInternetVoc = new Map();
    artworks.forEach(artwork => {
      if (artwork.ObjMultimediaRef?.Items) {
        artwork.ObjMultimediaRef.Items.forEach(multimediaItem => {
          if (multimediaItem.MulInternetVoc?.NodeId) {
            const { NodeId, LabelTxt_de } = multimediaItem.MulInternetVoc;
            if (NodeId && LabelTxt_de) {
              uniqueMultimediaInternetVoc.set(NodeId, {
                id: NodeId,
                nameDe: LabelTxt_de
              });
            }
          }
        });
      }
    });

    if (uniqueMultimediaInternetVoc.size > 0) {
      await prisma.multimediaInternetVoc.createMany({
        data: Array.from(uniqueMultimediaInternetVoc.values()),
        skipDuplicates: true
      });
      console.log(`✅ Inserted ${uniqueMultimediaInternetVoc.size} multimedia internet vocabulary entities`);
    }

    // Step 7: Insert main artwork objects
    console.log('\n🎨 Step 7: Seeding main artwork objects...');
    
    const artworkData = artworks.map(artwork => {
      const lastModified = artwork.__lastModified ? new Date(artwork.__lastModified) : null;
      
      return {
        id: artwork.Id,
        titleTxt: artwork.ObjTitleTxt || null,
        titleDateEn: artwork.ObjTitleDateTxt_en || null,
        titleDateDe: artwork.ObjTitleDateTxt_de || null,
        titleFurtherEn: artwork.ObjTitleFurtherTxt_en || null,
        titleFurtherDe: artwork.ObjTitleFurtherTxt_de || null,
        dateEn: artwork.ObjDateTxt_en || null,
        dateDe: artwork.ObjDateTxt_de || null,
        dateSort: artwork.ObjDateSortTxt || null,
        briefDescriptionEn: artwork.ObjBriefDescriptionTxt_en || null,
        briefDescriptionDe: artwork.ObjBriefDescriptionTxt_de || null,
        briefDescriptionSourceEn: artwork.ObjBriefDescriptionSourceTxt_en || null,
        briefDescriptionSourceDe: artwork.ObjBriefDescriptionSourceTxt_de || null,
        materialTechniqueEn: artwork.ObjMaterialTechniqueTxt_en || null,
        materialTechniqueDe: artwork.ObjMaterialTechniqueTxt_de || null,
        dimensionsEn: artwork.ObjDimensionsTxt_en || null,
        dimensionsDe: artwork.ObjDimensionsTxt_de || null,
        durationEn: artwork.ObjDurationTxt_en || null,
        durationDe: artwork.ObjDurationTxt_de || null,
        creditlineEn: artwork.ObjCreditlineTxt_en || null,
        creditlineDe: artwork.ObjCreditlineTxt_de || null,
        inscriptionEn: artwork.ObjInscriptionTxt_en || null,
        inscriptionDe: artwork.ObjInscriptionTxt_de || null,
        inscriptionsMarksEn: artwork.ObjInscriptionsMarks_en || null,
        inscriptionsMarksDe: artwork.ObjInscriptionsMarks_de || null,
        literature: artwork.ObjLiteratureTxt || null,
        onViewEn: artwork.ObjOnViewTxt_en || null,
        onViewDe: artwork.ObjOnViewTxt_de || null,
        currentLocation: artwork.ObjCurrentLocationTxt || null,
        locationCount: typeof artwork.ObjLocationCountTxt === 'number' ? artwork.ObjLocationCountTxt : null,
        inventoryKey: artwork["Inv. Nr."] || null,
        objectNumber: artwork.ObjObjectNumberTxt || null,
        otherNumber: artwork.ObjOtherNumberTxt || null,
        encodedId: artwork.ObjEncodedIdTxt || null,
        aboutProvenanceEn: artwork.ObjAboutProvenanceTxt_en || null,
        aboutProvenanceDe: artwork.ObjAboutProvenanceTxt_de || null,
        provenanceCategoryEn: artwork.ObjProvenanceCategoryTxt_en || null,
        provenanceCategoryDe: artwork.ObjProvenanceCategoryTxt_de || null,
        provenancePlaceholderEn: artwork.ObjProvenancePlaceholderTxt_en || null,
        provenancePlaceholderDe: artwork.ObjProvenancePlaceholderTxt_de || null,
        provenanceWithoutDateEn: artwork.ObjProvenanceWithoutDateTxt_en || null,
        provenanceWithoutDateDe: artwork.ObjProvenanceWithoutDateTxt_de || null,
        provenanceLiterature: artwork.ObjProvenanceLitTxt || null,
        provenanceInternetPublic: artwork.ObjProvenanceInternetPublicBoo || null,
        recentAcquisition: artwork.ObjRecentAcquisitionBoo === true || artwork.ObjRecentAcquisitionBoo === false ? artwork.ObjRecentAcquisitionBoo : null,
        acquisitionYear: artwork.ObjAcquisitionYearTxt || null,
        personSort: artwork.ObjPersonSortTxt || null,
        personListEn: artwork.ObjPersonListTxt_en || null,
        personListDe: artwork.ObjPersonListTxt_de || null,
        personMasonryEn: artwork.ObjPersonMasonryTxt_en || null,
        personMasonryDe: artwork.ObjPersonMasonryTxt_de || null,
        personWorksCountEn: artwork.ObjPersonWorksCountTxt_en || null,
        personWorksCountDe: artwork.ObjPersonWorksCountTxt_de || null,
        worksCountEn: artwork.ObjWorksCountTxt_en || null,
        worksCountDe: artwork.ObjWorksCountTxt_de || null,
        multiplePersons: artwork.ObjMultiplePersonsBoo || null,
        bernerAmpelEn: artwork.ObjBernerAmpelTxt_en || null,
        bernerAmpelDe: artwork.ObjBernerAmpelTxt_de || null,
        categoryId: artwork.ObjCategoryVoc?.NodeId || null,
        systematicId: artwork.ObjSystematicsVoc?.NodeId || null,
        categoryVoc: artwork.ObjCategoryVoc || null,
        systematicsVoc: artwork.ObjSystematicsVoc || null,
        contentDescription: artwork.ObjContentDescriptionGrp || null,
        multimediaRef: artwork.ObjMultimediaRef || null,
        multimediaMainImage: artwork.ObjMultimediaMainImageRef || null,
        personRef: artwork.ObjPersonRef || null,
        personMultipleRef: artwork.ObjPersonMultipleRef || null,
        objectARef: artwork.ObjObjectARef || null,
        objectBRef: artwork.ObjObjectBRef || null,
        objectGroupRef: artwork.ObjObjectGroupRef || null,
        currentLocationGroup: artwork.ObjCurrentLocationGrp || null,
        ownershipGroup: artwork.ObjOwnershipGrp || null,
        ownershipStatusGroup: artwork.ObjOwnershipStatusGrp || null,
        onlineCollectionRef: artwork.ObjOnlineCollectionRef || null,
        objectAMulRef: artwork.ObjObjectAMulRef || null,
        objectBMulRef: artwork.ObjObjectBMulRef || null,
        lastModified: lastModified
      };
    });

    // Insert artworks in batches
    const batchSize = 1000;
    for (let i = 0; i < artworkData.length; i += batchSize) {
      const batch = artworkData.slice(i, i + batchSize);
      await prisma.object.createMany({
        data: batch,
        skipDuplicates: true
      });
      console.log(`  Inserted artworks ${i + 1}-${Math.min(i + batchSize, artworkData.length)}/${artworkData.length}`);
    }
    console.log(`✅ Inserted ${artworkData.length} artworks`);

    // Step 8: Insert relationship entities
    console.log('\n🔗 Step 8: Seeding relationship entities...');
    
    // Content descriptions
    console.log('  📝 Processing content descriptions...');
    const contentDescriptionData = [];
    artworks.forEach(artwork => {
      if (artwork.ObjContentDescriptionGrp && Array.isArray(artwork.ObjContentDescriptionGrp)) {
        artwork.ObjContentDescriptionGrp.forEach((contentDesc: any) => {
          const data: any = {
            objectId: artwork.Id,
            personText: contentDesc.ObjPersonTxt || null,
            artisticMovementId: null,
            keywordId: null,
            placeId: null,
            contentTypeId: null,
            originalData: contentDesc
          };
          
          if (contentDesc.ObjArtisticCurrencVoc?.NodeId) {
            data.artisticMovementId = contentDesc.ObjArtisticCurrencVoc.NodeId;
          }
          if (contentDesc.ObjKeyWordVoc?.NodeId) {
            data.keywordId = contentDesc.ObjKeyWordVoc.NodeId;
          }
          if (contentDesc.ObjPlaceGNDVoc?.NodeId) {
            data.placeId = contentDesc.ObjPlaceGNDVoc.NodeId;
          }
          if (contentDesc.ObjTypeVoc?.NodeId) {
            data.contentTypeId = contentDesc.ObjTypeVoc.NodeId;
          }
          
          contentDescriptionData.push(data);
        });
      }
    });

    if (contentDescriptionData.length > 0) {
      for (let i = 0; i < contentDescriptionData.length; i += batchSize) {
        const batch = contentDescriptionData.slice(i, i + batchSize);
        await prisma.contentDescription.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${contentDescriptionData.length} content descriptions`);
    }

    // Person references
    console.log('  👥 Processing person references...');
    const personReferenceData = [];
    artworks.forEach(artwork => {
      if (artwork.ObjPersonRef?.Items) {
        artwork.ObjPersonRef.Items.forEach(personItem => {
          personReferenceData.push({
            objectId: artwork.Id,
            personId: personItem.ReferencedId,
            referencedId: personItem.ReferencedId,
            roleEn: personItem.LinkLabelTxt_en || null,
            roleDe: personItem.LinkLabelTxt_de || null,
            sortOrder: personItem.SortLnu || null,
            originalData: personItem
          });
        });
      }
    });

    if (personReferenceData.length > 0) {
      for (let i = 0; i < personReferenceData.length; i += batchSize) {
        const batch = personReferenceData.slice(i, i + batchSize);
        await prisma.personReference.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${personReferenceData.length} person references`);
    }

    // Object references
    console.log('  🔗 Processing object references...');
    const objectReferenceData = [];
    artworks.forEach(artwork => {
      // Object A references
      if (artwork.ObjObjectARef?.Items) {
        artwork.ObjObjectARef.Items.forEach(item => {
          objectReferenceData.push({
            objectId: artwork.Id,
            referencedId: item.ReferencedId,
            referenceType: 'A',
            titleEn: item.ObjTitleDateTxt_en || null,
            titleDe: item.ObjTitleDateTxt_de || null,
            linkLabelEn: item.LinkLabelTxt_en || null,
            linkLabelDe: item.LinkLabelTxt_de || null,
            hasThumbnails: item.Thumbnails && item.Thumbnails.length > 0,
            thumbnailCount: item.Thumbnails ? item.Thumbnails.length : 0,
            originalData: item
          });
        });
      }
      
      // Object B references
      if (artwork.ObjObjectBRef?.Items) {
        artwork.ObjObjectBRef.Items.forEach(item => {
          objectReferenceData.push({
            objectId: artwork.Id,
            referencedId: item.ReferencedId,
            referenceType: 'B',
            titleEn: item.ObjTitleDateTxt_en || null,
            titleDe: item.ObjTitleDateTxt_de || null,
            linkLabelEn: item.LinkLabelTxt_en || null,
            linkLabelDe: item.LinkLabelTxt_de || null,
            hasThumbnails: item.Thumbnails && item.Thumbnails.length > 0,
            thumbnailCount: item.Thumbnails ? item.Thumbnails.length : 0,
            originalData: item
          });
        });
      }
    });

    if (objectReferenceData.length > 0) {
      for (let i = 0; i < objectReferenceData.length; i += batchSize) {
        const batch = objectReferenceData.slice(i, i + batchSize);
        await prisma.objectReference.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${objectReferenceData.length} object references`);
    }

    // Object group references
    console.log('  📦 Processing object group references...');
    const objectGroupReferenceData = [];
    artworks.forEach(artwork => {
      if (artwork.ObjObjectGroupRef?.Items && artwork.ObjObjectGroupRef.Items.length > 0) {
        const items = artwork.ObjObjectGroupRef.Items;
        const groupSize = items.length;
        const referencedIds = items.map(item => item.ReferencedId);
        
        // Generate unique group ID (simplified version)
        const groupId = `${artwork.Id}-${referencedIds.sort((a, b) => a - b).join('-')}`;
        
        objectGroupReferenceData.push({
          objectId: artwork.Id,
          groupId,
          groupSize,
          referencedIds,
          originalData: {
            moduleTxt: artwork.ObjObjectGroupRef.ModuleTxt,
            totalSize: artwork.ObjObjectGroupRef.TotalSizeLnu,
            items: items
          }
        });
      }
    });

    if (objectGroupReferenceData.length > 0) {
      for (let i = 0; i < objectGroupReferenceData.length; i += batchSize) {
        const batch = objectGroupReferenceData.slice(i, i + batchSize);
        await prisma.objectGroupReference.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${objectGroupReferenceData.length} object group references`);
    }

    // Current location references
    console.log('  📍 Processing current location references...');
    const currentLocationReferenceData = [];
    artworks.forEach(artwork => {
      if (artwork.ObjCurrentLocationGrp && Array.isArray(artwork.ObjCurrentLocationGrp)) {
        artwork.ObjCurrentLocationGrp.forEach(locationGroup => {
          if (locationGroup.LocationRoomVoc?.NodeId) {
            currentLocationReferenceData.push({
              objectId: artwork.Id,
              locationId: locationGroup.LocationRoomVoc.NodeId,
              locationVoc: locationGroup.LocationVoc || 'Unknown',
              locationTextEn: locationGroup.LocationTxt_en || null,
              locationTextDe: locationGroup.LocationTxt_de || null,
              originalData: locationGroup
            });
          }
        });
      }
    });

    if (currentLocationReferenceData.length > 0) {
      for (let i = 0; i < currentLocationReferenceData.length; i += batchSize) {
        const batch = currentLocationReferenceData.slice(i, i + batchSize);
        await prisma.currentLocationReference.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${currentLocationReferenceData.length} current location references`);
    }

    // Ownership entries
    console.log('  📜 Processing ownership entries...');
    const ownershipEntryData = [];
    artworks.forEach(artwork => {
      if (artwork.ObjOwnershipGrp && Array.isArray(artwork.ObjOwnershipGrp)) {
        artwork.ObjOwnershipGrp.forEach(ownershipGroup => {
          ownershipEntryData.push({
            objectId: artwork.Id,
            provenanceText: ownershipGroup.ObjProvenanceTxt || '',
            sourceText: ownershipGroup.ObjSourceTxt || null,
            sortOrder: ownershipGroup.ObjSortLnu || 0,
            originalData: ownershipGroup
          });
        });
      }
    });

    if (ownershipEntryData.length > 0) {
      for (let i = 0; i < ownershipEntryData.length; i += batchSize) {
        const batch = ownershipEntryData.slice(i, i + batchSize);
        await prisma.ownershipEntry.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${ownershipEntryData.length} ownership entries`);
    }

    // Ownership status references
    console.log('  🏷️ Processing ownership status references...');
    const ownershipStatusReferenceData = [];
    artworks.forEach(artwork => {
      if (artwork.ObjOwnershipStatusGrp && Array.isArray(artwork.ObjOwnershipStatusGrp)) {
        artwork.ObjOwnershipStatusGrp.forEach(statusGroup => {
          if (statusGroup.CategoryVoc?.NodeId) {
            ownershipStatusReferenceData.push({
              objectId: artwork.Id,
              statusCategoryId: statusGroup.CategoryVoc.NodeId,
              originalData: statusGroup
            });
          }
        });
      }
    });

    if (ownershipStatusReferenceData.length > 0) {
      for (let i = 0; i < ownershipStatusReferenceData.length; i += batchSize) {
        const batch = ownershipStatusReferenceData.slice(i, i + batchSize);
        await prisma.ownershipStatusReference.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${ownershipStatusReferenceData.length} ownership status references`);
    }

    // Online collection references
    console.log('  🌐 Processing online collection references...');
    const onlineCollectionReferenceData = [];
    artworks.forEach(artwork => {
      if (artwork.ObjOnlineCollectionRef?.Items) {
        artwork.ObjOnlineCollectionRef.Items.forEach(item => {
          onlineCollectionReferenceData.push({
            objectId: artwork.Id,
            referencedId: item.ReferencedId,
            moduleText: "OnlineCollection", // Default value as per schema
            totalSize: 1, // Default value as per schema
            originalData: item
          });
        });
      }
    });

    if (onlineCollectionReferenceData.length > 0) {
      for (let i = 0; i < onlineCollectionReferenceData.length; i += batchSize) {
        const batch = onlineCollectionReferenceData.slice(i, i + batchSize);
        await prisma.onlineCollectionReference.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${onlineCollectionReferenceData.length} online collection references`);
    }

    // Multimedia items
    console.log('  📸 Processing multimedia items...');
    const multimediaItemData = [];
    artworks.forEach(artwork => {
      // Process regular multimedia items
      if (artwork.ObjMultimediaRef?.Items) {
        artwork.ObjMultimediaRef.Items.forEach((multimediaItem: any) => {
          const data: any = {
            objectId: artwork.Id,
            referencedId: multimediaItem.ReferencedId,
            photoCredit: multimediaItem.MulPhotocreditTxt || null,
            isDefault: multimediaItem.Thumbnails?.[0]?.DefaultBoo || false,
            isMainImage: false, // Will be updated by main image processing
            lastModified: multimediaItem.Thumbnails?.[0]?.['__lastModified'] ? 
              new Date(multimediaItem.Thumbnails[0]['__lastModified']) : null,
            internetVocId: null,
            extraSmallUri: null,
            smallUri: null,
            mediumUri: null,
            largeUri: null,
            extraLargeUri: null,
            originalData: multimediaItem
          };
          
          if (multimediaItem.MulInternetVoc?.NodeId) {
            data.internetVocId = multimediaItem.MulInternetVoc.NodeId;
          }
          
          if (multimediaItem.Thumbnails && multimediaItem.Thumbnails.length > 0) {
            const thumbnail = multimediaItem.Thumbnails[0];
            if (thumbnail.Sizes) {
              data.extraSmallUri = thumbnail.Sizes.ExtraSmallUri || null;
              data.smallUri = thumbnail.Sizes.SmallUri || null;
              data.mediumUri = thumbnail.Sizes.MediumUri || null;
              data.largeUri = thumbnail.Sizes.LargeUri || null;
              data.extraLargeUri = thumbnail.Sizes.ExtraLargeUri || null;
            }
          }
          
          multimediaItemData.push(data);
        });
      }
      
      // Process main image multimedia items
      if (artwork.ObjMultimediaMainImageRef?.Items) {
        artwork.ObjMultimediaMainImageRef.Items.forEach((multimediaItem: any) => {
          const data: any = {
            objectId: artwork.Id,
            referencedId: multimediaItem.ReferencedId,
            photoCredit: multimediaItem.MulPhotocreditTxt || null,
            isDefault: multimediaItem.Thumbnails?.[0]?.DefaultBoo || false,
            isMainImage: true, // These are main images
            lastModified: multimediaItem.Thumbnails?.[0]?.['__lastModified'] ? 
              new Date(multimediaItem.Thumbnails[0]['__lastModified']) : null,
            internetVocId: null,
            extraSmallUri: null,
            smallUri: null,
            mediumUri: null,
            largeUri: null,
            extraLargeUri: null,
            originalData: multimediaItem
          };
          
          if (multimediaItem.MulInternetVoc?.NodeId) {
            data.internetVocId = multimediaItem.MulInternetVoc.NodeId;
          }
          
          if (multimediaItem.Thumbnails && multimediaItem.Thumbnails.length > 0) {
            const thumbnail = multimediaItem.Thumbnails[0];
            if (thumbnail.Sizes) {
              data.extraSmallUri = thumbnail.Sizes.ExtraSmallUri || null;
              data.smallUri = thumbnail.Sizes.SmallUri || null;
              data.mediumUri = thumbnail.Sizes.MediumUri || null;
              data.largeUri = thumbnail.Sizes.LargeUri || null;
              data.extraLargeUri = thumbnail.Sizes.ExtraLargeUri || null;
            }
          }
          
          multimediaItemData.push(data);
        });
      }
    });

    if (multimediaItemData.length > 0) {
      for (let i = 0; i < multimediaItemData.length; i += batchSize) {
        const batch = multimediaItemData.slice(i, i + batchSize);
        await prisma.multimediaItem.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${multimediaItemData.length} multimedia items`);
    }

    // Main images are now processed directly in multimedia items
    console.log('  🖼️ Main images processed directly in multimedia items');

    // Multimedia object references
    console.log('  🔗 Processing multimedia object references...');
    const multimediaObjectReferenceData = [];
    const multimediaObjectItemData = [];
    
    artworks.forEach(artwork => {
      // Group by MulObjectId for Object A multimedia references
      if (artwork.ObjObjectAMulRef && Array.isArray(artwork.ObjObjectAMulRef)) {
        const groupedByMulObjectId = new Map();
        
        artwork.ObjObjectAMulRef.forEach(item => {
          const mulObjectId = item.MulObjectId;
          if (!groupedByMulObjectId.has(mulObjectId)) {
            groupedByMulObjectId.set(mulObjectId, {
              items: [],
              sampleThumbnail: null,
              mulOnlineBoo: item.MulOnlineBoo
            });
          }
          
          const group = groupedByMulObjectId.get(mulObjectId);
          group.items.push(item);
          
          // Use the first item with thumbnails as sample
          if (!group.sampleThumbnail && item.Thumbnails && item.Thumbnails.length > 0) {
            group.sampleThumbnail = item.Thumbnails[0].Sizes?.SmallUri || null;
          }
        });
        
        // Create one MultimediaObjectReference per MulObjectId
        groupedByMulObjectId.forEach((group, mulObjectId) => {
          multimediaObjectReferenceData.push({
            objectId: artwork.Id,
            mulObjectId: mulObjectId,
            referenceType: 'A',
            itemCount: group.items.length,
            sampleThumbnailUri: group.sampleThumbnail,
            mulOnlineBoo: group.mulOnlineBoo,
            originalData: { items: group.items }
          });
          
          // Create individual MultimediaObjectItem records
          group.items.forEach(item => {
            multimediaObjectItemData.push({
              objectId: artwork.Id,
              mulObjectId: mulObjectId,
              referencedId: item.Referenced_Id || item.ReferencedId,
              isDefault: item.DefaultBoo === true,
              extraSmallUri: item.Thumbnails?.[0]?.Sizes?.ExtraSmallUri || null,
              smallUri: item.Thumbnails?.[0]?.Sizes?.SmallUri || null,
              mediumUri: item.Thumbnails?.[0]?.Sizes?.MediumUri || null,
              largeUri: item.Thumbnails?.[0]?.Sizes?.LargeUri || null,
              extraLargeUri: item.Thumbnails?.[0]?.Sizes?.ExtraLargeUri || null,
              lastModified: item.__lastModified ? new Date(item.__lastModified) : null,
              originalData: item
            });
          });
        });
      }
      
      // Group by MulObjectId for Object B multimedia references
      if (artwork.ObjObjectBMulRef && Array.isArray(artwork.ObjObjectBMulRef)) {
        const groupedByMulObjectId = new Map();
        
        artwork.ObjObjectBMulRef.forEach(item => {
          const mulObjectId = item.MulObjectId;
          if (!groupedByMulObjectId.has(mulObjectId)) {
            groupedByMulObjectId.set(mulObjectId, {
              items: [],
              sampleThumbnail: null,
              mulOnlineBoo: item.MulOnlineBoo
            });
          }
          
          const group = groupedByMulObjectId.get(mulObjectId);
          group.items.push(item);
          
          // Use the first item with thumbnails as sample
          if (!group.sampleThumbnail && item.Thumbnails && item.Thumbnails.length > 0) {
            group.sampleThumbnail = item.Thumbnails[0].Sizes?.SmallUri || null;
          }
        });
        
        // Create one MultimediaObjectReference per MulObjectId
        groupedByMulObjectId.forEach((group, mulObjectId) => {
          multimediaObjectReferenceData.push({
            objectId: artwork.Id,
            mulObjectId: mulObjectId,
            referenceType: 'B',
            itemCount: group.items.length,
            sampleThumbnailUri: group.sampleThumbnail,
            mulOnlineBoo: group.mulOnlineBoo,
            originalData: { items: group.items }
          });
          
          // Create individual MultimediaObjectItem records
          group.items.forEach(item => {
            multimediaObjectItemData.push({
              objectId: artwork.Id,
              mulObjectId: mulObjectId,
              referencedId: item.Referenced_Id || item.ReferencedId,
              isDefault: item.DefaultBoo === true,
              extraSmallUri: item.Thumbnails?.[0]?.Sizes?.ExtraSmallUri || null,
              smallUri: item.Thumbnails?.[0]?.Sizes?.SmallUri || null,
              mediumUri: item.Thumbnails?.[0]?.Sizes?.MediumUri || null,
              largeUri: item.Thumbnails?.[0]?.Sizes?.LargeUri || null,
              extraLargeUri: item.Thumbnails?.[0]?.Sizes?.ExtraLargeUri || null,
              lastModified: item.__lastModified ? new Date(item.__lastModified) : null,
              originalData: item
            });
          });
        });
      }
    });

    if (multimediaObjectReferenceData.length > 0) {
      for (let i = 0; i < multimediaObjectReferenceData.length; i += batchSize) {
        const batch = multimediaObjectReferenceData.slice(i, i + batchSize);
        await prisma.multimediaObjectReference.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${multimediaObjectReferenceData.length} multimedia object references (grouped)`);
    }
    
    if (multimediaObjectItemData.length > 0) {
      for (let i = 0; i < multimediaObjectItemData.length; i += batchSize) {
        const batch = multimediaObjectItemData.slice(i, i + batchSize);
        await prisma.multimediaObjectItem.createMany({
          data: batch,
          skipDuplicates: true
        });
      }
      console.log(`    ✅ Inserted ${multimediaObjectItemData.length} multimedia object items`);
    }

    console.log('\n🎉 Consolidated seeding completed successfully!');
    
    // Final verification
    console.log('\n📊 Final entity counts:');
    const finalCounts = await Promise.all([
      prisma.artisticMovement.count(),
      prisma.object.count(),
      prisma.category.count(),
      prisma.contentDescription.count(),
      prisma.contentType.count(),
      prisma.currentLocation.count(),
      prisma.currentLocationReference.count(),
      prisma.keyword.count(),
      prisma.multimediaInternetVoc.count(),
      prisma.multimediaItem.count(),
      prisma.multimediaObjectReference.count(),
      prisma.multimediaObjectItem.count(),
      prisma.objectGroupReference.count(),
      prisma.objectReference.count(),
      prisma.onlineCollectionReference.count(),
      prisma.ownershipEntry.count(),
      prisma.ownershipStatusCategory.count(),
      prisma.ownershipStatusReference.count(),
      prisma.person.count(),
      prisma.personReference.count(),
      prisma.place.count(),
      prisma.systematic.count()
    ]);

    const entityNames = [
      'ArtisticMovement', 'Object', 'Category', 'ContentDescription', 'ContentType',
      'CurrentLocation', 'CurrentLocationReference', 'Keyword', 'MultimediaInternetVoc',
      'MultimediaItem', 'MultimediaObjectReference', 'MultimediaObjectItem', 'ObjectGroupReference', 'ObjectReference',
      'OnlineCollectionReference', 'OwnershipEntry', 'OwnershipStatusCategory',
      'OwnershipStatusReference', 'Person', 'PersonReference', 'Place', 'Systematic'
    ];

    entityNames.forEach((name, index) => {
      console.log(`  ${name}: ${finalCounts[index]}`);
    });

    // Check if we match the expected counts from the image
    const expectedCounts = [62, 4160, 33, 14509, 4, 871, 4152, 677, 2, 5463, 8796, 0, 3883, 1558, 1450, 18366, 16, 3697, 1195, 4407, 361, 19];
    
    console.log('\n🎯 Comparison with expected counts:');
    entityNames.forEach((name, index) => {
      const expected = expectedCounts[index];
      const actual = finalCounts[index];
      const match = expected === actual ? '✅' : '❌';
      console.log(`  ${name}: Expected ${expected}, Got ${actual} ${match}`);
    });

  } catch (error) {
    console.error('❌ Error during consolidated seeding:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seeding
if (require.main === module) {
  seedConsolidated()
    .then(() => {
      console.log('✅ Consolidated seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Consolidated seeding failed:', error);
      process.exit(1);
    });
}


