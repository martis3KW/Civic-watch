import { Timestamp } from 'firebase/firestore';

export type AppRole = 'citizen' | 'admin' | 'authority';

export interface Profile {
  id: string; // Same as auth user ID
  fullName: string | null;
  email: string;
  role: AppRole;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Department {
  id: string;
  name: string;
  description: string | null;
  createdAt: Timestamp;
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  category: string | null;
  categoryConfidence: number | null;
  imagePath: string | null;
  latitude: number | null;
  longitude: number | null;
  locationText: string | null;
  status: 'pending' | 'in_progress' | 'resolved' | 'closed';
  assignedDepartmentId: string | null;
  reporterId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  upvoteCount?: number;
  userHasUpvoted?: boolean;
}

export interface Comment {
  id: string;
  issueId: string;
  authorId: string;
  content: string;
  createdAt: Timestamp;
  authorName?: string;
}

export interface Upvote {
  id: string;
  issueId: string;
  userId: string;
  createdAt: Timestamp;
}

export interface UserRole {
  id: string;
  userId: string;
  role: AppRole;
  createdAt: Timestamp;
}

export interface IssueEvent {
  id: string;
  issueId: string;
  actorId: string | null;
  eventType: string;
  payload: Record<string, unknown> | null;
  createdAt: Timestamp;
}
