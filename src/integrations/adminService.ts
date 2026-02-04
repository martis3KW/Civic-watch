import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  updateDoc,
  deleteDoc,
  setDoc,
  serverTimestamp,
  Timestamp,
  onSnapshot,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase/config";
import { Issue, Profile, UserRole, AppRole } from "./firebase/types";
import { toast } from "sonner";

// ==================== USER MANAGEMENT ====================

export interface UserWithRole extends Profile {
  role: AppRole;
  isActive: boolean;
  lastLogin?: Timestamp;
}

export async function getAllUsers(): Promise<UserWithRole[]> {
  try {
    const profilesSnapshot = await getDocs(collection(db, "profiles"));
    const rolesSnapshot = await getDocs(collection(db, "userRoles"));

    const rolesMap = new Map<string, AppRole>();
    rolesSnapshot.docs.forEach((doc) => {
      const data = doc.data();
      rolesMap.set(data.userId, data.role || "citizen");
    });

    const users: UserWithRole[] = profilesSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...(data as Profile),
        role: rolesMap.get(doc.id) || "citizen",
        isActive: true, // You can add an isActive field to profiles if needed
      };
    });

    return users;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
}

export async function updateUserRole(userId: string, newRole: AppRole): Promise<void> {
  try {
    const batch = writeBatch(db);

    // Update profile role
    const profileRef = doc(db, "profiles", userId);
    batch.update(profileRef, {
      role: newRole,
      updatedAt: serverTimestamp(),
    });

    // Update userRoles
    const roleRef = doc(db, "userRoles", userId);
    batch.set(
      roleRef,
      {
        userId,
        role: newRole,
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );

    await batch.commit();
    toast.success("User role updated successfully");
  } catch (error) {
    console.error("Error updating user role:", error);
    toast.error("Failed to update user role");
    throw error;
  }
}

export async function deactivateUser(userId: string): Promise<void> {
  try {
    const profileRef = doc(db, "profiles", userId);
    await updateDoc(profileRef, {
      isActive: false,
      updatedAt: serverTimestamp(),
    });
    toast.success("User deactivated successfully");
  } catch (error) {
    console.error("Error deactivating user:", error);
    toast.error("Failed to deactivate user");
    throw error;
  }
}

export async function activateUser(userId: string): Promise<void> {
  try {
    const profileRef = doc(db, "profiles", userId);
    await updateDoc(profileRef, {
      isActive: true,
      updatedAt: serverTimestamp(),
    });
    toast.success("User activated successfully");
  } catch (error) {
    console.error("Error activating user:", error);
    toast.error("Failed to activate user");
    throw error;
  }
}

// ==================== ISSUE/REPORT MANAGEMENT ====================

export async function getAllIssues(): Promise<Issue[]> {
  try {
    const issuesQuery = query(collection(db, "issues"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(issuesQuery);
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Issue[];
  } catch (error) {
    console.error("Error fetching issues:", error);
    throw error;
  }
}

export async function updateIssueStatus(
  issueId: string,
  status: "pending" | "in_progress" | "resolved" | "closed"
): Promise<void> {
  try {
    const issueRef = doc(db, "issues", issueId);
    await updateDoc(issueRef, {
      status,
      updatedAt: serverTimestamp(),
    });
    toast.success("Issue status updated");
  } catch (error) {
    console.error("Error updating issue status:", error);
    toast.error("Failed to update issue status");
    throw error;
  }
}

export async function assignIssueToDepartment(
  issueId: string,
  departmentId: string | null
): Promise<void> {
  try {
    const issueRef = doc(db, "issues", issueId);
    const issueSnap = await getDoc(issueRef);
    const currentStatus = issueSnap.data()?.status || "pending";
    
    // Automatically set status to "in_progress" when assigned to a department
    // Only change status if it's currently "pending" (don't override resolved/closed)
    // When removing assignment, only change back to "pending" if currently "in_progress"
    let newStatus = currentStatus;
    if (departmentId && currentStatus === "pending") {
      newStatus = "in_progress";
    } else if (!departmentId && currentStatus === "in_progress") {
      newStatus = "pending";
    }
    
    await updateDoc(issueRef, {
      assignedDepartmentId: departmentId,
      status: newStatus,
      updatedAt: serverTimestamp(),
    });
    toast.success(departmentId 
      ? "Issue assigned to department and set to in progress" 
      : "Issue assignment removed");
  } catch (error) {
    console.error("Error assigning issue:", error);
    toast.error("Failed to assign issue");
    throw error;
  }
}

export async function approveIssue(issueId: string): Promise<void> {
  try {
    const issueRef = doc(db, "issues", issueId);
    await updateDoc(issueRef, {
      verificationStatus: "verified",
      verified: true,
      updatedAt: serverTimestamp(),
    });
    toast.success("Issue approved");
  } catch (error) {
    console.error("Error approving issue:", error);
    toast.error("Failed to approve issue");
    throw error;
  }
}

export async function rejectIssue(issueId: string, reason?: string): Promise<void> {
  try {
    const issueRef = doc(db, "issues", issueId);
    await updateDoc(issueRef, {
      verificationStatus: "rejected",
      verified: false,
      adminNotes: reason || null,
      updatedAt: serverTimestamp(),
    });
    toast.success("Issue rejected");
  } catch (error) {
    console.error("Error rejecting issue:", error);
    toast.error("Failed to reject issue");
    throw error;
  }
}

export async function deleteIssue(issueId: string): Promise<void> {
  try {
    const issueRef = doc(db, "issues", issueId);
    await deleteDoc(issueRef);
    toast.success("Issue deleted");
  } catch (error) {
    console.error("Error deleting issue:", error);
    toast.error("Failed to delete issue");
    throw error;
  }
}

// ==================== ANALYTICS ====================

export interface DashboardStats {
  totalUsers: number;
  totalIssues: number;
  pendingIssues: number;
  inProgressIssues: number;
  resolvedIssues: number;
  closedIssues: number;
  totalUpvotes: number;
  recentActivity: any[];
}

export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const [usersSnapshot, issuesSnapshot, upvotesSnapshot] = await Promise.all([
      getDocs(collection(db, "profiles")),
      getDocs(collection(db, "issues")),
      getDocs(collection(db, "upvotes")),
    ]);

    const issues = issuesSnapshot.docs.map((doc) => doc.data()) as any[];
    const pendingIssues = issues.filter((i) => i.status === "pending").length;
    const inProgressIssues = issues.filter((i) => i.status === "in_progress").length;
    const resolvedIssues = issues.filter((i) => i.status === "resolved").length;
    const closedIssues = issues.filter((i) => i.status === "closed").length;

    // Get recent activity (last 10 issues)
    const recentIssuesQuery = query(
      collection(db, "issues"),
      orderBy("createdAt", "desc"),
      limit(10)
    );
    const recentIssuesSnapshot = await getDocs(recentIssuesQuery);
    const recentActivity = recentIssuesSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      type: "issue_created",
    }));

    return {
      totalUsers: usersSnapshot.size,
      totalIssues: issues.length,
      pendingIssues,
      inProgressIssues,
      resolvedIssues,
      closedIssues,
      totalUpvotes: upvotesSnapshot.size,
      recentActivity,
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw error;
  }
}

