import { ObjectId } from 'mongodb';

// Base MongoDB document interface
export interface MongoDocument {
  _id?: ObjectId;
}

export interface Artworks_ObjCategoryVoc {
  NodeId: number;
  LabelTxt_aa: string;
  LabelTxt_de: string;
  LabelTxt_ab: string;
  LabelTxt_en: string;
}

export interface Artworks_ObjSystematicsVoc {
  NodeId: number;
  LabelTxt_en: string;
  LabelTxt_de: string;
}

export interface Artworks_ObjMultimediaRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: object[];
}

export interface Artworks_ObjPersonRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: object[];
}

export interface Artworks_ObjPersonMultipleRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: object[];
}

export interface Artworks_ObjContentDescriptionGrp {
  ObjArtisticCurrencVoc?: object;
  ObjKeyWordVoc?: null;
  ObjPlaceGNDVoc?: null;
  ObjPersonTxt: string;
  ObjTypeVoc?: object;
}

export interface Artworks_ObjMultimediaMainImageRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: object[];
}

export interface Artworks_ObjObjectARef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: any[];
}

export interface Artworks_ObjObjectBRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: any[];
}

export interface Artworks_ObjOwnershipGrp {
  ObjProvenanceTxt: string;
  ObjSourceTxt?: null;
  ObjSortLnu: number;
}

export interface Artworks_ObjObjectGroupRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: object[];
}

export interface Artworks_ObjCurrentLocationGrp {
  LocationVoc: string;
  LocationRoomVoc?: object;
  LocationTxt_de: string;
  LocationTxt_en: string;
}

export interface Artworks_ObjOwnershipStatusGrp {
  CategoryVoc?: object;
}

export interface Artworks_ObjOnlineCollectionRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: any[];
}

export interface Artworks extends MongoDocument {
  ObjOnViewTxt_de: string;
  ObjOnViewTxt_en: string;
  ObjBriefDescriptionTxt_en: string;
  ObjBriefDescriptionTxt_de: string;
  ObjBriefDescriptionSourceTxt_de: string;
  ObjBriefDescriptionSourceTxt_en: string;
  ObjTitleFurtherTxt_de: string;
  ObjTitleFurtherTxt_en: string;
  ObjMaterialTechniqueTxt_de: string;
  ObjMaterialTechniqueTxt_en: string;
  ObjDimensionsTxt_de: string;
  ObjDimensionsTxt_en: string;
  "Inv. Nr.": string;
  ObjCreditlineTxt_de: string;
  ObjCreditlineTxt_en: string;
  ObjInscriptionTxt_de: string;
  ObjInscriptionTxt_en: string;
  ObjInscriptionsMarks_de: string;
  ObjInscriptionsMarks_en: string;
  ObjEditionNrTxt?: null;
  ObjEditionTxt?: null;
  ObjObjectNumberTxt: string;
  ObjAcquisitionYearTxt: string;
  ObjLiteratureTxt: string;
  ObjCategoryVoc?: Artworks_ObjCategoryVoc;
  ObjSystematicsVoc?: Artworks_ObjSystematicsVoc;
  ObjDateSortTxt: string;
  ObjPersonSortTxt: string;
  ObjCurrentLocationTxt: string;
  ObjRecentAcquisitionBoo: boolean;
  ObjPersonListTxt_de: string;
  ObjPersonListTxt_en: string;
  ObjDurationTxt_en: string;
  ObjDurationTxt_de: string;
  ObjTitleTxt: string;
  ObjDateTxt_en: string;
  ObjDateTxt_de: string;
  ObjPersonWorksCountTxt_de: string;
  ObjPersonWorksCountTxt_en: string;
  ObjWorksCountTxt_de: string;
  ObjWorksCountTxt_en: string;
  ObjPersonMasonryTxt_de: string;
  ObjPersonMasonryTxt_en: string;
  ObjTitleDateTxt_en: string;
  ObjTitleDateTxt_de: string;
  ObjMultiplePersonsBoo: boolean;
  ObjProvenanceWithoutDateTxt_de: string;
  ObjProvenanceWithoutDateTxt_en: string;
  ObjEncodedIdTxt: string;
  ObjOtherNumberTxt: string;
  ObjAboutProvenanceTxt_de: string;
  ObjAboutProvenanceTxt_en: string;
  ObjProvenanceCategoryTxt_en?: null;
  ObjProvenanceCategoryTxt_de?: null;
  ObjProvenancePlaceholderTxt_en?: null;
  ObjProvenancePlaceholderTxt_de?: null;
  ObjProvenanceInternetPublicBoo: boolean;
  ObjProvenanceLitTxt: string;
  ObjBernerAmpelTxt_de: string;
  ObjLocationCountTxt: number;
  ObjBernerAmpelTxt_en: string;
  Id: number;
  __lastModified: string;
  ObjMultimediaRef?: Artworks_ObjMultimediaRef;
  ObjPersonRef?: Artworks_ObjPersonRef;
  ObjPersonMultipleRef?: Artworks_ObjPersonMultipleRef;
  ObjContentDescriptionGrp?: Artworks_ObjContentDescriptionGrp;
  ObjMultimediaMainImageRef?: Artworks_ObjMultimediaMainImageRef;
  ObjObjectARef?: Artworks_ObjObjectARef;
  ObjObjectBRef?: Artworks_ObjObjectBRef;
  ObjOwnershipGrp?: Artworks_ObjOwnershipGrp;
  ObjObjectGroupRef?: Artworks_ObjObjectGroupRef;
  ObjCurrentLocationGrp?: Artworks_ObjCurrentLocationGrp;
  ObjOwnershipStatusGrp?: Artworks_ObjOwnershipStatusGrp;
  ObjOnlineCollectionRef?: Artworks_ObjOnlineCollectionRef;
  ObjObjectAMulRef?: any[];
  ObjObjectBMulRef?: any[];
}

export interface Persons_PerURLGrp {
  ObjAddressTxt_de: string;
  ObjAddressTxt_en: string;
}

export interface Persons_PerObjectRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: object[];
}

export interface Persons extends MongoDocument {
  PerDateTxt_de: string;
  PerDateTxt_en: string;
  PerGNDLinkTxt: string;
  PerPersonSortTxt: string;
  PerBirthYearTxt: number;
  PerPersonTxt_en: string;
  PerPersonTxt_de: string;
  Id: number;
  __lastModified: string;
  PerURLGrp?: Persons_PerURLGrp;
  PerObjectRef?: Persons_PerObjectRef;
}

