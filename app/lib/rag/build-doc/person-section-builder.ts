/**
 * @fileoverview Person-specific section building functions.
 * 
 * This module handles the extraction of biographical sections from person data.
 * It processes person names, biographical text, and associated works.
 * 
 * @module person-section-builder
 */

import type { Person } from '../../../types/person';
import type { PersonSections, ProcessingResult } from './types';

/**
 * Builds all sections for a person document.
 * 
 * Extracts biographical information and associated works from a Person object.
 * 
 * @param person - Transformed person data
 * @returns A ProcessingResult containing PersonSections or errors
 */
export function buildPersonSections(person: Person): ProcessingResult<PersonSections> {
  try {
    // Build biographical section
    const bioParts: string[] = [];
    
    if (person.name) {
      bioParts.push(person.name);
    }
    
    if (person.birthYear || person.deathYear) {
      const dates = `${person.birthYear || '?'} - ${person.deathYear || '?'}`;
      bioParts.push(dates);
    }
    
    if (person.biography) {
      bioParts.push(person.biography);
    }
    
    if (person.nationality) {
      bioParts.push(`Nationality: ${person.nationality}`);
    }
    
    if (person.profession) {
      bioParts.push(`Profession: ${person.profession}`);
    }
    
    const bio = bioParts.join('\n').trim();
    
    // Build works section (simplified for now)
    let works = '';
    if (person.profession) {
      works = `Known for: ${person.profession}`;
    }
    
    const sections: PersonSections = {
      bio: bio || person.name || 'Unknown person',
      works: works || 'No associated works information available',
    };

    return {
      success: true,
      data: sections,
    };

  } catch (error) {
    return {
      success: false,
      errors: [`Failed to build person sections: ${(error as Error).message}`],
    };
  }
}