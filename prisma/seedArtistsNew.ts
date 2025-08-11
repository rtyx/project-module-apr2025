import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

// Type for the new JSON data structure
type NewArtistJsonData = {
  Id: number;
  PerPersonTxt_en: string;
  PerPersonTxt_de: string;
  PerPersonSortTxt: string;
  PerBirthYearTxt: number;
  PerDateTxt_de: string;
  PerDateTxt_en: string;
  PerGNDLinkTxt: string;
  PerURLGrp: any[];
  PerObjectRef: any;
  __lastModified: string;
};

const prisma = new PrismaClient();

export async function seedArtistsNew() {
  console.log('Reading new artists data...');
  const artists: NewArtistJsonData[] = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'eMP_Person_Export.json'), 'utf-8')
  );

  console.log(`Found ${artists.length} artists to seed`);

  const artistData = artists.map(artist => {
    // Parse the last modified date
    const lastModified = artist.__lastModified ? new Date(artist.__lastModified) : null;
    
    // Extract birth/death information from the date text
    const dateTextEn = artist.PerDateTxt_en || '';
    const dateTextDe = artist.PerDateTxt_de || '';
    
    // Try to extract birth and death years from the date text
    const birthYear = artist.PerBirthYearTxt || null;
    const deathYear = extractDeathYear(dateTextEn);
    
    // Extract birth/death places from date text
    const { birthPlace, deathPlace } = extractPlaces(dateTextEn);
    
    return {
      id: artist.Id,
      perPersonTxtEn: artist.PerPersonTxt_en || null,
      perPersonTxtDe: artist.PerPersonTxt_de || null,
      perPersonSortTxt: artist.PerPersonSortTxt || null,
      perBirthYearTxt: birthYear,
      perDateTxtEn: artist.PerDateTxt_en || null,
      perDateTxtDe: artist.PerDateTxt_de || null,
      perGndLinkTxt: artist.PerGNDLinkTxt || null,
      perUrlGrp: artist.PerURLGrp || null,
      perObjectRef: artist.PerObjectRef || null,
      lastModified: lastModified,
      
      // Legacy fields - try to populate from new data
      first: extractFirstName(artist.PerPersonTxt_en),
      name: extractLastName(artist.PerPersonTxt_en),
      birthPrefix: null,
      birthDate: birthYear ? birthYear.toString() : null,
      birthPlace: birthPlace,
      birthCountry: null,
      deathPrefix: null,
      deathDate: deathYear ? deathYear.toString() : null,
      deathPlace: deathPlace,
      deathCountry: null,
      lifeDataCombined: artist.PerDateTxt_en || null,
      nationality: null,
      currentLocation: null,
      gender: null,
      type: null
    };
  });

  console.log('Creating artists in database...');
  
  // Use upsert to handle potential duplicates
  for (const artist of artistData) {
    await prisma.artist.upsert({
      where: { id: artist.id },
      update: artist,
      create: artist
    });
  }

  console.log('Artists successfully seeded!');
}

// Helper function to extract death year from date text
function extractDeathYear(dateText: string): number | null {
  const match = dateText.match(/(?:–|–|–)\s*(\d{4})/);
  return match ? parseInt(match[1]) : null;
}

// Helper function to extract birth and death places
function extractPlaces(dateText: string): { birthPlace: string | null; deathPlace: string | null } {
  const parts = dateText.split(/(?:–|–|–)/);
  if (parts.length >= 2) {
    const birthPart = parts[0].trim();
    const deathPart = parts[1].trim();
    
    // Extract place from birth part (after year)
    const birthMatch = birthPart.match(/\d{4}\s+(.+)/);
    const birthPlace = birthMatch ? birthMatch[1].trim() : null;
    
    // Extract place from death part (after year)
    const deathMatch = deathPart.match(/\d{4}\s+(.+)/);
    const deathPlace = deathMatch ? deathMatch[1].trim() : null;
    
    return { birthPlace, deathPlace };
  }
  return { birthPlace: null, deathPlace: null };
}

// Helper function to extract first name
function extractFirstName(fullName: string): string | null {
  if (!fullName) return null;
  const parts = fullName.trim().split(' ');
  return parts.length > 1 ? parts[0] : null;
}

// Helper function to extract last name
function extractLastName(fullName: string): string | null {
  if (!fullName) return null;
  const parts = fullName.trim().split(' ');
  return parts.length > 1 ? parts.slice(1).join(' ') : fullName;
}
