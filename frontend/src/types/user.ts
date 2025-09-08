export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  dailyCalorieGoal?: number;
  dailyProteinGoal?: number;
  dailyCarbGoal?: number;
  dailyFatGoal?: number;
  preferredUnits: 'metric' | 'imperial';
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    accessToken: string;
  };
  message: string;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  preferredUnits?: 'metric' | 'imperial';
  timezone?: string;
}

export interface UpdateGoalsRequest {
  dailyCalorieGoal?: number;
  dailyProteinGoal?: number;
  dailyCarbGoal?: number;
  dailyFatGoal?: number;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
