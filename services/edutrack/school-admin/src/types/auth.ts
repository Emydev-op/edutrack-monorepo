export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  /** Job title at the school, e.g. "Principal". */
  position: string;
  roleName: string;
  avatarUrl: string | null;
  /** Sections they manage; null = every section. */
  sections: string[] | null;
}

/** The school (tenant) the signed-in user works in. */
export interface SchoolSummary {
  /** Staff are signed out after this many minutes without using the page (unless remembered). */
  idleTimeoutMinutes?: number;
  id: string;
  /** `greenfield`, as in greenfield.edutrack.ng. */
  slug?: string;
  name: string;
  initials: string;
  plan: string;
  /** The brand colour set in the platform back office; the portal is themed with it after sign-in. */
  brandColor: string;
  /** Uploaded in School Profile; the sidebar shows initials until there is one. */
  logoUrl: string | null;
  /** The plan's modules (core ones included); pages for the others show as locked. */
  modules?: string[];
  /** Restricted: the subscription lapsed (restricted, expired or cancelled), so School Admin is view-only. */
  subscriptionStatus: 'Active' | 'Restricted';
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
  | 'PASSWORD_EXPIRED';

export interface Invitation {
  token: string;
  email: string;
  firstName: string;
  lastName: string;
  position: string;
  schoolName: string;
  invitedBy: string;
  expiresIn: string;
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
