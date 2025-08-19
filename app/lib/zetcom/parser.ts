import { XMLParser } from 'fast-xml-parser';
import type { Artwork } from '../types';

/**
 * Parses Zetcom XML response into a structured JSON object
 * @param xmlString - The XML string to parse
 * @param language - The language to extract data in ('en', 'de', 'fr', etc.)
 */
export function parseZetcomXML(
  xmlString: string,
  language: string = 'en'
): Artwork {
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
    const systemFields = Array.isArray(moduleItem.systemField)
      ? moduleItem.systemField
      : [moduleItem.systemField];
    const dataFields = Array.isArray(moduleItem.dataField)
      ? moduleItem.dataField
      : [moduleItem.dataField];
    const virtualFields = Array.isArray(moduleItem.virtualField)
      ? moduleItem.virtualField
      : [moduleItem.virtualField];

    // Check system fields
    const systemField = systemFields?.find(
      (field: any) => field?.['@_name'] === fieldName
    );
    if (systemField?.value) {
      return typeof systemField.value === 'object'
        ? systemField.value['#text'] || ''
        : systemField.value;
    }

    // Check data fields
    const dataField = dataFields?.find(
      (field: any) => field?.['@_name'] === fieldName
    );
    if (dataField?.value) {
      return typeof dataField.value === 'object'
        ? dataField.value['#text'] || ''
        : dataField.value;
    }

    // Check virtual fields
    const virtualField = virtualFields?.find(
      (field: any) => field?.['@_name'] === fieldName
    );
    if (virtualField?.value) {
      return typeof virtualField.value === 'object'
        ? virtualField.value['#text'] || ''
        : virtualField.value;
    }

    return '';
  };

  // Helper function to get language-specific field value
  const getLanguageFieldValue = (
    baseFieldName: string,
    lang: string
  ): string => {
    const langSuffix = lang.toUpperCase();

    // Try language-specific field first
    const langSpecificField = getFieldValue(`${baseFieldName}${langSuffix}Vrt`);
    if (langSpecificField) return langSpecificField;

    // Fall back to base field
    return getFieldValue(`${baseFieldName}Vrt`);
  };

  // Helper function to get repeatable group data
  const getRepeatableGroupData = (groupName: string): any[] => {
    const groups = Array.isArray(moduleItem.repeatableGroup)
      ? moduleItem.repeatableGroup
      : [moduleItem.repeatableGroup];
    const group = groups?.find((g: any) => g?.['@_name'] === groupName);

    if (!group?.repeatableGroupItem) return [];

    return Array.isArray(group.repeatableGroupItem)
      ? group.repeatableGroupItem
      : [group.repeatableGroupItem];
  };

  // Helper function to get module references
  const getModuleReference = (refName: string): any[] => {
    const refs = Array.isArray(moduleItem.moduleReference)
      ? moduleItem.moduleReference
      : [moduleItem.moduleReference];
    const ref = refs?.find((r: any) => r?.['@_name'] === refName);

    if (!ref?.moduleReferenceItem) return [];

    return Array.isArray(ref.moduleReferenceItem)
      ? ref.moduleReferenceItem
      : [ref.moduleReferenceItem];
  };

  // Helper function to extract multimedia items
  const getMultimediaItems = (): any[] => {
    const multimediaRefs = getModuleReference('ObjMultimediaRef');

    return multimediaRefs.map((ref: any) => {
      // Handle dataField which might be an array or single object
      const dataFields = Array.isArray(ref.dataField)
        ? ref.dataField
        : [ref.dataField];
      const thumbnailField = dataFields.find(
        (f: any) => f?.['@_name'] === 'ThumbnailBoo'
      );
      const isThumbnail =
        thumbnailField?.value === 'true' || thumbnailField?.value === true;

      // Extract thumbnail URLs from the original data
      let extraSmallUri = null;
      let smallUri = null;
      let mediumUri = null;
      let largeUri = null;
      let extraLargeUri = null;

      // Check if we have thumbnail data in the original XML structure
      if (ref.originalData?.Thumbnails) {
        const thumbnails = Array.isArray(ref.originalData.Thumbnails)
          ? ref.originalData.Thumbnails
          : [ref.originalData.Thumbnails];
        const thumbnail =
          thumbnails.find((t: any) => t.DefaultBoo === true) || thumbnails[0];

        if (thumbnail?.Sizes) {
          extraSmallUri = thumbnail.Sizes.ExtraSmallUri || null;
          smallUri = thumbnail.Sizes.SmallUri || null;
          mediumUri = thumbnail.Sizes.MediumUri || null;
          largeUri = thumbnail.Sizes.LargeUri || null;
          extraLargeUri = thumbnail.Sizes.ExtraLargeUri || null;
        }
      }

      // If no URLs found in the original data, construct them using the moduleItemId
      // This follows the Zetcom API pattern: /ria-ws/application/module/Multimedia/{id}/thumbnail?size={SIZE}
      if (
        !extraSmallUri &&
        !smallUri &&
        !mediumUri &&
        !largeUri &&
        !extraLargeUri
      ) {
        const multimediaId = ref['@_moduleItemId'];
        if (multimediaId) {
          const baseUrl = `/ria-ws/application/module/Multimedia/${multimediaId}/thumbnail`;
          extraSmallUri = `${baseUrl}?size=EXTRA_SMALL`;
          smallUri = `${baseUrl}?size=SMALL`;
          mediumUri = `${baseUrl}?size=MEDIUM`;
          largeUri = `${baseUrl}?size=LARGE`;
          extraLargeUri = `${baseUrl}?size=EXTRA_LARGE`;
        }
      }

      return {
        id: Number(ref['@_moduleItemId'] || 0),
        objectId: Number(moduleItem?.['@_id'] || 0),
        internetVocId: null,
        referencedId: Number(ref['@_moduleItemId'] || 0),
        photoCredit: ref.originalData?.MulPhotocreditTxt || null,
        isDefault: isThumbnail,
        isMainImage: isThumbnail,
        extraSmallUri,
        smallUri,
        mediumUri,
        largeUri,
        extraLargeUri,
        lastModified: new Date(),
        originalData: ref,
        // Extract the formatted value as a potential image identifier
        imageIdentifier:
          typeof ref.formattedValue === 'object'
            ? ref.formattedValue['#text'] || 'Image'
            : ref.formattedValue || 'Image',
        // Check if this is a thumbnail
        isThumbnail: isThumbnail,
      };
    });
  };

  // Extract provenance from ownership group
  const ownershipGroup = getRepeatableGroupData('ObjOwnershipGrp');
  const provenance = ownershipGroup
    .map((item: any) => {
      const ownership = item.dataField?.find(
        (field: any) => field?.['@_name'] === 'OwnershipClb'
      );
      return ownership?.value || '';
    })
    .filter(Boolean);

  // Get title based on language
  const title =
    getLanguageFieldValue('ObjTitle', language) ||
    getFieldValue('ObjObjectTitleVrt') ||
    getRepeatableGroupData('ObjObjectTitleGrp')[0]?.dataField?.find(
      (f: any) => f?.['@_name'] === 'TitleTxt'
    )?.value ||
    '';

  // Get person from person association
  const person =
    getLanguageFieldValue('ObjPerAssociation', language) ||
    getFieldValue('ObjPerAssociationVrt') ||
    '';

  // Get dimensions based on language
  const dimensions =
    getLanguageFieldValue('ObjObjectDim3D', language) ||
    getFieldValue('ObjObjectDim3DOnlineVrt') ||
    '';

  // Get material/technique based on language
  const material =
    getLanguageFieldValue('ObjMaterialTechnique', language) ||
    getFieldValue('ObjMaterialTechniqueVrt') ||
    '';

  // Get inscriptions based on language
  const inscriptions =
    getLanguageFieldValue('ObjInscription', language) ||
    getFieldValue('ObjInscriptionClb') ||
    '';

  // Get credit line based on language
  const creditLine =
    getLanguageFieldValue('ObjCreditline', language) ||
    getFieldValue('ObjCreditlineVrt') ||
    '';

  // Get description based on language
  const description =
    getLanguageFieldValue('ObjBriefDescription', language) ||
    getFieldValue('ObjBriefDescriptionOnlineVrt') ||
    '';

  return {
    id: Number(moduleItem?.['@_id'] || 0),
    title: title,
    titleDate: getFieldValue('ObjDateYearFromVrt') || null,
    titleFurther: title,
    date: getFieldValue('ObjDateYearFromVrt') || null,
    dateSort: getFieldValue('ObjDateYearFromVrt') || null,
    briefDescription: description,
    materialTechnique: material,
    dimensions: dimensions,
    duration: null,
    creditline: creditLine,
    inventoryKey: null,
    objectNumber:
      getFieldValue('ObjObjectNumberTxt') ||
      getFieldValue('ObjObjectNumberVrt') ||
      null,
    acquisitionYear: getFieldValue('ObjDateYearFromVrt') || null,
    personSort: person,
    personList: person,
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
    multimediaItems: getMultimediaItems(),
    ownershipEntries: [],

    // Additional fields
    provenanceLiterature: provenance.join('; '),
    aboutProvenance: provenance.join('; '),
    multimediaReference: null,
    briefDescriptionSource: null,
    provenanceWithoutDate: null,
    provenanceText: provenance.join('; '),
    inscription: inscriptions,
    currentLocation: getFieldValue('ObjCurrentLocationVrt') || null,
    persons: [],
    personsDisplay: person,
    keywords: [],
    movements: [],
    place: null,

    // Legacy computed fields for backward compatibility
    technique: material,
    credit: creditLine,
    imageUrl: null,
  };
}
