import { PersonsController } from '@/app/lib/controllers/persons-controller';
import { PersonRepository } from '@/app/lib/repositories/person-repository';
import { PersonsService } from '@/app/lib/services/persons-service';
import { NextRequest } from 'next/server';

const personRepository = new PersonRepository();
const personsService = new PersonsService(personRepository);
const personsController = new PersonsController(personsService);

export async function GET(request: NextRequest) {
  return personsController.searchPersons(request);
}
