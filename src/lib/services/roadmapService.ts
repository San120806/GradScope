import dbConnect from '../dbConnect';
import Roadmap, { IRoadmap } from '../models/Roadmap';

const ROADMAP_TEMPLATES: Record<string, Array<{ title: string; description: string; relatedSkills: string[] }>> = {
  'Software Engineer': [
    {
      title: 'Learn Programming Fundamentals',
      description: 'Master clean coding principles, Git version control, and core language features in Python, TypeScript, or Java.',
      relatedSkills: ['python', 'typescript', 'java', 'git', 'coding', 'programming']
    },
    {
      title: 'Data Structures & Algorithms (DSA)',
      description: 'Deep dive into arrays, strings, stacks, queues, trees, graphs, sorting, and big-O time complexity analysis.',
      relatedSkills: ['dsa', 'algorithms', 'problem solving', 'data structures']
    },
    {
      title: 'Frontend & Backend Frameworks',
      description: 'Master web architecture, RESTful APIs, databases (SQL/NoSQL), and modern web frameworks like React, Next.js, and Express.',
      relatedSkills: ['react', 'next.js', 'node.js', 'sql', 'mongodb', 'databases', 'apis']
    },
    {
      title: 'Build Advanced Portfolio Projects',
      description: 'Create 2-3 production-grade applications that solve real-world problems and host them live with clean documentation.',
      relatedSkills: ['portfolio', 'projects', 'github']
    },
    {
      title: 'System Design & DevOps Basics',
      description: 'Understand caching, load balancing, message queues, system scaling, and deployment pipelines (Docker, AWS/Vercel).',
      relatedSkills: ['devops', 'system design', 'aws', 'docker', 'deployment']
    },
    {
      title: 'Interview Prep & Internships',
      description: 'Practice mock coding interviews, optimize your LinkedIn and resume, and apply to technical internship programs.',
      relatedSkills: ['interview prep', 'resume', 'linkedin', 'communication']
    }
  ],
  'Data Scientist': [
    {
      title: 'Learn Python & Numerical Libraries',
      description: 'Master Python core programming and analytical libraries like NumPy, Pandas, Matplotlib, and Seaborn.',
      relatedSkills: ['python', 'pandas', 'numpy', 'data analysis', 'coding']
    },
    {
      title: 'Learn SQL & Data Storage',
      description: 'Learn relational algebra, query writing, database schemas, joins, indexing, and data warehousing.',
      relatedSkills: ['sql', 'databases', 'postgres', 'mysql']
    },
    {
      title: 'Mathematics, Probability & Statistics',
      description: 'Focus on descriptive statistics, hypothesis testing, linear algebra, calculus, and probability distributions.',
      relatedSkills: ['statistics', 'probability', 'math', 'linear algebra', 'analytical']
    },
    {
      title: 'Machine Learning Algorithms',
      description: 'Master supervised (regression, classification) and unsupervised (clustering) learning algorithms using Scikit-Learn.',
      relatedSkills: ['machine learning', 'scikit-learn', 'algorithms', 'ml']
    },
    {
      title: 'Build ML Projects & Kaggle',
      description: 'Perform exploratory data analysis on public datasets, clean raw data, train predictive models, and share notebook reports.',
      relatedSkills: ['projects', 'kaggle', 'data science', 'github']
    },
    {
      title: 'Data Storytelling & Applying',
      description: 'Create clear dashboards with Tableau or PowerBI, build a professional analytics portfolio, and apply for roles.',
      relatedSkills: ['tableau', 'powerbi', 'data visualization', 'communication']
    }
  ],
  'Product Manager': [
    {
      title: 'Understand Product Development Lifecycle',
      description: 'Study how ideas transition from user research, design, coding, testing, to launch, and iterative updates.',
      relatedSkills: ['product lifecycle', 'agile', 'scrum', 'leadership']
    },
    {
      title: 'UX Design & PRDs',
      description: 'Learn wireframing, user persona mapping, and how to write clear Product Requirement Documents (PRDs).',
      relatedSkills: ['ux design', 'wireframing', 'design', 'prds', 'creativity']
    },
    {
      title: 'Product Analytics & Metrics',
      description: 'Learn how to define key metrics (North Star, retention, conversions) and analyze user events with Amplitude/Mixpanel.',
      relatedSkills: ['analytics', 'metrics', 'sql', 'analytical', 'excel']
    },
    {
      title: 'Stakeholder Management & Leadership',
      description: 'Practice cross-functional alignment, negotiating priorities, and communication with engineers, designers, and business leaders.',
      relatedSkills: ['leadership', 'communication', 'teamwork', 'negotiation']
    },
    {
      title: 'Build Product Case Studies',
      description: 'Conduct teardowns of popular products, propose improvements, design mocks, and write up detailed product strategy slides.',
      relatedSkills: ['case studies', 'strategy', 'product teardowns']
    },
    {
      title: 'APM Applications & Interview Practice',
      description: 'Master product estimation, product sense, strategy, and analytical interview questions. Apply for APM programs.',
      relatedSkills: ['interview prep', 'resume', 'networking']
    }
  ],
  'Business Analyst': [
    {
      title: 'Master Spreadsheet Modeling',
      description: 'Deep dive into Excel, pivot tables, lookup functions (VLOOKUP, XLOOKUP), and financial/operational modeling.',
      relatedSkills: ['excel', 'spreadsheets', 'analytical']
    },
    {
      title: 'Learn SQL & Data Retrieval',
      description: 'Understand databases and master writing SQL queries to extract, clean, and summarize business datasets.',
      relatedSkills: ['sql', 'databases', 'analytical']
    },
    {
      title: 'Data Visualization & BI Tools',
      description: 'Learn how to translate complex business data into simple, actionable dashboards using Tableau or PowerBI.',
      relatedSkills: ['tableau', 'powerbi', 'dashboards', 'data visualization']
    },
    {
      title: 'Requirement Gathering & Process Mapping',
      description: 'Learn to write business requirements (BRDs), document user stories, and map process workflows using BPMN diagrams.',
      relatedSkills: ['requirements', 'process mapping', 'documentation', 'communication']
    },
    {
      title: 'Business Strategy & Case Studies',
      description: 'Study return on investment (ROI), supply chain, operations, and conduct cost-benefit case studies for business solutions.',
      relatedSkills: ['case studies', 'strategy', 'finance']
    },
    {
      title: 'Certifications & Job Applications',
      description: 'Earn relevant certifications (e.g., ECBA or CBAP) and build a portfolio of dashboard case studies to apply.',
      relatedSkills: ['resume', 'certifications', 'interview prep']
    }
  ]
};

