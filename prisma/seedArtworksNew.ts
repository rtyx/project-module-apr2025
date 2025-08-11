import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

// Type for the new JSON data structure
type NewArtworkJsonData = {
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

const prisma = new PrismaClient();

export async function seedArtworksNew() {
  console.log('Reading new artworks data...');
  const artworks: NewArtworkJsonData[] = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'eMP_Object_Export.json'), 'utf-8')
  );

  console.log(`Found ${artworks.length} artworks to seed`);

  const artworkData = artworks.map(artwork => {
    // Parse the last modified date
    const lastModified = artwork.__lastModified ? new Date(artwork.__lastModified) : null;
    
    return {
      id: artwork.Id,
      
      // Core artwork information
      titleTxt: artwork.ObjTitleTxt || null,
      titleDateEn: artwork.ObjTitleDateTxt_en || null,
      titleDateDe: artwork.ObjTitleDateTxt_de || null,
      titleFurtherEn: artwork.ObjTitleFurtherTxt_en || null,
      titleFurtherDe: artwork.ObjTitleFurtherTxt_de || null,
      
      // Dates and chronology
      dateEn: artwork.ObjDateTxt_en || null,
      dateDe: artwork.ObjDateTxt_de || null,
      dateSort: artwork.ObjDateSortTxt || null,
      
      // Descriptions
      briefDescriptionEn: artwork.ObjBriefDescriptionTxt_en || null,
      briefDescriptionDe: artwork.ObjBriefDescriptionTxt_de || null,
      briefDescriptionSourceEn: artwork.ObjBriefDescriptionSourceTxt_en || null,
      briefDescriptionSourceDe: artwork.ObjBriefDescriptionSourceTxt_de || null,
      
      // Technical details
      materialTechniqueEn: artwork.ObjMaterialTechniqueTxt_en || null,
      materialTechniqueDe: artwork.ObjMaterialTechniqueTxt_de || null,
      dimensionsEn: artwork.ObjDimensionsTxt_en || null,
      dimensionsDe: artwork.ObjDimensionsTxt_de || null,
      durationEn: artwork.ObjDurationTxt_en || null,
      durationDe: artwork.ObjDurationTxt_de || null,
      
      // Credits and inscriptions
      creditlineEn: artwork.ObjCreditlineTxt_en || null,
      creditlineDe: artwork.ObjCreditlineTxt_de || null,
      inscriptionEn: artwork.ObjInscriptionTxt_en || null,
      inscriptionDe: artwork.ObjInscriptionTxt_de || null,
      inscriptionsMarksEn: artwork.ObjInscriptionsMarks_en || null,
      inscriptionsMarksDe: artwork.ObjInscriptionsMarks_de || null,
      
      // Documentation
      literature: artwork.ObjLiteratureTxt || null,
      
      // Display and location
      onViewEn: artwork.ObjOnViewTxt_en || null,
      onViewDe: artwork.ObjOnViewTxt_de || null,
      currentLocation: artwork.ObjCurrentLocationTxt || null,
      locationCount: typeof artwork.ObjLocationCountTxt === 'number' ? artwork.ObjLocationCountTxt : null,
      
      // Inventory and identification
      inventoryKey: artwork["Inv. Nr."] || null,
      objectNumber: artwork.ObjObjectNumberTxt || null,
      otherNumber: artwork.ObjOtherNumberTxt || null,
      encodedId: artwork.ObjEncodedIdTxt || null,
      
      // Provenance and acquisition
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
      
      // Artist and person information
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
      
      // Status and flags
      bernerAmpelEn: artwork.ObjBernerAmpelTxt_en || null,
      bernerAmpelDe: artwork.ObjBernerAmpelTxt_de || null,
      
      // Complex nested structures as JSON fields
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
      
      // Timestamp
      lastModified: lastModified
    };
  });

  console.log('Creating artworks in database...');
  
  // Use upsert to handle potential duplicates
  for (const artwork of artworkData) {
    await prisma.artwork.upsert({
      where: { id: artwork.id },
      update: artwork,
      create: artwork
    });
  }

  console.log('Artworks successfully seeded!');
}
