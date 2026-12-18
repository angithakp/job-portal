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