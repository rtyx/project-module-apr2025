import { ObjectId } from 'mongodb';

// Base MongoDB document interface
export interface MongoDocument {
  _id?: ObjectId;
}

export interface ObjCategoryVoc {
  NodeId: number;
  LabelTxt_aa: string;
  LabelTxt_de: string;
  LabelTxt_ab: string;
  LabelTxt_en: string;
}

export interface ObjSystematicsVoc {
  NodeId: number;
  LabelTxt_en: string;
  LabelTxt_de: string;
}

export interface ObjMultimediaRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: MultimediaItem[];
}

export interface MultimediaItem {
  ReferencedId?: number;
  Thumbnails?: Thumbnail[];
  MulPhotocreditTxt?: string;
  MulUsageBoo?: boolean;
  MulInternetVoc?: VocabularyNode;
}

export interface ObjPersonRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: PersonRefItem[];
}

export interface PersonRefItem {
  PerDateTxt_de?: string;
  PerDateTxt_en?: string;
  LinkLabelTxt_de?: string;
  LinkLabelTxt_en?: string;
  ReferencedId?: number;
  SortLnu?: number | null;
}

export interface ObjPersonMultipleRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: PersonRefItem[];
}

export interface ObjContentDescriptionGrp {
  ObjArtisticCurrencVoc?: VocabularyNode;
  ObjKeyWordVoc?: VocabularyNode | null;
  ObjPlaceGNDVoc?: VocabularyNode | null;
  ObjPersonTxt_de?: string;
  ObjPersonTxt_en?: string;
  ObjTypeVoc?: VocabularyNode;
}

export interface VocabularyNode {
  NodeId: number;
  LabelTxt_de?: string;
  LabelTxt_en?: string;
}

export interface ObjMultimediaMainImageRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: MultimediaItem[];
}

export interface ObjObjectARef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: ObjectRefItem[];
}

export interface ObjectRefItem {
  ReferencedId?: number;
  LinkLabelTxt_de?: string;
  LinkLabelTxt_en?: string;
}

export interface ObjObjectBRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: ObjectRefItem[];
}

export interface ObjOwnershipGrp {
  ObjProvenanceTxt: string;
  ObjSourceTxt?: null;
  ObjSortLnu: number;
}

export interface ObjObjectGroupRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: ObjectGroupRefItem[];
}

export interface ObjectGroupRefItem {
  ReferencedId?: number;
}

export interface ObjCurrentLocationGrp {
  LocationVoc: string | VocabularyNode;
  LocationRoomVoc?: VocabularyNode;
  LocationTxt_de: string;
  LocationTxt_en: string;
}

export interface ObjOwnershipStatusGrp {
  CategoryVoc?: VocabularyNode;
}

export interface ObjOnlineCollectionRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: ObjectRefItem[];
}

export interface Obj extends MongoDocument {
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
  'Inv. Nr.': string;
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
  ObjCategoryVoc?: ObjCategoryVoc;
  ObjSystematicsVoc?: ObjSystematicsVoc;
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
  ObjMultimediaRef?: ObjMultimediaRef;
  ObjPersonRef?: ObjPersonRef;
  ObjPersonMultipleRef?: ObjPersonMultipleRef;
  ObjContentDescriptionGrp?: ObjContentDescriptionGrp;
  ObjMultimediaMainImageRef?: ObjMultimediaMainImageRef;
  ObjObjectARef?: ObjObjectARef;
  ObjObjectBRef?: ObjObjectBRef;
  ObjOwnershipGrp?: ObjOwnershipGrp;
  ObjObjectGroupRef?: ObjObjectGroupRef;
  ObjCurrentLocationGrp?: ObjCurrentLocationGrp;
  ObjOwnershipStatusGrp?: ObjOwnershipStatusGrp;
  ObjOnlineCollectionRef?: ObjOnlineCollectionRef;
  ObjObjectAMulRef?: ObjectRefItem[];
  ObjObjectBMulRef?: ObjectRefItem[];
}

export interface PerURLGrp {
  ObjAddressTxt_de: string;
  ObjAddressTxt_en: string;
  ObjAddressTxt?: string;
}

export interface PerObjectRef {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: RawObjectRefItem[];
}

export interface ThumbSizes {
  ExtraSmallUri?: string;
  SmallUri?: string;
  MediumUri?: string;
  LargeUri?: string;
  ExtraLargeUri?: string;
}

export interface Thumbnail {
  DefaultBoo?: boolean;
  __lastModified?: string;
  Sizes?: ThumbSizes;
}

export interface RawObjectRefItem {
  ReferencedId?: number;
  ObjOnViewBoo?: boolean;
  ObjDateYearFromTxt?: string;
  Thumbnails?: Thumbnail[];
  LinkLabelTxt_en?: string;
  LinkLabelTxt_de?: string;
  LinkLabelTxt?: string;
}

export interface RawRef<TItem> {
  ModuleTxt: string;
  TotalSizeLnu: number;
  Items?: TItem[];
}

export interface Per extends MongoDocument {
  Id: number;
  __lastModified: string;

  PerPersonTxt_en?: string;
  PerPersonTxt_de?: string;
  PerPersonTxt?: string;

  PerDateTxt_en?: string;
  PerDateTxt_de?: string;
  PerDateTxt?: string;

  PerGNDLinkTxt?: string; // HTML with anchor
  PerPersonSortTxt?: string;
  PerBirthYearTxt?: number | string;

  PerURLGrp?: PerURLGrp[];

  PerObjectRef?: RawRef<RawObjectRefItem>;
}
