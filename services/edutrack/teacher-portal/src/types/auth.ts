export interface AuthUser {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  /** "Mr. Samuel Ade" */
  displayName: string;
  email: string;
  /** Job title, e.g. "Mathematics Teacher". */
  position: string;
}

export interface SchoolSummary {
  /** Staff are signed out after this many minutes without using the page (unless remembered). */
  idleTimeoutMinutes?: number;
  id: string;
  name: string;
  initials: string;
  /** Set by the real API; the mock leaves them out. */
  slug?: string;
  brandColor?: string;
  logoUrl?: string | null;
  /** The school's plan modules; screens for the others are hidden. */
  modules?: string[];
}

export interface LoginPayload {
  email: string;
  password: string;
  remember: boolean;
}

export interface LoginResponse {
  accessToken: string;
  /** "Keep me signed in": the session isn't ended when idle. */
  rememberMe?: boolean;
  user: AuthUser;
  school: SchoolSummary;
}

/** Why a sign-in was refused when the credentials themselves were correct. */
export type AccountBlock =
  | 'ACCOUNT_SUSPENDED'
  | 'ACCOUNT_DEACTIVATED'
  | 'ACCOUNT_PENDING'
  | 'ACCOUNT_LOCKED'
  | 'PASSWORD_EXPIRED'
  | 'SUBSCRIPTION_LAPSED'
  | 'SCHOOL_SUSPENDED';

export interface Invitation {
  token: string;
  email: string;
  firstName: string;
  lastName: string;
  title: string;
  position: string;
  department: string | null;
  schoolName: string;
  invitedBy: string;
  expiresOn: string;
  status: 'pending' | 'accepted' | 'expired';
  /** Already has an EduTrack password (another school): accepting adds this school to it. */
  hasAccount?: boolean;
}

export interface AcceptInvitationPayload {
  firstName: string;
  lastName: string;
  phone: string;
  password: string;
}

/** A signed-in browser or device. */
export interface DeviceSession {
  id: string;
  device: string;
  location: string;
  /** Local "YYYY-MM-DDTHH:mm" */
  signedInAt: string;
  lastActive: string;
  current: boolean;
}
