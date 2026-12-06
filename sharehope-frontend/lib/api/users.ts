import { apiClient } from "@/lib/api/client";
import type { AdminRole } from "@/types/user";

export interface InviteUserInput {
  firstName: string;
  lastName: string;
  email: string;
  role: AdminRole;
}

export interface InviteUserResult {
  message: string;
  userId: string;
  email: string;
  status: string;
  role: string;
  emailSent: boolean;
}

export type AdminUserStatus = "INVITED" | "ACTIVE" | "DISABLED";

export interface AdminUserRecord {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: AdminRole;
  status: AdminUserStatus;
  invitedAt: string | null;
  activatedAt: string | null;
  createdAt: string;
  updatedAt: string;
  currentUser: boolean;
  protectedOwner: boolean;
}

export const usersApi = {
  list: () => apiClient.get<AdminUserRecord[]>("/admin/users"),
  invite: (data: InviteUserInput) =>
    apiClient.post<InviteUserResult>("/admin/users/invite", data),
  resendInvitation: (userId: string) =>
    apiClient.post<{ message: string }>(`/admin/users/${userId}/resend-invitation`),
  updateAccess: (userId: string, role: AdminRole, status: AdminUserStatus) =>
    apiClient.patch<AdminUserRecord>(`/admin/users/${userId}/access`, { role, status }),
};
