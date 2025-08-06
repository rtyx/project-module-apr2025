import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { normalise } from './util/normalise';

// Type for the raw JSON data structure
type ArtistJsonData = {
  PID: string;
  PFirst: string;
  PName: string;
  PBirthPrefix: string;
  PBirthDate: string;
  PBirthPlace: string;
  PBirthCountry: string;
  PDeathPrefix: string;
  PDeathDate: string;
  PDeathPlace: string;
  PDeathCountry: string;
  PLifeDataCombined: string;
  PNationality: string;
  PCurrentLocation: string;
  PGender: string;
  PType: string;
};

const prisma = new PrismaClient();

export async function seedArtists() {
  const artists: ArtistJsonData[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'artists.json'), 'utf-8'));

  const artistData = artists.map(artist => {
    return ({
      id: Number(artist.PID),
      first: normalise(artist.PFirst),
      name: normalise(artist.PName),
      birthPrefix: normalise(artist.PBirthPrefix),
      birthDate: normalise(artist.PBirthDate),
      birthPlace: normalise(artist.PBirthPlace),
      birthCountry: normalise(artist.PBirthCountry),
      deathPrefix: normalise(artist.PDeathPrefix),
      deathDate: normalise(artist.PDeathDate),
      deathPlace: normalise(artist.PDeathPlace),
      deathCountry: normalise(artist.PDeathCountry),
      lifeDataCombined: normalise(artist.PLifeDataCombined),
      nationality: normalise(artist.PNationality),
      currentLocation: normalise(artist.PCurrentLocation),
      gender: normalise(artist.PGender),
      type: normalise(artist.PType)
    });
  });

  await prisma.artist.createMany({
    data: artistData
  });

  console.log('Artists successfully seeded!');
}
