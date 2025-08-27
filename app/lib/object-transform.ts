import { Artwork, fromVoc, Lang, mapMultimediaItem, mapPersonRefItem, Person, PersonUrl, pickFirstString, pickLang, toRef } from "./clean-models";

/* -------------------- helper functions -------------------- */

/** Coerce onView from text fields with fallback to false */
function coerceOnView(src: any, lang: Lang): boolean {
  // Try German text fields first
  const deText = pickLang(src, "ObjOnViewTxt", lang);
  if (deText === "Ausgestellt") return true;
  if (deText === "Nicht ausgestellt") return false;
  
  // Try English text fields
  const enText = pickLang(src, "ObjOnViewTxt", "en");
  if (enText === "on display") return true;
  if (enText === "not on display") return false;
  
  // Default to false for unknown values
  return false;
}

/** Safe trim with fallback */
function trimOr(value: any, fallback: string = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

/** Safe number conversion */
function asNumber(value: any): number | undefined {
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

/** Normalize location detail with proper fallbacks */
function normalizeLocationDetail(grp: any, lang: Lang): { location: string; room?: string; text?: string } | undefined {
  if (!grp) return undefined;
  
  // Get location from various sources
  let location = pickLang(grp, "LocationTxt", lang);
  if (!location) {
    if (typeof grp.LocationVoc === "string") {
      location = grp.LocationVoc;
    } else if (grp.LocationVoc && typeof grp.LocationVoc === "object") {
      location = pickLang(grp.LocationVoc, "LabelTxt", lang);
    }
  }
  
  if (!location) return undefined;
  
  // Get room information
  let room: string | undefined;
  if (grp.LocationRoomVoc) {
    if (typeof grp.LocationRoomVoc === "string") {
      room = grp.LocationRoomVoc;
    } else if (typeof grp.LocationRoomVoc === "object") {
      room = pickLang(grp.LocationRoomVoc, "LabelTxt", lang);
    }
  }
  
  return {
    location: String(location),
    room: room ? String(room) : undefined,
    text: pickLang(grp, "LocationTxt", lang) ? String(pickLang(grp, "LocationTxt", lang)) : undefined,
  };
}

/** Deduplicate array by a key, normalizing casing */
function dedupBy<T>(array: T[], key: keyof T, normalizeKey: (k: keyof T) => keyof T = (k) => k): T[] {
  const seen = new Set<any>();
  return array.filter(item => {
    const normalizedKey = normalizeKey(key);
    const value = item[normalizedKey];
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

export function toArtwork(src: any, lang: Lang = "en"): Artwork {
    return {
        id: src.Id,
        lastModified: src.__lastModified,

        encodedId: src.ObjEncodedIdTxt,
        title: src.ObjTitleTxt, // already language-agnostic in MuseumPlus
        titleFurther: pickLang(src, "ObjTitleFurtherTxt", lang),
        titleDate: pickLang(src, "ObjTitleDateTxt", lang),

        date: pickLang(src, "ObjDateTxt", lang),
        dateSort: pickFirstString(src, "ObjDateSortTxt"),
        personSort: pickFirstString(src, "ObjPersonSortTxt"),

        onView: coerceOnView(src, lang),
        briefDescription: pickLang(src, "ObjBriefDescriptionTxt", lang),
        briefDescriptionSource: pickLang(src, "ObjBriefDescriptionSourceTxt", lang),
        materialTechnique: pickLang(src, "ObjMaterialTechniqueTxt", lang),
        dimensions: pickLang(src, "ObjDimensionsTxt", lang),

        inventoryNumber: src["Inv. Nr."],
        creditline: pickLang(src, "ObjCreditlineTxt", lang),
        inscription: trimOr(pickLang(src, "ObjInscriptionTxt", lang)),
        inscriptionsMarks: pickLang(src, "ObjInscriptionsMarks", lang),
        editionNumber: src.ObjEditionNrTxt ?? null,
        edition: src.ObjEditionTxt ?? null,
        objectNumber: pickFirstString(src, "ObjObjectNumberTxt"),
        acquisitionYear: pickFirstString(src, "ObjAcquisitionYearTxt"),

        literature: trimOr(pickFirstString(src, "ObjLiteratureTxt")),

        category: fromVoc(src.ObjCategoryVoc, lang),
        systematics: fromVoc(src.ObjSystematicsVoc, lang),

        currentLocation: (() => {
            // First try the location group structure (more specific)
            if (src.ObjCurrentLocationGrp && Array.isArray(src.ObjCurrentLocationGrp)) {
                for (const group of src.ObjCurrentLocationGrp) {
                    // Try to get location from LocationTxt fields
                    const locationText = pickLang(group, "LocationTxt", lang);
                    if (locationText) return String(locationText);
                    
                    // Try LocationVoc if it's a string
                    if (typeof group.LocationVoc === "string") {
                        return group.LocationVoc;
                    }
                    
                    // Try LocationVoc if it's an object with LabelTxt
                    if (group.LocationVoc && typeof group.LocationVoc === "object") {
                        const vocLabel = pickLang(group.LocationVoc as any, "LabelTxt", lang);
                        if (vocLabel) return String(vocLabel);
                    }
                }
            }
            
            // Fallback to direct text field
            const directLocation = pickFirstString(src, "ObjCurrentLocationTxt");
            if (directLocation) return directLocation;
            
            return undefined;
        })(),
        currentLocationDetail: (() => {
            if (!src.ObjCurrentLocationGrp || !Array.isArray(src.ObjCurrentLocationGrp)) return undefined;
            
            // Use the helper function for consistency
            for (const group of src.ObjCurrentLocationGrp) {
                const detail = normalizeLocationDetail(group, lang);
                if (detail) return detail;
            }
            
            return undefined;
        })(),

        locationCount: asNumber(src.ObjLocationCountTxt),
        recentAcquisition: !!src.ObjRecentAcquisitionBoo,
        multiplePersons: !!src.ObjMultiplePersonsBoo,

        personList: pickLang(src, "ObjPersonListTxt", lang),
        personWorksCount: pickLang(src, "ObjPersonWorksCountTxt", lang),
        worksCount: pickLang(src, "ObjWorksCountTxt", lang),
        personMasonry: pickLang(src, "ObjPersonMasonryTxt", lang),
        duration: pickLang(src, "ObjDurationTxt", lang),

        provenanceWithoutDate: pickLang(src, "ObjProvenanceWithoutDateTxt", lang),
        aboutProvenance: pickLang(src, "ObjAboutProvenanceTxt", lang),
        provenanceCategory: pickLang(src, "ObjProvenanceCategoryTxt", lang) ?? null,
        provenancePlaceholder: pickLang(src, "ObjProvenancePlaceholderTxt", lang) ?? null,
        provenancePublic: !!src.ObjProvenanceInternetPublicBoo,
        provenanceLiterature: pickFirstString(src, "ObjProvenanceLitTxt"),
        bernerAmpel: pickLang(src, "ObjBernerAmpelTxt", lang),

        otherNumber: pickFirstString(src, "ObjOtherNumberTxt"),

        multimedia: toRef(src.ObjMultimediaRef, lang, mapMultimediaItem),
        mainImage: toRef(src.ObjMultimediaMainImageRef, lang, mapMultimediaItem),
        people: (() => {
            const personRef = toRef(src.ObjPersonRef, lang, (item) => mapPersonRefItem(item, lang));
            const personMultipleRef = toRef(src.ObjPersonMultipleRef, lang, (item) => mapPersonRefItem(item, lang));
            
            if (!personRef && !personMultipleRef) return undefined;
            
            // Combine and deduplicate people
            const allPeople = [
                ...(personRef?.items || []),
                ...(personMultipleRef?.items || [])
            ];
            
            // Normalize referencedId casing before deduplication
            const normalizedPeople = allPeople.map(person => {
                // Handle both ReferencedId and referencedId casings from raw data
                const rawItem = person as any;
                if (rawItem.ReferencedId !== undefined) {
                    return { ...person, referencedId: rawItem.ReferencedId };
                }
                return person;
            });
            
            // Deduplicate by referencedId
            const dedupedPeople = dedupBy(normalizedPeople, 'referencedId');
            
            return {
                module: 'Person',
                totalSize: dedupedPeople.length,
                items: dedupedPeople
            };
        })(),
        peopleAdditional: undefined, // No longer needed since we combine them above
        objectA: toRef(src.ObjObjectARef, lang),
        objectB: toRef(src.ObjObjectBRef, lang),
        objectGroup: toRef(src.ObjObjectGroupRef, lang),
        onlineCollection: toRef(src.ObjOnlineCollectionRef, lang),

        objectARefs: src.ObjObjectAMulRef,
        objectBRefs: src.ObjObjectBMulRef,

        ownership: (() => {
            if (!src.ObjOwnershipGrp) return undefined;
            
            const entries = Array.isArray(src.ObjOwnershipGrp) 
                ? src.ObjOwnershipGrp 
                : [src.ObjOwnershipGrp];
            
            return entries
                .map((entry: any) => ({
                    provenance: trimOr(entry.ObjProvenanceTxt, ""),
                    source: entry.ObjSourceTxt != null ? trimOr(entry.ObjSourceTxt) : null,
                    sort: asNumber(entry.ObjSortLnu) ?? 0,
                }))
                .sort((a: any, b: any) => a.sort - b.sort);
        })(),

        ownershipStatus: (() => {
            if (!src.ObjOwnershipStatusGrp) return undefined;
            
            const category = fromVoc(src.ObjOwnershipStatusGrp.CategoryVoc, lang);
            if (!category?.label) return undefined;
            
            return { category: category.label };
        })(),

        contentDescription: (() => {
            if (!src.ObjContentDescriptionGrp) return undefined;
            
            // Handle both array and single object cases
            const contentGroups = Array.isArray(src.ObjContentDescriptionGrp) 
                ? src.ObjContentDescriptionGrp 
                : [src.ObjContentDescriptionGrp];
            
            // Transform each content group into individual items
            const items: Array<{
                type: 'artisticCurrency' | 'keyword' | 'placeGND' | 'person';
                label: string;
                value: string;
                filterKey: string;
            }> = [];
            
            for (const group of contentGroups) {
                // Artistic Currency
                if (group?.ObjArtisticCurrencVoc) {
                    const label = fromVoc(group.ObjArtisticCurrencVoc, lang)?.label;
                    if (label) {
                        items.push({
                            type: 'artisticCurrency',
                            label,
                            value: label,
                            filterKey: lang === 'de' ? 'art_currenc_de_ss' : 'art_currenc_en_ss'
                        });
                    }
                }
                
                // Keywords
                if (group?.ObjKeyWordVoc) {
                    const raw = group.ObjKeyWordVoc;
                    if (typeof raw === "string") {
                        items.push({
                            type: 'keyword',
                            label: raw,
                            value: raw,
                            filterKey: lang === 'de' ? 'key_word_de_ss' : 'key_word_en_ss'
                        });
                    } else if (raw && typeof raw === "object") {
                        const label = pickLang(raw as any, "LabelTxt", lang);
                        if (label) {
                            items.push({
                                type: 'keyword',
                                label,
                                value: label,
                                filterKey: lang === 'de' ? 'key_word_de_ss' : 'key_word_en_ss'
                            });
                        } else {
                            // Fallback to any available label
                            const fallbackLabel = pickFirstString(raw as any, "LabelTxt_en", "LabelTxt_de", "LabelTxt");
                            if (fallbackLabel) {
                                items.push({
                                    type: 'keyword',
                                    label: fallbackLabel,
                                    value: fallbackLabel,
                                    filterKey: lang === 'de' ? 'key_word_de_ss' : 'key_word_en_ss'
                                });
                            }
                        }
                    }
                }
                
                // Place GND
                if (group?.ObjPlaceGNDVoc) {
                    const label = fromVoc(group.ObjPlaceGNDVoc, lang)?.label;
                    if (label) {
                        items.push({
                            type: 'placeGND',
                            label,
                            value: label,
                            filterKey: lang === 'de' ? 'place_gnd_de_ss' : 'place_gnd_en_ss'
                        });
                    }
                }
                
                // Person
                if (group?.ObjPersonTxt || group?.ObjPersonTxt_de || group?.ObjPersonTxt_en) {
                    const personText = pickLang(group, "ObjPersonTxt", lang);
                    if (personText && personText.trim()) {
                        items.push({
                            type: 'person',
                            label: personText,
                            value: personText,
                            filterKey: lang === 'de' ? 'person_de_ss' : 'person_en_ss'
                        });
                    }
                }
                
                // Note: ObjTypeVoc is excluded as it contains metadata descriptors, not actual content
            }
            
            return items;
        })(),
    };
}/** Persons */

export function toPerson(src: any, lang: Lang = "en"): Person {
    return {
        id: src.Id,
        lastModified: src.__lastModified,

        name: pickLang(src, "PerPersonTxt", lang),
        date: pickLang(src, "PerDateTxt", lang),
        birthYear: typeof src.PerBirthYearTxt === "number"
            ? src.PerBirthYearTxt
            : Number(src.PerBirthYearTxt ?? NaN) || undefined,

        gndLink: pickFirstString(src, "PerGNDLinkTxt"),
        personSort: pickFirstString(src, "PerPersonSortTxt"),

        // Transform PerURLGrp to create proper URL objects
        urls: ((): PersonUrl[] => {
            const urls: PersonUrl[] = [];
            
            // Add PerURLGrp links
            const grp = src.PerURLGrp;
            if (grp && Array.isArray(grp)) {
                grp.forEach(item => {
                    const addressText = item[`ObjAddressTxt_${lang}`] || item.ObjAddressTxt_en || item.ObjAddressTxt_de;
                    if (addressText) {
                        const urlMatch = addressText.match(/href="([^"]+)"/);
                        const textMatch = addressText.match(/>([^<]+)</);
                        if (urlMatch && textMatch) {
                            urls.push({
                                label: textMatch[1].trim(),
                                url: urlMatch[1]
                            });
                        }
                    }
                });
            }
            
            return urls;
        })(),

        // Keep the original objects structure for now
        objects: src.PerObjectRef,
    };
}


