// ** Fake user data and data type

// ** Please remove below user data and data type in production and verify user with Real Database
export type UserTable = {
  id: string // uniqueidentifier
  Username: string
  PasswordHash: string
  Role: string
  RefreshToken?: string | null
  RefreshTokenExpiryTime?: Date | null
}


export type AuthUser = {
  id: string;
  username: string;
  role: string[];

  email?: string;
  firstName?: string;
  lastName?: string;

  createAt?: string;
  updateAt?: string;

  profileImageUrl?: string;
}

export interface AuthContextType {
  user: AuthUser | null
  isAuthenticated: boolean
  loading: boolean
  logout: () => Promise<void>

  refreshUser: () => Promise<void>; // 👈 ✍️ เพิ่มฟังก์ชันนี้
}
