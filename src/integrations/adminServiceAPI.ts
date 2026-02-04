import { toast } from "sonner";
import { Issue } from "./firebase/types";

const API_URL = 'http://localhost:5000/api';

// Helper to get auth token
const getAuthHeaders = (): HeadersInit => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// ==================== ISSUE/REPORT MANAGEMENT ====================

export async function getAllIssues(): Promise<Issue[]> {
    try {
        const response = await fetch(`${API_URL}/issues`, {
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to fetch issues');
        }

        const data = await response.json();

        // Transform SQLite data to match Firebase Issue type
        return data.map((issue: any) => ({
            id: issue.id.toString(),
            title: issue.title,
            description: issue.description,
            status: issue.status || 'pending',
            category: issue.category,
            locationText: issue.address || issue.location,
            location: issue.location,
            latitude: issue.latitude,
            longitude: issue.longitude,
            imageUrl: issue.imageUrl,
            reporterId: issue.reporterId?.toString() || 'anonymous',
            reporterName: issue.reporterName,
            createdAt: issue.createdAt ? { toDate: () => new Date(issue.createdAt) } : { toDate: () => new Date() },
            updatedAt: issue.updated_at ? { toDate: () => new Date(issue.updated_at) } : undefined,
            upvoteCount: issue.upvoteCount || 0,
            verified: issue.verified || false,
            verificationStatus: issue.verificationStatus || 'pending',
        })) as Issue[];
    } catch (error) {
        console.error("Error fetching issues:", error);
        toast.error("Failed to load issues");
        throw error;
    }
}

export async function updateIssueStatus(
    issueId: string,
    status: "pending" | "in_progress" | "resolved" | "closed"
): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/issues/${issueId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
            body: JSON.stringify({ status }),
        });

        if (!response.ok) {
            throw new Error('Failed to update status');
        }

        toast.success("Issue status updated");
    } catch (error) {
        console.error("Error updating issue status:", error);
        toast.error("Failed to update issue status");
        throw error;
    }
}

export async function approveIssue(issueId: string): Promise<void> {
    try {
        console.log(`Attempting to approve issue: ${issueId}`);
        const response = await fetch(`${API_URL}/issues/${issueId}/approve`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Approve failed with status ${response.status}: ${errorText}`);
            throw new Error(`Failed to approve issue: ${response.status} ${errorText}`);
        }

        toast.success("Issue approved");
    } catch (error) {
        console.error("Error approving issue:", error);
        toast.error("Failed to approve issue");
        throw error;
    }
}

export async function rejectIssue(issueId: string, reason?: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/issues/${issueId}/reject`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
            body: JSON.stringify({ reason }),
        });

        if (!response.ok) {
            throw new Error('Failed to reject issue');
        }

        toast.success("Issue rejected");
    } catch (error) {
        console.error("Error rejecting issue:", error);
        toast.error("Failed to reject issue");
        throw error;
    }
}

export async function resolveIssue(issueId: string, resolutionDetails?: string): Promise<void> {
    try {
        console.log(`Attempting to resolve issue: ${issueId}`);
        const response = await fetch(`${API_URL}/issues/${issueId}/resolve`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
            body: JSON.stringify({ resolutionDetails }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Resolve failed with status ${response.status}: ${errorText}`);
            throw new Error(`Failed to resolve issue: ${response.status} ${errorText}`);
        }

        toast.success("Issue resolved");
    } catch (error) {
        console.error("Error resolving issue:", error);
        toast.error("Failed to resolve issue");
        throw error;
    }
}

export async function deleteIssue(issueId: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/issues/${issueId}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to delete issue');
        }

        toast.success("Issue deleted");
    } catch (error) {
        console.error("Error deleting issue:", error);
        toast.error("Failed to delete issue");
        throw error;
    }
}


export async function assignIssueToDepartment(
    issueId: string,
    departmentId: string | null
): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/issues/${issueId}/department`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
            },
            body: JSON.stringify({ departmentId }),
        });

        if (!response.ok) {
            throw new Error('Failed to assign department');
        }

        toast.success(departmentId ? "Issue assigned to department" : "Issue assignment removed");
    } catch (error) {
        console.error("Error assigning issue:", error);
        toast.error("Failed to assign issue");
        throw error;
    }
}

// ==================== USER MANAGEMENT ====================

export interface UserWithRole {
    id: string;
    email: string;
    fullName: string;
    role: string;
    isActive: boolean;
    firebaseUid?: string;
    createdAt?: any;
}

