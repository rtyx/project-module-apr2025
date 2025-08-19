import { XMLParser } from 'fast-xml-parser';
import type { Artwork } from '../types';

/**
 * Parses Zetcom XML response into a structured JSON object
 */
export function parseZetcomXML(xmlString: string): Artwork {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    textNodeName: '#text',
    parseAttributeValue: true,
    parseTagValue: true,
    trimValues: true,
  });

  const result = parser.parse(xmlString);
  
  // Navigate through the XML structure
  const moduleItem = result?.application?.modules?.module?.moduleItem;
  
  if (!moduleItem) {
    throw new Error('Invalid XML structure: moduleItem not found');
  }

  // Helper function to get field value
  const getFieldValue = (fieldName: string): string => {
    const systemFields = Array.isArray(moduleItem.systemField) ? moduleItem.systemField : [moduleItem.systemField];
    const dataFields = Array.isArray(moduleItem.dataField) ? moduleItem.dataField : [moduleItem.dataField];
    const virtualFields = Array.isArray(moduleItem.virtualField) ? moduleItem.virtualField : [moduleItem.virtualField];
    
    // Check system fields
    const systemField = systemFields?.find((field: any) => field?.['@_name'] === fieldName);
    if (systemField?.value) {
      return typeof systemField.value === 'object' ? systemField.value['#text'] || '' : systemField.value;
    }
    
    // Check data fields
    const dataField = dataFields?.find((field: any) => field?.['@_name'] === fieldName);
    if (dataField?.value) {
      return typeof dataField.value === 'object' ? dataField.value['#text'] || '' : dataField.value;
    }
    
    // Check virtual fields
    const virtualField = virtualFields?.find((field: any) => field?.['@_name'] === fieldName);
    if (virtualField?.value) {
      return typeof virtualField.value === 'object' ? virtualField.value['#text'] || '' : virtualField.value;
    }
    
    return '';
  };

  // Helper function to get repeatable group data
  const getRepeatableGroupData = (groupName: string): any[] => {
    const groups = Array.isArray(moduleItem.repeatableGroup) ? moduleItem.repeatableGroup : [moduleItem.repeatableGroup];
    const group = groups?.find((g: any) => g?.['@_name'] === groupName);
    
    if (!group?.repeatableGroupItem) return [];
    
    return Array.isArray(group.repeatableGroupItem) ? group.repeatableGroupItem : [group.repeatableGroupItem];
  };

  // Helper function to get module references
  const getModuleReference = (refName: string): any[] => {
    const refs = Array.isArray(moduleItem.moduleReference) ? moduleItem.moduleReference : [moduleItem.moduleReference];
    const ref = refs?.find((r: any) => r?.['@_name'] === refName);
    
    if (!ref?.moduleReferenceItem) return [];
    
    return Array.isArray(ref.moduleReferenceItem) ? ref.moduleReferenceItem : [ref.moduleReferenceItem];
  };

  // Extract provenance from ownership group
  const ownershipGroup = getRepeatableGroupData('ObjOwnershipGrp');
  const provenance = ownershipGroup
    .map((item: any) => {
      const ownership = item.dataField?.find((field: any) => field?.['@_name'] === 'OwnershipClb');
      return ownership?.value || '';
    })
    .filter(Boolean);

  // Get title (try different title fields)
  const title = getFieldValue('ObjTitleVrt') || 
               getFieldValue('ObjObjectTitleVrt') ||
               getRepeatableGroupData('ObjObjectTitleGrp')[0]?.dataField?.find((f: any) => f?.['@_name'] === 'TitleTxt')?.value ||
               '';

  // Get artist from person association
  const artist = getFieldValue('ObjPerAssociationVrt') || 
                getFieldValue('ObjPerAssociationOnlineVrt') ||
                '';

  // Get dimensions
  const dimensions = getFieldValue('ObjObjectDim3DOnlineVrt') ||
                    getFieldValue('ObjObjectDim3DENOnlineVrt') ||
                    '';

  // Get material/technique
  const material = getFieldValue('ObjMaterialTechniqueVrt') ||
                  getFieldValue('ObjMaterialTechniqueENVrt') ||
                  '';

  // Get inscriptions
  const inscriptions = getFieldValue('ObjInscriptionDEVrt') ||
                      getFieldValue('ObjInscriptionENVrt') ||
                      getFieldValue('ObjInscriptionClb') ||
                      '';

  // Get credit line
  const creditLine = getFieldValue('ObjCreditlineDEVrt') ||
                    getFieldValue('ObjCreditlineENVrt') ||
                    '';

  // Get description
  const description = getFieldValue('ObjBriefDescriptionOnlineVrt') ||
                     getFieldValue('ObjBriefDescriptionENOnlineVrt') ||
                     '';

  return {
    id: Number(moduleItem?.['@_id'] || 0),
    titleTxt: title,
    titleDateEn: getFieldValue('ObjDateYearFromVrt') || null,
    titleDateDe: getFieldValue('YearFromLnu') || null,
    dateSort: getFieldValue('ObjDateYearFromVrt') || null,
    titleFurtherEn: title,
    titleFurtherDe: title,
    dateEn: getFieldValue('ObjDateYearFromVrt') || null,
    dateDe: getFieldValue('YearFromLnu') || null,
    briefDescriptionEn: description,
    briefDescriptionDe: description,
    materialTechniqueEn: material,
    materialTechniqueDe: material,
    dimensionsEn: dimensions,
    dimensionsDe: dimensions,
    durationEn: null,
    durationDe: null,
    creditlineEn: creditLine,
    creditlineDe: creditLine,
    inventoryKey: null,
    objectNumber: getFieldValue('ObjObjectNumberTxt') || getFieldValue('ObjObjectNumberVrt') || null,
    acquisitionYear: getFieldValue('ObjDateYearFromVrt') || null,
    personSort: artist,
    personListEn: artist,
    personListDe: artist,
    multiplePersons: false,
    categoryId: null,
    systematicId: null,
    lastModified: new Date(getFieldValue('__lastModified') || new Date()),
    
    // Relations
    category: null,
    systematic: null,
    personReferences: [],
    contentDescriptions: [],
    multimediaObjectReferences: [],
    multimediaItems: [],
    ownershipEntries: [],
    
    // Computed fields
    title: title,
    technique: material,
    dimensions: dimensions,
    credit: creditLine,
    date: getFieldValue('ObjDateYearFromVrt') || null,
    duration: null,
    hasImageInS3: false,
    imageUrl: null,
    
    // Additional fields
    provenanceLiterature: provenance.join('; '),
    aboutProvenanceDe: provenance.join('; '),
    aboutProvenanceEn: provenance.join('; '),
    multimediaReference: null,
    briefDescriptionSourceDe: null,
    briefDescriptionSourceEn: null,
    provenanceWithoutDateDe: null,
    provenanceWithoutDateEn: null,
    provenanceText: provenance.join('; '),
    inscriptionDe: inscriptions,
    inscriptionEn: inscriptions,
    currentLocation: getFieldValue('ObjCurrentLocationVrt') || null,
    persons: [],
    personsDisplay: artist,
    keywords: [],
    movements: [],
    place: null,
  };
}


