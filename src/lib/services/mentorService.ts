import dbConnect from '../dbConnect';
import Mentor, { IMentor } from '../models/Mentor';
import MentorshipRequest, { IMentorshipRequest } from '../models/MentorshipRequest';
import MentorApplication, { IMentorApplication } from '../models/MentorApplication';
import { seedDatabase } from '../mockData';

export async function getMentors(filters: { 
  country?: string; 
  university?: string;
  includeInactive?: boolean;
}): Promise<IMentor[]> {
  await dbConnect();
  await seedDatabase();

  const filter: any = {};
  
  // By default, only show active mentors to students
  if (!filters.includeInactive) {
    filter.status = 'active';
  }

  if (filters.country) {
    filter.country = { $regex: new RegExp(filters.country, 'i') };
  }
  if (filters.university) {
    filter.university = { $regex: new RegExp(filters.university, 'i') };
  }

  return Mentor.find(filter).sort({ createdAt: -1 });
}

export async function getMentorFilterOptions(): Promise<{ countries: string[]; universities: string[] }> {
  await dbConnect();
  await seedDatabase();

  // Distinct values only from active mentors for clean public filters
  const countries = await Mentor.distinct('country', { status: 'active' });
  const universities = await Mentor.distinct('university', { status: 'active' });

  return {
    countries: countries.sort(),
    universities: universities.sort()
  };
}

export async function createMentorshipRequest(
  mentorId: string,
  studentName: string,
  studentEmail: string,
  question: string
): Promise<IMentorshipRequest> {
  await dbConnect();
  if (!mentorId || !studentName || !studentEmail || !question) {
    throw new Error('All fields are required');
  }

  return MentorshipRequest.create({
    mentorId,
    studentName,
    studentEmail,
    question,
    status: 'pending'
  });
}

export async function getMentorshipRequests(studentEmail?: string): Promise<IMentorshipRequest[]> {
  await dbConnect();
  const query = studentEmail ? { studentEmail } : {};
  return MentorshipRequest.find(query)
    .populate('mentorId')
    .sort({ createdAt: -1 });
}

// ==========================================
// Admin Mentor CRUD Service Functions
// ==========================================

export async function createMentorAdmin(mentorDetails: Partial<IMentor>): Promise<IMentor> {
  await dbConnect();
  if (!mentorDetails.name || !mentorDetails.university || !mentorDetails.course || !mentorDetails.country || !mentorDetails.linkedin || !mentorDetails.bio) {
    throw new Error('Required fields are missing');
  }
  return Mentor.create({
    ...mentorDetails,
    isMock: mentorDetails.isMock !== undefined ? mentorDetails.isMock : false,
    status: mentorDetails.status || 'active'
  });
}

export async function updateMentorAdmin(mentorId: string, mentorDetails: Partial<IMentor>): Promise<IMentor | null> {
  await dbConnect();
  return Mentor.findByIdAndUpdate(
    mentorId,
    { $set: mentorDetails },
    { new: true }
  );
}

export async function deleteMentorAdmin(mentorId: string): Promise<IMentor | null> {
  await dbConnect();
  return Mentor.findByIdAndDelete(mentorId);
}

// ==========================================
// Mentor Applications Service Functions
// ==========================================

export async function createMentorApplication(appDetails: {
  name: string;
  university: string;
  program: string;
  country: string;
  linkedin: string;
  reason: string;
}): Promise<IMentorApplication> {
  await dbConnect();
  const { name, university, program, country, linkedin, reason } = appDetails;
  if (!name || !university || !program || !country || !linkedin || !reason) {
    throw new Error('All form fields are required');
  }

  return MentorApplication.create({
    name,
    university,
    program,
    country,
    linkedin,
    reason,
    status: 'pending'
  });
}

export async function getMentorApplications(): Promise<IMentorApplication[]> {
  await dbConnect();
  return MentorApplication.find({}).sort({ createdAt: -1 });
}

export async function updateMentorApplicationStatus(
  appId: string,
  status: 'approved' | 'rejected'
): Promise<IMentorApplication | null> {
  await dbConnect();
  
  const application = await MentorApplication.findById(appId);
  if (!application) {
    throw new Error('Application not found');
  }

  application.status = status;
  await application.save();

  // If approved, create active Mentor profile
  if (status === 'approved') {
    await Mentor.create({
      name: application.name,
      university: application.university,
      course: application.program,
      country: application.country,
      linkedin: application.linkedin,
      bio: application.reason,
      profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(application.name)}`,
      isMock: false,
      status: 'active'
    });
  }

  return application;
}
