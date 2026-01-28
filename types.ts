
export type PostStatus = 'IDEA' | 'STARTED' | 'PENDING' | 'APPROVED' | 'PUBLISHED' | 'REVISIT';
export type PostType = 'REEL' | 'PHOTO';
export type Platform = 'facebook' | 'instagram' | 'linkedin' | 'all';

export type ProjectType = 'SOCIAL' | 'WEB_EDIT' | 'WEB_BUILD' | 'GRAPHIC_DESIGN';
export type ProjectStatus = 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'PLANNING';

export interface Project {
  id: string;
  title: string;
  type: ProjectType;
  status: ProjectStatus;
  progress: number;
  description: string;
  deadline?: string;
}

export interface Contract {
  id: string;
  title: string;
  date: string;
  content: string;
  extractedSow: string[];
}

export interface Comment {
  id: string;
  userName: string;
  text: string;
  timestamp: string;
}

export interface Post {
  id: string;
  title: string;
  caption: string;
  hashtags: string[];
  location?: string;
  collaborationTags?: string[];
  imageUrls: string[]; 
  coverImageUrl?: string;
  videoUrl?: string;
  publishedUrl?: string;
  status: PostStatus;
  postType: PostType;
  scheduledDate: string;
  clientId: string;
  platforms: Platform[];
  createdAt: string;
  photosAssetId?: string;
  isSyncedToSheet?: boolean;
  comments: Comment[];
  analytics?: {
    likes: number;
    shares: number;
    comments: number;
    reach: number;
  };
}

export interface BrainstormItem {
  id: string;
  title: string;
  description: string;
  type: 'CAMPAIGN' | 'COLLAB' | 'GENERAL';
  createdAt: string;
  createdBy: string;
}

export interface Client {
  id: string;
  name: string;
  brandColor: string;
  logo: string;
  fbActive: boolean;
  igActive: boolean;
  liActive: boolean;
  contracts: Contract[];
  projects: Project[];
  photosAlbumLink?: string;
  googleSheetId?: string;
  metaAccessToken?: string;
  facebookPageId?: string;
  instagramBusinessId?: string;
  apiVerified?: boolean;
  fbConnected?: boolean;
  igConnected?: boolean;
}

export type UserRole = 'ADMIN' | 'CLIENT';
