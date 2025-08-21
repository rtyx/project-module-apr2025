import { Artwork, fromVoc, Lang, mapMultimediaItem, mapPersonRefItem, normalizeCurrentLocationDetail, Person, pickFirstString, pickLang, toRef } from "./clean-models";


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

        currentLocation: src.ObjOnViewTxt ? pickFirstString(src, "ObjCurrentLocationTxt") : undefined,
        currentLocationDetail: src.ObjOnViewTxt ? normalizeCurrentLocationDetail(
            src.ObjCurrentLocationGrp,
            lang
        ) : undefined,

        locationCount: src.ObjOnViewTxt ? (Number(src.ObjLocationCountTxt ?? 0) || undefined) : undefined,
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

        contentDescription: src.ObjContentDescriptionGrp
            ? {
                artisticCurrency: fromVoc(src.ObjContentDescriptionGrp?.ObjArtisticCurrencVoc, lang)
                    ?.label,
                // Some sources give *Voc, some give already-string. Prefer label if voc, else value.
                keywords: ((): string | null => {
                    const raw = src.ObjContentDescriptionGrp?.ObjKeyWordVoc;
                    if (!raw) return null;
                    if (typeof raw === "string") return raw;
                    const lab = fromVoc(raw, lang)?.label;
                    return lab ?? null;
                })(),
                placeGND: ((): string | null => {
                    const raw = src.ObjContentDescriptionGrp?.ObjPlaceGNDVoc;
                    if (!raw) return null;
                    if (typeof raw === "string") return raw;
                    const lab = fromVoc(raw, lang)?.label;
                    return lab ?? null;
                })(),
                person: pickLang(
                    src.ObjContentDescriptionGrp,
                    "ObjPersonTxt",
                    lang
                ),
                type: fromVoc(src.ObjContentDescriptionGrp?.ObjTypeVoc, lang)
                    ?.label,
            }
            : undefined,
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

        // Some datasets tuck address under PerURLGrp / ObjAddressTxt_*
        address: ((): string | undefined => {
            const grp = src.PerURLGrp;
            if (!grp) return undefined;
            return pickLang(grp, "ObjAddressTxt", lang);
        })(),

        objects: toRef(src.PerObjectRef, lang, (item) => mapPersonRefItem(item, lang)),
    };
}