export async function getRoadmaps(userId: string): Promise<IRoadmap[]> {
  await dbConnect();
  if (!userId) {
    throw new Error('User ID is required');
  }
  return Roadmap.find({ userId }).sort({ createdAt: -1 });
}

export async function createRoadmap(
  userId: string,
  currentDegree: string,
  currentSkills: string[],
  targetCareer: string
): Promise<IRoadmap> {
  await dbConnect();
  if (!userId || !targetCareer || !currentDegree) {
    throw new Error('User ID, current degree, and target career are required');
  }

  const templateSteps = ROADMAP_TEMPLATES[targetCareer] || ROADMAP_TEMPLATES['Software Engineer'];

  const steps = templateSteps.map((step, index) => {
    const matchingSkills = currentSkills.filter((userSkill: string) =>
      step.relatedSkills.some(relSkill => relSkill.toLowerCase() === userSkill.trim().toLowerCase())
    );

    let personalizedDesc = step.description;
    const isCompleted = matchingSkills.length > 0;
    if (isCompleted) {
      personalizedDesc = `[Completed/Familiarized Skill: ${matchingSkills.join(', ')}] ${step.description}`;
    }

    return {
      stepNumber: index + 1,
      title: step.title,
      description: personalizedDesc,
      completed: isCompleted
    };
  });

  return Roadmap.create({
    userId,
    targetCareer,
    currentDegree,
    currentSkills,
    steps
  });
}

export async function updateRoadmapStep(
  roadmapId: string,
  stepNumber: number,
  completed: boolean
): Promise<IRoadmap | null> {
  await dbConnect();
  if (!roadmapId || stepNumber === undefined) {
    throw new Error('Roadmap ID and step number are required');
  }

  return Roadmap.findOneAndUpdate(
    { _id: roadmapId, 'steps.stepNumber': stepNumber },
    { $set: { 'steps.$.completed': completed } },
    { new: true }
  );
}
