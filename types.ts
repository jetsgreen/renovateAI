export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  balanceCents?: number;
}

export interface Project {
  id?: string;
  userId: string;
  name?: string;
  description?: string;
  notes?: string;
  originalImageUrl: string;
  generatedImageUrl?: string;
  prompt: string;
  createdAt: any; // Firestore Timestamp
  materialUrls?: string[];
}

export interface GenerationRequest {
  baseImage: File;
  materials: File[];
  prompt: string;
}

export enum AppRoute {
  LANDING = '/',
  SIGN_IN = '/signin',
  SIGN_UP = '/signup',
  WORKSPACE = '/workspace',
  SAVED_PROJECTS = '/saved-projects',
  PROJECT_DETAIL = '/saved-projects/:projectId',
  BILLING = '/billing',
}