import { Artwork, fromVoc, Lang, mapMultimediaItem, mapPersonRefItem, Person, PersonUrl, pickFirstString, pickLang, toRef } from "./clean-models";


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

        onView: pickLang(src, "ObjOnViewTxt", lang),
        briefDescription: pickLang(src, "ObjBriefDescriptionTxt", lang),
        briefDescriptionSource: pickLang(src, "ObjBriefDescriptionSourceTxt", lang),
        materialTechnique: pickLang(src, "ObjMaterialTechniqueTxt", lang),
        dimensions: pickLang(src, "ObjDimensionsTxt", lang),

        inventoryNumber: src["Inv. Nr."],
        creditline: pickLang(src, "ObjCreditlineTxt", lang),
        inscription: pickLang(src, "ObjInscriptionTxt", lang),
        inscriptionsMarks: pickLang(src, "ObjInscriptionsMarks", lang),
        editionNumber: src.ObjEditionNrTxt ?? null,
        edition: src.ObjEditionTxt ?? null,
        objectNumber: pickFirstString(src, "ObjObjectNumberTxt"),
        acquisitionYear: pickFirstString(src, "ObjAcquisitionYearTxt"),

        literature: pickFirstString(src, "ObjLiteratureTxt"),

        category: fromVoc(src.ObjCategoryVoc, lang),
        systematics: fromVoc(src.ObjSystematicsVoc, lang),

        currentLocation: (() => {
            const isOnView = pickLang(src, "ObjOnViewTxt", lang);
            if (!isOnView) return undefined;
            
            // First try the direct text field
            const directLocation = pickFirstString(src, "ObjCurrentLocationTxt");
            if (directLocation) return directLocation;
            
            // Then try the location group structure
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
            
            return undefined;
        })(),
        currentLocationDetail: (() => {
            const isOnView = pickLang(src, "ObjOnViewTxt", lang);
            if (!isOnView) return undefined;
            
            if (!src.ObjCurrentLocationGrp || !Array.isArray(src.ObjCurrentLocationGrp)) return undefined;
            
            for (const group of src.ObjCurrentLocationGrp) {
                // Get the main location
                let location = pickLang(group, "LocationTxt", lang);
                if (!location) {
                    if (typeof group.LocationVoc === "string") {
                        location = group.LocationVoc;
                    } else if (group.LocationVoc && typeof group.LocationVoc === "object") {
                        location = pickLang(group.LocationVoc as any, "LabelTxt", lang);
                    }
                }
                
                if (location) {
                    // Get room information
                    let room: string | undefined;
                    if (group.LocationRoomVoc) {
                        if (typeof group.LocationRoomVoc === "string") {
                            room = group.LocationRoomVoc;
                        } else if (typeof group.LocationRoomVoc === "object") {
                            room = pickLang(group.LocationRoomVoc as any, "LabelTxt", lang);
                        }
                    }
                    
                    return {
                        location: String(location),
                        room: room ? String(room) : undefined,
                        text: pickLang(group, "LocationTxt", lang) ? String(pickLang(group, "LocationTxt", lang)) : undefined,
                    };
                }
            }
            
            return undefined;
        })(),

        locationCount: (() => {
            const isOnView = pickLang(src, "ObjOnViewTxt", lang);
            return isOnView ? (Number(src.ObjLocationCountTxt ?? 0) || undefined) : undefined;
        })(),
        recentAcquisition: !!src.ObjRecentAcquisitionBoo,
        multiplePersons: !!src.ObjMultiplePersonsBoo,

        personList: pickLang(src, "ObjPersonListTxt", lang),
        personWorksCount: pickLang(src, "ObjPersonWorksCountTxt", lang),
        worksCount: pickLang(src, "ObjPersonWorksCountTxt", lang),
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
        people: toRef(src.ObjPersonRef, lang, (item) => mapPersonRefItem(item, lang)),
        peopleAdditional: toRef(src.ObjPersonMultipleRef, lang, (item) => mapPersonRefItem(item, lang)),
        objectA: toRef(src.ObjObjectARef, lang),
        objectB: toRef(src.ObjObjectBRef, lang),
        objectGroup: toRef(src.ObjObjectGroupRef, lang),
        onlineCollection: toRef(src.ObjOnlineCollectionRef, lang),

        objectARefs: src.ObjObjectAMulRef,
        objectBRefs: src.ObjObjectBMulRef,

        ownership: Array.isArray(src.ObjOwnershipGrp)
            ? src.ObjOwnershipGrp.map((entry: any) => ({
                provenance: String(entry.ObjProvenanceTxt ?? ""),
                source: entry.ObjSourceTxt != null
                    ? String(entry.ObjSourceTxt)
                    : null,
                sort: Number(entry.ObjSortLnu ?? 0),
            }))
            : src.ObjOwnershipGrp
            ? [{
                provenance: String(src.ObjOwnershipGrp.ObjProvenanceTxt ?? ""),
                source: src.ObjOwnershipGrp.ObjSourceTxt != null
                    ? String(src.ObjOwnershipGrp.ObjSourceTxt)
                    : null,
                sort: Number(src.ObjOwnershipGrp.ObjSortLnu ?? 0),
            }]
            : undefined,

        ownershipStatus: src.ObjOwnershipStatusGrp
            ? {
                category: fromVoc(src.ObjOwnershipStatusGrp?.CategoryVoc, lang)
                    ?.label,
            }
            : undefined,

        contentDescription: (() => {
            if (!src.ObjContentDescriptionGrp) return undefined;
            
            // Handle both array and single object cases
            const contentGroups = Array.isArray(src.ObjContentDescriptionGrp) 
                ? src.ObjContentDescriptionGrp 
                : [src.ObjContentDescriptionGrp];
            
            // Collect all available data from all content groups
            let artisticCurrency: string | undefined;
            let keywords: string[] | null = null;
            let placeGND: string | null = null;
            let person: string | undefined;
            let type: string | undefined;
            
            for (const group of contentGroups) {
                // Artistic Currency
                if (!artisticCurrency) {
                    artisticCurrency = fromVoc(group?.ObjArtisticCurrencVoc, lang)?.label;
                }
                
                // Keywords - collect from all groups
                if (group?.ObjKeyWordVoc) {
                    const raw = group.ObjKeyWordVoc;
                    if (typeof raw === "string") {
                        if (!keywords) keywords = [raw];
                        else if (Array.isArray(keywords)) keywords.push(raw);
                        else keywords = [keywords, raw];
                    } else if (raw && typeof raw === "object") {
                        // Try to get the label in the current language
                        const label = pickLang(raw as any, "LabelTxt", lang);
                        if (label) {
                            if (!keywords) keywords = [label];
                            else if (Array.isArray(keywords)) keywords.push(label);
                            else keywords = [keywords, label];
                        } else {
                            // Fallback to any available label
                            const fallbackLabel = pickFirstString(raw as any, "LabelTxt_en", "LabelTxt_de", "LabelTxt");
                            if (fallbackLabel) {
                                if (!keywords) keywords = [fallbackLabel];
                                else if (Array.isArray(keywords)) keywords.push(fallbackLabel);
                                else keywords = [keywords, fallbackLabel];
                            }
                        }
                    }
                }
                
                // Place GND
                if (!placeGND) {
                    placeGND = fromVoc(group?.ObjPlaceGNDVoc, lang)?.label ?? null;
                }
                
                // Person
                if (!person) {
                    person = pickLang(group, "ObjPersonTxt", lang);
                }
                
                // Type
                if (!type) {
                    type = fromVoc(group?.ObjTypeVoc, lang)?.label;
                }
            }
            
            return {
                artisticCurrency,
                keywords,
                placeGND,
                person,
                type,
            };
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


