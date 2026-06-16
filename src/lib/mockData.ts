import dbConnect from './dbConnect';
import Mentor from './models/Mentor';
import University from './models/University';

export const mockMentors = [
  {
    name: 'Rahul Sharma',
    university: 'New York University',
    course: 'MS Data Science',
    country: 'USA',
    linkedin: 'https://linkedin.com/in/rahul-sharma',
    bio: 'Current MS Data Science student helping prospective students understand admissions, academics, housing, internships, and student life.',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul',
    isMock: true,
    status: 'active'
  },
  {
    name: 'Sarah Jenkins',
    university: 'Stanford University',
    course: 'MS Computer Science',
    country: 'USA',
    linkedin: 'https://linkedin.com/in/sarah-jenkins',
    bio: 'Specializing in AI/ML. Happy to guide on research opportunities, course selection, and Silicon Valley tech internships.',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    isMock: true,
    status: 'active'
  },
  {
    name: 'Ananya Patel',
    university: 'University of Toronto',
    course: 'MBA',
    country: 'Canada',
    linkedin: 'https://linkedin.com/in/ananya-patel',
    bio: 'MBA candidate. Mentoring on business school applications, case study interviews, Canadian job market, and work permits.',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ananya',
    isMock: true,
    status: 'active'
  },
  {
    name: 'Yuki Tanaka',
    university: 'University of Oxford',
    course: 'MSc Software Engineering',
    country: 'UK',
    linkedin: 'https://linkedin.com/in/yuki-tanaka',
    bio: 'Guide for Oxford applications, the college system, living in the UK, and software engineering roles in London.',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Yuki',
    isMock: true,
    status: 'active'
  },
  {
    name: 'David Miller',
    university: 'Technical University of Munich',
    course: 'MSc Informatics',
    country: 'Germany',
    linkedin: 'https://linkedin.com/in/david-miller',
    bio: 'Can help with tuition-free education in Germany, language requirements, student visa, and working student jobs.',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
    isMock: true,
    status: 'active'
  },
  {
    name: 'Priya Nair',
    university: 'National University of Singapore',
    course: 'Master of Computing',
    country: 'Singapore',
    linkedin: 'https://linkedin.com/in/priya-nair',
    bio: 'Offering guidance on Southeast Asian tech hubs, campus life, NUS admissions, and local job hunting.',
    profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya',
    isMock: true,
    status: 'active'
  }
];

export const mockUniversities = [
  {
    name: 'Massachusetts Institute of Technology (MIT)',
    country: 'USA',
    ranking: 1,
    fees: '$55,000 / year',
    acceptanceRate: '4.0%',
    program: 'Computer Science',
    degreeType: 'Graduate'
  },
  {
    name: 'Stanford University',
    country: 'USA',
    ranking: 2,
    fees: '$57,000 / year',
    acceptanceRate: '3.9%',
    program: 'Computer Science',
    degreeType: 'Graduate'
  },
  {
    name: 'University of Oxford',
    country: 'UK',
    ranking: 3,
    fees: '$48,000 / year',
    acceptanceRate: '14.0%',
    program: 'MSc Software Engineering',
    degreeType: 'Graduate'
  },
  {
    name: 'Harvard University',
    country: 'USA',
    ranking: 5,
    fees: '$52,000 / year',
    acceptanceRate: '4.0%',
    program: 'MBA',
    degreeType: 'MBA'
  },
  {
    name: 'Imperial College London',
    country: 'UK',
    ranking: 6,
    fees: '$41,000 / year',
    acceptanceRate: '15.0%',
    program: 'MSc Computing',
    degreeType: 'Graduate'
  },
  {
    name: 'National University of Singapore',
    country: 'Singapore',
    ranking: 8,
    fees: '$35,000 / year',
    acceptanceRate: '5.0%',
    program: 'Master of Computing',
    degreeType: 'Graduate'
  },
  {
    name: 'ETH Zurich',
    country: 'Switzerland',
    ranking: 9,
    fees: '$1,500 / year',
    acceptanceRate: '10.0%',
    program: 'MSc Computer Science',
    degreeType: 'Graduate'
  },
  {
    name: 'University of Toronto',
    country: 'Canada',
    ranking: 21,
    fees: '$45,000 / year',
    acceptanceRate: '43.0%',
    program: 'MBA',
    degreeType: 'MBA'
  },
  {
    name: 'Carnegie Mellon University',
    country: 'USA',
    ranking: 28,
    fees: '$54,000 / year',
    acceptanceRate: '13.5%',
    program: 'MS Artificial Intelligence',
    degreeType: 'MS'
  },
  {
    name: 'New York University',
    country: 'USA',
    ranking: 30,
    fees: '$62,000 / year',
    acceptanceRate: '12.5%',
    program: 'MS Data Science',
    degreeType: 'MS'
  },
  {
    name: 'Technical University of Munich',
    country: 'Germany',
    ranking: 49,
    fees: '$0 (No Tuition)',
    acceptanceRate: '8.0%',
    program: 'MSc Informatics',
    degreeType: 'Graduate'
  }
];

export async function seedDatabase() {
  await dbConnect();

  try {
    const mentorCount = await Mentor.countDocuments();
    if (mentorCount === 0) {
      console.log('Seeding mentors...');
      await Mentor.insertMany(mockMentors);
    }

    const universityCount = await University.countDocuments();
    if (universityCount === 0) {
      console.log('Seeding universities...');
      await University.insertMany(mockUniversities);
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}