export interface DailyStats {
  date: string;
  issues: number;
  users: number;
}

export async function getDailyStats(days: number = 30): Promise<DailyStats[]> {
  try {
    const issuesSnapshot = await getDocs(collection(db, "issues"));
    const profilesSnapshot = await getDocs(collection(db, "profiles"));

    const issues = issuesSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        date: data.createdAt?.toDate().toISOString().split("T")[0] || "",
      };
    });

    const profiles = profilesSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        date: data.createdAt?.toDate().toISOString().split("T")[0] || "",
      };
    });

    const dateMap = new Map<string, { issues: number; users: number }>();

    issues.forEach((issue) => {
      if (issue.date) {
        const current = dateMap.get(issue.date) || { issues: 0, users: 0 };
        dateMap.set(issue.date, { ...current, issues: current.issues + 1 });
      }
    });

    profiles.forEach((profile) => {
      if (profile.date) {
        const current = dateMap.get(profile.date) || { issues: 0, users: 0 };
        dateMap.set(profile.date, { ...current, users: current.users + 1 });
      }
    });

    const stats: DailyStats[] = Array.from(dateMap.entries())
      .map(([date, counts]) => ({
        date,
        ...counts,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-days);

    return stats;
  } catch (error) {
    console.error("Error fetching daily stats:", error);
    throw error;
  }
}

// ==================== CONTENT MANAGEMENT ====================

export interface Department {
  id: string;
  name: string;
  description: string | null;
  createdAt: Timestamp;
}

export async function getAllDepartments(): Promise<Department[]> {
  try {
    const snapshot = await getDocs(collection(db, "departments"));
    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Department[];
  } catch (error) {
    console.error("Error fetching departments:", error);
    throw error;
  }
}

export async function createDepartment(name: string, description?: string): Promise<void> {
  try {
    await setDoc(doc(collection(db, "departments")), {
      name,
      description: description || null,
      createdAt: serverTimestamp(),
    });
    toast.success("Department created successfully");
  } catch (error) {
    console.error("Error creating department:", error);
    toast.error("Failed to create department");
    throw error;
  }
}

export async function updateDepartment(
  departmentId: string,
  name: string,
  description?: string
): Promise<void> {
  try {
    const deptRef = doc(db, "departments", departmentId);
    await updateDoc(deptRef, {
      name,
      description: description || null,
    });
    toast.success("Department updated successfully");
  } catch (error) {
    console.error("Error updating department:", error);
    toast.error("Failed to update department");
    throw error;
  }
}

export async function deleteDepartment(departmentId: string): Promise<void> {
  try {
    const deptRef = doc(db, "departments", departmentId);
    await deleteDoc(deptRef);
    toast.success("Department deleted successfully");
  } catch (error) {
    console.error("Error deleting department:", error);
    toast.error("Failed to delete department");
    throw error;
  }
}

// ==================== ACTIVITY LOGS ====================

export interface ActivityLog {
  id: string;
  userId: string;
  action: string;
  targetType: string;
  targetId: string;
  details: Record<string, any>;
  timestamp: Timestamp;
}

export async function getActivityLogs(limitCount: number = 50): Promise<ActivityLog[]> {
  try {
    // In a real app, you'd have an activityLogs collection
    // For now, we'll return recent issues as activity
    const issuesQuery = query(
      collection(db, "issues"),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    const snapshot = await getDocs(issuesQuery);
    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.reporterId,
        action: "issue_created",
        targetType: "issue",
        targetId: doc.id,
        details: { title: data.title, status: data.status },
        timestamp: data.createdAt,
      };
    }) as ActivityLog[];
  } catch (error) {
    console.error("Error fetching activity logs:", error);
    throw error;
  }
}

// ==================== EXPORT DATA ====================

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
    const headers = ["ID", "Full Name", "Email", "Role", "Created At"];
    const rows = users.map((user) => [
      user.id,
      user.fullName || "",
      user.email,
      user.role,
      user.createdAt?.toDate().toISOString() || "",
    ]);

    const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");
    return csvContent;
  } catch (error) {
    console.error("Error exporting users:", error);
    throw error;
  }
}

