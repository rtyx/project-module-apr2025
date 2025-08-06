import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { normalise } from './util/normalise';

const prisma = new PrismaClient();

// Type for the raw JSON data structure
type ArtworkJsonData = {
  ObjId: string;
  ObjTitleFurtherTxt: string;
  ObjMaterialTechniqueTxt: string;
  ObjDimensionsTxt: string;
  ObjInvNr: string;
  ObjCreditlineTxt: string;
  ObjEditionNrTxt: string;
  ObjEditionTxt: string;
  ObjInvNrTxt: string;
  ObjAcquisitionYearTxt: string;
  ObjCategoryTxt: string;
  ObjSystematics: string;
  ObjDateFrom: string;
  ObjMultimediaReferenceID: string;
  ObjDurationTxt: string;
  ObjTitleTxt: string;
  ObjDateTxt: string;
  ObjKeywords: string;
  ObjArtisticMovement: string;
  ObjPlace: string;
  ObjPersonDisplayTxt: string;
  ObjPersonID: string;
  eMP: string;
  ObjDataCheck: string;
  ObjObjectARef: any[];
  ObjObjectBRef: {
    ObjObjectBRef_ReferencedId: string;
  }[];
};

export async function seedArtworks() {
  const artworks1 = JSON.parse(fs.readFileSync(path.join(__dirname, 'artworks_1.json'), 'utf-8'));
  const artworks2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'artworks_2.json'), 'utf-8'));
  const artworks: ArtworkJsonData[] = [...artworks1, ...artworks2];

  const artworkData = artworks.map(artwork => {
    return ({
      id: Number(artwork.ObjId),
      alternativeTitles: normalise(artwork.ObjTitleFurtherTxt),
      technique: normalise(artwork.ObjMaterialTechniqueTxt),
      dimensions: normalise(artwork.ObjDimensionsTxt),
      inventoryKey: normalise(artwork.ObjInvNr),
      credit: normalise(artwork.ObjCreditlineTxt),
      editionNr: normalise(artwork.ObjEditionNrTxt),
      edition: normalise(artwork.ObjEditionTxt),
      acquisitionYear: normalise(artwork.ObjAcquisitionYearTxt),
      category: normalise(artwork.ObjCategoryTxt),
      systematics: normalise(artwork.ObjSystematics),
      dateFrom: artwork.ObjDateFrom ? Number(artwork.ObjDateFrom) : null,
      multimediaReference: normalise(artwork.ObjMultimediaReferenceID),
      duration: normalise(artwork.ObjDurationTxt),
      title: normalise(artwork.ObjTitleTxt),
      date: normalise(artwork.ObjDateTxt),
      keywords: artwork.ObjKeywords ? artwork.ObjKeywords.split(';').map(normalise).filter((k: string | null): k is string => k !== null) : [],
      movements: artwork.ObjArtisticMovement ? artwork.ObjArtisticMovement.split(';').map(normalise).filter((m: string | null): m is string => m !== null) : [],
      place: normalise(artwork.ObjPlace),
      persons: artwork.ObjPersonID ? artwork.ObjPersonID.split(';').map(Number) : [],
      checked: artwork.ObjDataCheck === 'data checked',
      personsDisplay: normalise(artwork.ObjPersonDisplayTxt),
      imageUrl: null
    });
  });

  await prisma.artwork.createMany({
    data: artworkData
  });

  console.log('Artworks successfully seeded!');

  const movements = new Set<string>();
  const keywords = new Set<string>();
  const categories = new Set<string>();

  for (let { ObjArtisticMovement, ObjKeywords, ObjCategoryTxt } of artworks) {
    if (ObjArtisticMovement) {
      ObjArtisticMovement.split(';').map(normalise).filter((m: string | null) => !!m).forEach((m: string | null) => movements.add(m as string));
    }

    if (ObjKeywords) {
      ObjKeywords.split(';').map(normalise).filter((k: string | null) => !!k).forEach((k: string | null) => keywords.add(k as string));
    }

    if (ObjCategoryTxt) {
      ObjCategoryTxt.split(';').map(normalise).filter((c: string | null) => !!c).forEach((c: string | null) => categories.add(c as string));
    }
  }

  await prisma.keyword.createMany({
    data: [...Array.from(keywords)].map(name => ({ name }))
  });

  console.log('Keywords successfully seeded!');

  await prisma.movement.createMany({
    data: [...Array.from(movements)].map(name => ({ name }))
  });

  console.log('Movements successfully seeded!');

  await prisma.category.createMany({
    data: [...Array.from(categories)].map(name => ({ name }))
  });

  console.log('Categories successfully seeded!');
}