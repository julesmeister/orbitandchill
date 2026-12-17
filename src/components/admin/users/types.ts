/* eslint-disable @typescript-eslint/no-unused-vars */
export interface AdminUserData {
  id: string;
  username: string;
  email?: string;
  profilePictureUrl?: string;
  preferredAvatar?: string;
  authProvider: string;
  createdAt: string;
  updatedAt: string;
  hasNatalChart: boolean;
  chartCount: number;
  discussionCount: number;
  isActive: boolean;
  lastActivity: string;
  role?: string;
  isSuspended?: boolean;
}

export interface ActivityLevel {
  level: string;
  color: string;
}