export async function getAllUsers(): Promise<UserWithRole[]> {
    try {
        const response = await fetch(`${API_URL}/users`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch users');
        const data = await response.json();
        return data.map((user: any) => ({
            ...user,
            createdAt: user.created_at ? { toDate: () => new Date(user.created_at) } : { toDate: () => new Date() },
            role: user.role || 'citizen',
            isActive: Boolean(user.isActive)
        }));
    } catch (error) {
        console.error("Error fetching users:", error);
        toast.error("Failed to load users");
        throw error;
    }
}

export async function updateUserRole(userId: string, newRole: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/users/${userId}/role`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify({ role: newRole }),
        });
        if (!response.ok) throw new Error('Failed to update role');
        toast.success("User role updated");
    } catch (error) {
        console.error("Error updating role:", error);
        toast.error("Failed to update user role");
        throw error;
    }
}

export async function deactivateUser(userId: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/users/${userId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify({ isActive: false }),
        });
        if (!response.ok) throw new Error('Failed to deactivate user');
        toast.success("User deactivated");
    } catch (error) {
        console.error("Error deactivating user:", error);
        toast.error("Failed to deactivate user");
        throw error;
    }
}

export async function activateUser(userId: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/users/${userId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify({ isActive: true }),
        });
        if (!response.ok) throw new Error('Failed to activate user');
        toast.success("User activated");
    } catch (error) {
        console.error("Error activating user:", error);
        toast.error("Failed to activate user");
        throw error;
    }
}

// ==================== DEPARTMENT MANAGEMENT ====================

export interface Department {
    id: string;
    name: string;
    description: string | null;
    createdAt?: any;
}

export async function getAllDepartments(): Promise<Department[]> {
    try {
        const response = await fetch(`${API_URL}/departments`);
        if (!response.ok) throw new Error('Failed to fetch departments');
        const data = await response.json();
        return data.map((dept: any) => ({
            ...dept,
            createdAt: dept.created_at ? { toDate: () => new Date(dept.created_at) } : { toDate: () => new Date() }
        }));
    } catch (error) {
        console.error("Error fetching departments:", error);
        // toast.error("Failed to load departments");
        return []; // Return empty array to verify UI without departments yet
    }
}

export async function createDepartment(name: string, description?: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/departments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify({ name, description }),
        });
        if (!response.ok) throw new Error('Failed to create department');
        toast.success("Department created");
    } catch (error) {
        console.error("Error creating department:", error);
        toast.error("Failed to create department");
        throw error;
    }
}

export async function updateDepartment(departmentId: string, name: string, description?: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/departments/${departmentId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
            body: JSON.stringify({ name, description }),
        });
        if (!response.ok) throw new Error('Failed to update department');
        toast.success("Department updated");
    } catch (error) {
        console.error("Error updating department:", error);
        toast.error("Failed to update department");
        throw error;
    }
}

export async function deleteDepartment(departmentId: string): Promise<void> {
    try {
        const response = await fetch(`${API_URL}/departments/${departmentId}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to delete department');
        toast.success("Department deleted");
    } catch (error) {
        console.error("Error deleting department:", error);
        toast.error("Failed to delete department");
        throw error;
    }
}

// ==================== STATISTICS ====================

export interface DashboardStats {
    totalUsers: number;
    totalIssues: number;
    pendingIssues: number;
    inProgressIssues: number;
    resolvedIssues: number;
    closedIssues: number;
    recentActivity: any[];
}

export interface DailyStats {
    date: string;
    issues: number;
    users: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
    try {
        const response = await fetch(`${API_URL}/stats/dashboard`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch stats');
        const data = await response.json();

        // Transform recent activity timestamps
        if (data.recentActivity) {
            data.recentActivity = data.recentActivity.map((act: any) => ({
                ...act,
                createdAt: act.created_at ? { toDate: () => new Date(act.created_at) } : { toDate: () => new Date() }
            }));
        }

        return data;
    } catch (error) {
        console.error("Error fetching stats:", error);
        return {
            totalUsers: 0, totalIssues: 0, pendingIssues: 0,
            inProgressIssues: 0, resolvedIssues: 0, closedIssues: 0,
            recentActivity: []
        };
    }
}

export async function getDailyStats(days: number = 30): Promise<DailyStats[]> {
    try {
        const response = await fetch(`${API_URL}/stats/daily`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch daily stats');
        return await response.json();
    } catch (error) {
        console.error("Error fetching daily stats:", error);
        return [];
    }
}

// ==================== ACTIVITY ====================

export async function getActivityLogs(limitCount: number = 50): Promise<any[]> {
    try {
        const response = await fetch(`${API_URL}/activity`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch activity');
        const data = await response.json();

        return data.map((act: any) => ({
            ...act,
            timestamp: act.timestamp ? { toDate: () => new Date(act.timestamp) } : { toDate: () => new Date() }
        }));
    } catch (error) {
        console.error("Error fetching activity:", error);
        return [];
    }
}

// ==================== EXPORTS ====================

export async function exportIssuesToCSV(): Promise<string> {
    try {
        const issues = await getAllIssues();
        const headers = ["ID", "Title", "Description", "Status", "Category", "Location", "Created At"];
        const rows = issues.map((issue) => [
            issue.id,
            issue.title,
            issue.description,
            issue.status,
            issue.category || "",
            issue.locationText || "",
            issue.createdAt?.toDate().toISOString() || "",
        ]);

        const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");
        return csvContent;
    } catch (error) {
        console.error("Error exporting issues:", error);
        throw error;
    }
}

export async function exportUsersToCSV(): Promise<string> {
    try {
        const users = await getAllUsers();
        const headers = ["ID", "Full Name", "Email", "Role", "Active", "Created At"];
        const rows = users.map((user) => [
            user.id,
            user.fullName || "",
            user.email,
            user.role,
            user.isActive ? "Yes" : "No",
            user.createdAt || "",
        ]);

        const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");
        return csvContent;
    } catch (error) {
        console.error("Error exporting users:", error);
        throw error;
    }
}

