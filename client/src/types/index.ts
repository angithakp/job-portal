export type Role = "candidate" | "recruiter" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Company {
  _id: string;
  name: string;
  description?: string;
  website?: string;
  logoUrl?: string;
  location: string;
}

export type JobType = "full-time" | "part-time" | "internship" | "remote";
export type ExperienceLevel = "fresher" | "junior" | "mid" | "senior";

export interface Job {
  _id: string;
  company: Company;
  title: string;
  description: string;
  skills: string[];
  location: string;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  salaryMin?: number;
  salaryMax?: number;
  deadline?: string;
  status: "open" | "closed";
  createdAt: string;
}

export interface JobsResponse {
  jobs: Job[];
  page: number;
  pages: number;
  total: number;
}

export interface Education {
  degree: string;
  institute: string;
  year?: number;
}

export interface Experience {
  title: string;
  company: string;
  years?: number;
}

export interface CandidateProfile {
  phone?: string;
  location?: string;
  headline?: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  resumeUrl?: string;
}

export type ApplicationStatus = "applied" | "shortlisted" | "rejected" | "hired";

export interface Application {
  _id: string;
  // job is null if the recruiter deleted it after the candidate applied
  job: {
    _id: string;
    title: string;
    location: string;
    jobType: JobType;
    status: "open" | "closed";
    company?: { name: string; logoUrl?: string };
  } | null;
  coverLetter?: string;
  resumeUrl?: string;
  status: ApplicationStatus;
  createdAt: string;
}


// The recruiter's job list returns company as an id, not a full object
export type MyJob = Omit<Job, "company"> & { company: string };

export interface Applicant {
  _id: string;
  // null if the candidate's account was removed
  candidate: { _id: string; name: string; email: string } | null;
  coverLetter?: string;
  resumeUrl?: string;
  status: ApplicationStatus;
  createdAt: string;
}

export interface ApplicantsResponse {
  job: { id: string; title: string };
  total: number;
  applicants: Applicant[];
}

export interface RecruiterStats {
  totals: { jobs: number; openJobs: number; closedJobs: number; applicants: number };
  byStatus: Record<ApplicationStatus, number>;
  perJob: { jobId: string; title: string; status: "open" | "closed"; applicants: number }[];
  daily: { date: string; count: number }[];
}