export type MembershipStatus = 'ACTIVE' | 'EXPIRED' | 'PENDING';

export interface Member {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  membershipStatus: MembershipStatus;
  phone?: string;
  address?: string;
  notes?: string;
  joinedAt?: string;
}

export interface SaveMemberRequest {
  firstName: string;
  lastName: string;
  email: string;
  membershipStatus: MembershipStatus;
  phone?: string;
  address?: string;
  notes?: string;
}
