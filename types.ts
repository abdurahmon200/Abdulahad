
export type AccessType = 'Free' | 'Paid' | 'VIP';
export type ManhwaStatus = 'Ongoing' | 'Completed';

export interface Chapter {
  id: string;
  number: number;
  title: string;
  pages: string[]; // URLs
  uploadDate: string;
}

export interface Manhwa {
  id: string;
  title: string;
  description: string;
  genre: string[];
  coverImage: string;
  rating: number;
  status: ManhwaStatus;
  access: AccessType;
  chapters: Chapter[];
  viewCount: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string; // Tizimga qayta kirish uchun saqlanadi
  avatar: string;
  isVIP: boolean;
  vipExpiry?: string;
  role: 'user' | 'admin';
  history: ReadingProgress[];
}

export interface ReadingProgress {
  manhwaId: string;
  chapterId: string;
  percentage: number;
  lastRead: string;
}

export type Language = 'uz' | 'en';
