/**
 * Client-side service API client to communicate with GradScope Next.js API Routes.
 */

async function fetchJson(url: string, options?: RequestInit) {
  try {
    const res = await fetch(url, options);
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || `HTTP error! status: ${res.status}`);
    }
    return data;
  } catch (error: any) {
    console.error(`fetchJson error on ${url}:`, error);
    throw new Error(error.message || 'Network error');
  }
}

export async function getAssessmentsClient(userId: string) {
  if (!userId) throw new Error('User ID is required');
  const data = await fetchJson(`/api/assessment?userId=${userId}`);
  return data.assessments || [];
}

export async function createAssessmentClient(userId: string, answers: {
  coding: number;
  problemSolving: number;
  leadership: number;
  analytical: number;
  creativity: number;
}) {
  const data = await fetchJson('/api/assessment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, answers })
  });
  return data.assessment;
}

export async function getRoadmapsClient(userId: string) {
  if (!userId) throw new Error('User ID is required');
  const data = await fetchJson(`/api/roadmaps?userId=${userId}`);
  return data.roadmaps || [];
}

export async function createRoadmapClient(params: {
  userId: string;
  currentDegree: string;
  currentSkills: string[];
  targetCareer: string;
}) {
  const data = await fetchJson('/api/roadmaps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return data.roadmap;
}

export async function getMentorsClient(params?: { country?: string; university?: string }) {
  const urlParams = new URLSearchParams();
  if (params?.country) urlParams.append('country', params.country);
  if (params?.university) urlParams.append('university', params.university);
  
  const query = urlParams.toString() ? `?${urlParams.toString()}` : '';
  const data = await fetchJson(`/api/mentors${query}`);
  return data.mentors || [];
}

export async function getMentorFiltersClient() {
  const data = await fetchJson('/api/mentors?action=filters');
  return data.filters || { countries: [], universities: [] };
}

export async function getUniversitiesClient(params?: {
  search?: string;
  country?: string;
  program?: string;
  degreeType?: string;
}) {
  const urlParams = new URLSearchParams();
  if (params?.search) urlParams.append('search', params.search);
  if (params?.country) urlParams.append('country', params.country);
  if (params?.program) urlParams.append('program', params.program);
  if (params?.degreeType) urlParams.append('degreeType', params.degreeType);

  const query = urlParams.toString() ? `?${urlParams.toString()}` : '';
  const data = await fetchJson(`/api/universities${query}`);
  return data.universities || [];
}

export async function getUniversityFiltersClient() {
  const data = await fetchJson('/api/universities?action=filters');
  return data.filters || { countries: [], programs: [], degreeTypes: [] };
}

export async function createMentorshipRequestClient(params: {
  mentorId: string;
  studentName: string;
  studentEmail: string;
  message: string;
}) {
  const data = await fetchJson('/api/mentors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return data.request;
}

export async function getMentorshipRequestsClient(email: string) {
  if (!email) throw new Error('Student email is required');
  const data = await fetchJson(`/api/requests?email=${encodeURIComponent(email)}`);
  return data.requests || [];
}

export async function authenticateUserClient(name: string, email: string, password?: string, mode?: 'login' | 'signup') {
  const data = await fetchJson('/api/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, ...(password ? { password } : {}), ...(mode ? { mode } : {}) })
  });
  return data.user;
}

export async function updateRoadmapStepClient(roadmapId: string, stepNumber: number, completed: boolean) {
  const data = await fetchJson('/api/roadmaps', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roadmapId, stepNumber, completed })
  });
  return data.roadmap;
}

// ==========================================
// Saved Universities
// ==========================================

export async function getSavedUniversitiesClient(userId: string) {
  if (!userId) throw new Error('User ID is required');
  const data = await fetchJson(`/api/saved-universities?userId=${userId}`);
  return data.saved || [];
}

export async function saveUniversityClient(userId: string, universityId: string) {
  const data = await fetchJson('/api/saved-universities', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, universityId })
  });
  return data.saved;
}

export async function removeSavedUniversityClient(userId: string, universityId: string) {
  await fetchJson(`/api/saved-universities?userId=${userId}&universityId=${universityId}`, {
    method: 'DELETE'
  });
}

// ==========================================
// Mentor Applications
// ==========================================

export async function submitMentorApplicationClient(params: {
  name: string;
  university: string;
  program: string;
  country: string;
  linkedin: string;
  reason: string;
}) {
  const data = await fetchJson('/api/mentor-applications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return data.application;
}

export async function getMentorApplicationsClient(status?: string) {
  const query = status ? `?status=${status}` : '';
  const data = await fetchJson(`/api/mentor-applications${query}`);
  return data.applications || [];
}

export async function updateMentorApplicationStatusClient(applicationId: string, status: 'approved' | 'rejected') {
  const data = await fetchJson('/api/mentor-applications', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ applicationId, status })
  });
  return data.application;
}

// ==========================================
// Admin Mentor CRUD
// ==========================================

export async function getMentorsAdminClient() {
  const data = await fetchJson('/api/mentors?admin=true');
  return data.mentors || [];
}

export async function createMentorAdminClient(mentorData: Record<string, any>) {
  const data = await fetchJson('/api/mentors', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mentorData)
  });
  return data.mentor;
}

export async function updateMentorAdminClient(mentorId: string, updates: Record<string, any>) {
  const data = await fetchJson('/api/mentors', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mentorId, ...updates })
  });
  return data.mentor;
}

export async function deleteMentorAdminClient(mentorId: string) {
  await fetchJson(`/api/mentors?mentorId=${mentorId}`, { method: 'DELETE' });
}

