import dbConnect from '../dbConnect';
import University, { IUniversity } from '../models/University';
import { seedDatabase } from '../mockData';

export async function getUniversities(filters: {
  search?: string;
  country?: string;
  program?: string;
  degreeType?: string;
}): Promise<IUniversity[]> {
  await dbConnect();
  await seedDatabase();

  const filter: any = {};

  if (filters.search) {
    filter.$or = [
      { name: { $regex: new RegExp(filters.search, 'i') } },
      { country: { $regex: new RegExp(filters.search, 'i') } },
      { program: { $regex: new RegExp(filters.search, 'i') } }
    ];
  }

  if (filters.country) {
    filter.country = filters.country;
  }
  if (filters.program) {
    filter.program = { $regex: new RegExp(filters.program, 'i') };
  }
  if (filters.degreeType) {
    filter.degreeType = filters.degreeType;
  }

  return University.find(filter).sort({ ranking: 1 });
}

export async function getUniversityFilterOptions(): Promise<{
  countries: string[];
  programs: string[];
  degreeTypes: string[];
}> {
  await dbConnect();
  await seedDatabase();

  const countries = await University.distinct('country');
  const programs = await University.distinct('program');
  const degreeTypes = await University.distinct('degreeType');

  return {
    countries: countries.sort(),
    programs: programs.sort(),
    degreeTypes: degreeTypes.sort()
  };
}
