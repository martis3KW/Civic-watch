import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  BarChart3,
  LogOut,
  Shield,
  Bell,
  Database,
  Download,
  Search,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  Plus,
  Save,
  Activity,
  HelpCircle,
  Archive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  getAllUsers,
  updateUserRole,
  deactivateUser,
  activateUser,
  getAllIssues,
  updateIssueStatus,
  assignIssueToDepartment,
  approveIssue,
  rejectIssue,
  resolveIssue,
  deleteIssue,
  getDashboardStats,
  getDailyStats,
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getActivityLogs,
  exportIssuesToCSV,
  exportUsersToCSV,
  type UserWithRole,
  type DashboardStats,
  type DailyStats,
  type Department,
} from "@/integrations/adminServiceAPI";
import { Issue, AppRole } from "@/integrations/firebase/types";

// Extended Issue type to match actual Firestore data structure
interface IssueWithImageUrl extends Omit<Issue, 'imagePath'> {
  imageUrl?: string | null;
}
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const Admin = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");

  // Dashboard state
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [loading, setLoading] = useState(true);

  // User management state
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<string>("all");
  const [selectedUser, setSelectedUser] = useState<UserWithRole | null>(null);
  const [editUserDialogOpen, setEditUserDialogOpen] = useState(false);
  const [newUserRole, setNewUserRole] = useState<AppRole>("citizen");

  // Issue management state
  const [issues, setIssues] = useState<IssueWithImageUrl[]>([]);
  const [issueSearchQuery, setIssueSearchQuery] = useState("");
  const [issueStatusFilter, setIssueStatusFilter] = useState<string>("all");
  const [selectedIssue, setSelectedIssue] = useState<IssueWithImageUrl | null>(null);
  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  const [assignDeptDialogOpen, setAssignDeptDialogOpen] = useState(false);

  // Department management state
  const [departments, setDepartments] = useState<Department[]>([]);
  const [deptDialogOpen, setDeptDialogOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [deptName, setDeptName] = useState("");
  const [deptDescription, setDeptDescription] = useState("");

  // Activity logs state
  const [activityLogs, setActivityLogs] = useState<any[]>([]);

  // Settings state
  const [settings, setSettings] = useState({
    notificationsEnabled: true,
    autoApprove: false,
    emailNotifications: true,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    if (activeTab === "users") {
      loadUsers();
    } else if (activeTab === "reports") {
      loadIssues();
    } else if (activeTab === "content") {
      loadDepartments();
    } else if (activeTab === "analytics") {
      loadAnalytics();
    } else if (activeTab === "activity") {
      loadActivityLogs();
    }
  }, [activeTab]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardStats, dailyData] = await Promise.all([
        getDashboardStats(),
        getDailyStats(30),
      ]);
      setStats(dashboardStats);
      setDailyStats(dailyData);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    } catch (error) {
      toast.error("Failed to load users");
    }
  };

  const loadIssues = async () => {
    try {
      const allIssues = await getAllIssues();
      setIssues(allIssues as IssueWithImageUrl[]);
    } catch (error) {
      toast.error("Failed to load issues");
    }
  };

  const loadDepartments = async () => {
    try {
      const allDepts = await getAllDepartments();
      setDepartments(allDepts);
    } catch (error) {
      toast.error("Failed to load departments");
    }
  };

  const loadAnalytics = async () => {
    try {
      const [dashboardStats, dailyData] = await Promise.all([
        getDashboardStats(),
        getDailyStats(30),
      ]);
      setStats(dashboardStats);
      setDailyStats(dailyData);
    } catch (error) {
      toast.error("Failed to load analytics");
    }
  };

  const loadActivityLogs = async () => {
    try {
      const logs = await getActivityLogs(100);
      setActivityLogs(logs);
    } catch (error) {
      toast.error("Failed to load activity logs");
    }
  };

  const handleEditUser = (user: UserWithRole) => {
    setSelectedUser(user);
    setNewUserRole(user.role);
    setEditUserDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!selectedUser) return;
    try {
      await updateUserRole(selectedUser.id, newUserRole);
      await loadUsers();
      setEditUserDialogOpen(false);
    } catch (error) {
      // Error handled in service
    }
  };

  const handleToggleUserStatus = async (user: UserWithRole) => {
    try {
      if (user.isActive) {
        await deactivateUser(user.id);
      } else {
        await activateUser(user.id);
      }
      await loadUsers();
    } catch (error) {
      // Error handled in service
    }
  };

  const handleViewIssue = (issue: IssueWithImageUrl) => {
    setSelectedIssue(issue);
    setIssueDialogOpen(true);
  };

  const handleUpdateIssueStatus = async (issueId: string, status: "pending" | "in_progress" | "resolved" | "closed") => {
    try {
      await updateIssueStatus(issueId, status);
      await loadIssues();
      setIssueDialogOpen(false);
    } catch (error) {
      // Error handled in service
    }
  };

  const handleApproveIssue = async (issueId: string) => {
    try {
      await approveIssue(issueId);
      await loadIssues();
      setIssueDialogOpen(false);
    } catch (error) {
      // Error handled in service
    }
  };



  const handleResolveIssue = async (issueId: string, resolutionDetails?: string) => {
    try {
      await resolveIssue(issueId, resolutionDetails);
      await loadIssues();
      setIssueDialogOpen(false);
      setResolveDialogOpen(false);
    } catch (error) {
      // Error handled in service
    }
  };

  const [resolveDialogOpen, setResolveDialogOpen] = useState(false);
  const [resolutionDetails, setResolutionDetails] = useState("");

  const openResolveDialog = (issue: IssueWithImageUrl) => {
    setSelectedIssue(issue);
    setResolveDialogOpen(true);
  };

  const handleRejectIssue = async (issueId: string, reason?: string) => {
    try {
      await rejectIssue(issueId, reason);
      await loadIssues();
      setIssueDialogOpen(false);
    } catch (error) {
      // Error handled in service
    }
  };

  const handleDeleteIssue = async (issueId: string) => {
    if (!confirm("Are you sure you want to delete this issue?")) return;
    try {
      await deleteIssue(issueId);
      await loadIssues();
      setIssueDialogOpen(false);
    } catch (error) {
      // Error handled in service
    }
  };

  const handleAssignDepartment = async (issueId: string, departmentId: string | null) => {
    try {
      await assignIssueToDepartment(issueId, departmentId);
      await loadIssues();
      setAssignDeptDialogOpen(false);
    } catch (error) {
      // Error handled in service
    }
  };

  const handleSaveDepartment = async () => {
    try {
      if (editingDept) {
        await updateDepartment(editingDept.id, deptName, deptDescription);
      } else {
        await createDepartment(deptName, deptDescription);
      }
      await loadDepartments();
      setDeptDialogOpen(false);
      setEditingDept(null);
      setDeptName("");
      setDeptDescription("");
    } catch (error) {
      // Error handled in service
    }
  };

  const handleDeleteDepartment = async (deptId: string) => {
    if (!confirm("Are you sure you want to delete this department?")) return;
    try {
      await deleteDepartment(deptId);
      await loadDepartments();
    } catch (error) {
      // Error handled in service
    }
  };

  const handleExportCSV = async (type: "issues" | "users") => {
    try {
      let csv: string;
      let filename: string;
      if (type === "issues") {
        csv = await exportIssuesToCSV();
        filename = `issues_export_${new Date().toISOString().split("T")[0]}.csv`;
      } else {
        csv = await exportUsersToCSV();
        filename = `users_export_${new Date().toISOString().split("T")[0]}.csv`;
      }

      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success("Export successful");
    } catch (error) {
      toast.error("Failed to export data");
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName?.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearchQuery.toLowerCase());
    const matchesRole = userRoleFilter === "all" || user.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(issueSearchQuery.toLowerCase()) ||
      issue.description.toLowerCase().includes(issueSearchQuery.toLowerCase());
    const matchesStatus = issueStatusFilter === "all" || issue.status === issueStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const config: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "Pending", variant: "secondary" },
      in_progress: { label: "In Progress", variant: "default" },
      resolved: { label: "Resolved", variant: "outline" },
      closed: { label: "Closed", variant: "outline" },
    };
    const cfg = config[status] || config.pending;
    return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
  };

  if (loading && !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[0%] left-[-10%] w-[30%] h-[30%] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-xl relative z-10 sticky top-0">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/80">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">Welcome back, {user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="hover:bg-destructive/10 hover:text-destructive">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 relative z-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="dashboard">
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="users">
              <Users className="h-4 w-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger value="reports">
              <FileText className="h-4 w-4 mr-2" />
              Reports
            </TabsTrigger>
            <TabsTrigger value="content">
              <Database className="h-4 w-4 mr-2" />
              Content
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="activity">
              <Activity className="h-4 w-4 mr-2" />
              Activity
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="support">
              <HelpCircle className="h-4 w-4 mr-2" />
              Support
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
                  <p className="text-xs text-muted-foreground">Registered users</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.totalIssues || 0}</div>
                  <p className="text-xs text-muted-foreground">All submissions</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.pendingIssues || 0}</div>
                  <p className="text-xs text-muted-foreground">Awaiting review</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Resolved</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.resolvedIssues || 0}</div>
                  <p className="text-xs text-muted-foreground">Completed issues</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest submissions and updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-4">
                      {stats?.recentActivity.slice(0, 10).map((activity: any) => (
                        <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                          <div className="p-2 bg-primary/10 rounded-full">
                            <FileText className="h-4 w-4 text-primary" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{activity.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDistanceToNow(activity.createdAt?.toDate() || new Date(), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                          {getStatusBadge(activity.status)}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Weekly Analytics</CardTitle>
                  <CardDescription>Issues and users over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dailyStats.slice(-7)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="issues" stroke="#8884d8" name="Issues" />
                      <Line type="monotone" dataKey="users" stroke="#82ca9d" name="Users" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Manage user accounts and permissions</CardDescription>
                  </div>
                  <Button onClick={() => handleExportCSV("users")} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      value={userSearchQuery}
                      onChange={(e) => setUserSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={userRoleFilter} onValueChange={setUserRoleFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="citizen">Citizen</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="authority">Authority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.fullName || "N/A"}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{user.role}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={user.isActive ? "default" : "secondary"}>
                              {user.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEditUser(user)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleToggleUserStatus(user)}
                              >
                                {user.isActive ? (
                                  <XCircle className="h-3 w-3 text-destructive" />
                                ) : (
                                  <CheckCircle className="h-3 w-3 text-green-600" />
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Report Management</CardTitle>
                    <CardDescription>Review, approve, and manage submitted reports</CardDescription>
                  </div>
                  <Button onClick={() => handleExportCSV("issues")} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search reports..."
                      value={issueSearchQuery}
                      onChange={(e) => setIssueSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={issueStatusFilter} onValueChange={setIssueStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredIssues.map((issue) => (
                        <TableRow key={issue.id}>
                          <TableCell className="font-medium">{issue.title}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{issue.category || "General"}</Badge>
                          </TableCell>
                          <TableCell>{getStatusBadge(issue.status)}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {issue.locationText || "N/A"}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {formatDistanceToNow(issue.createdAt?.toDate() || new Date(), {
                              addSuffix: true,
                            })}
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewIssue(issue)}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Management Tab */}
          <TabsContent value="content" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Department Management</CardTitle>
                    <CardDescription>Manage departments and categories</CardDescription>
                  </div>
                  <Button onClick={() => {
                    setEditingDept(null);
                    setDeptName("");
                    setDeptDescription("");
                    setDeptDialogOpen(true);
                  }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Department
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {departments.map((dept) => (
                    <Card key={dept.id}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-lg">{dept.name}</CardTitle>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setEditingDept(dept);
                                setDeptName(dept.name);
                                setDeptDescription(dept.description || "");
                                setDeptDialogOpen(true);
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteDepartment(dept.id)}
                            >
                              <Trash2 className="h-3 w-3 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          {dept.description || "No description"}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Issue Status Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={[
                      { name: "Pending", value: stats?.pendingIssues || 0 },
                      { name: "In Progress", value: stats?.inProgressIssues || 0 },
                      { name: "Resolved", value: stats?.resolvedIssues || 0 },
                      { name: "Closed", value: stats?.closedIssues || 0 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Daily Trends (30 Days)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={dailyStats}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="issues" stroke="#8884d8" name="Issues" />
                      <Line type="monotone" dataKey="users" stroke="#82ca9d" name="Users" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Activity Logs Tab */}
          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Activity Logs</CardTitle>
                <CardDescription>Recent system activity and changes</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {activityLogs.map((log) => (
                      <div key={log.id} className="flex items-start gap-3 p-4 border rounded-lg">
                        <div className="p-2 bg-primary/10 rounded-full">
                          <Activity className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{log.action}</p>
                          <p className="text-sm text-muted-foreground">
                            {log.details?.title || log.targetType} •{" "}
                            {formatDistanceToNow(log.timestamp?.toDate() || new Date(), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>System Settings</CardTitle>
                <CardDescription>Configure system preferences and integrations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Send email notifications for new reports
                      </p>
                    </div>
                    <Switch
                      checked={settings.emailNotifications}
                      onCheckedChange={(checked) =>
                        setSettings({ ...settings, emailNotifications: checked })
                      }
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-approve Reports</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically approve new reports
                      </p>
                    </div>
                    <Switch
                      checked={settings.autoApprove}
                      onCheckedChange={(checked) =>
                        setSettings({ ...settings, autoApprove: checked })
                      }
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>System Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable in-app notifications
                      </p>
                    </div>
                    <Switch
                      checked={settings.notificationsEnabled}
                      onCheckedChange={(checked) =>
                        setSettings({ ...settings, notificationsEnabled: checked })
                      }
                    />
                  </div>
                </div>
                <Separator />
                <div>
                  <Label>Firebase Configuration</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Firebase is configured via environment variables
                  </p>
                </div>
                <Button onClick={() => toast.success("Settings saved")}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Support Tab */}
          <TabsContent value="support" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Announcements</CardTitle>
                  <CardDescription>Broadcast messages to all users</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea placeholder="Enter announcement message..." />
                  <Button className="w-full">
                    <Bell className="h-4 w-4 mr-2" />
                    Broadcast Announcement
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Backup & Restore</CardTitle>
                  <CardDescription>Manage data backups</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button className="w-full" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Create Backup
                  </Button>
                  <Button className="w-full" variant="outline">
                    <Archive className="h-4 w-4 mr-2" />
                    Restore from Backup
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Help & Documentation</CardTitle>
                <CardDescription>Resources and guides</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <HelpCircle className="h-4 w-4 mr-2" />
                    Admin Guide
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <HelpCircle className="h-4 w-4 mr-2" />
                    API Documentation
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <HelpCircle className="h-4 w-4 mr-2" />
                    Contact Support
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit User Dialog */}
      <Dialog open={editUserDialogOpen} onOpenChange={setEditUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>Update user role and permissions</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Email</Label>
              <Input value={selectedUser?.email || ""} disabled />
            </div>
            <div>
              <Label>Full Name</Label>
              <Input value={selectedUser?.fullName || ""} disabled />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={newUserRole} onValueChange={(value) => setNewUserRole(value as AppRole)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="citizen">Citizen</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="authority">Authority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditUserDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveUser}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Issue Detail Dialog */}
      <Dialog open={issueDialogOpen} onOpenChange={setIssueDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedIssue?.title}</DialogTitle>
            <DialogDescription>Manage and update issue details</DialogDescription>
          </DialogHeader>
          {selectedIssue && (
            <div className="space-y-4 py-4">
              <div>
                <Label>Description</Label>
                <p className="text-sm mt-1">{selectedIssue.description}</p>
              </div>
              <div>
                <Label>Location</Label>
                <p className="text-sm mt-1">{selectedIssue.locationText || "N/A"}</p>
              </div>
              <div>
                <Label>Category</Label>
                <Badge className="mt-1">{selectedIssue.category || "General"}</Badge>
              </div>
              {selectedIssue.imageUrl && (
                <div>
                  <Label>Image</Label>
                  <img
                    src={selectedIssue.imageUrl}
                    alt={selectedIssue.title}
                    className="mt-2 rounded-lg max-w-full h-auto"
                  />
                </div>
              )}
              <div>
                <Label>Status</Label>
                <Select
                  value={selectedIssue.status}
                  onValueChange={(value) =>
                    handleUpdateIssueStatus(selectedIssue.id, value as any)
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Assign Department</Label>
                <Select
                  value={selectedIssue.assignedDepartmentId || "none"}
                  onValueChange={(value) =>
                    handleAssignDepartment(selectedIssue.id, value === "none" ? null : value)
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => handleApproveIssue(selectedIssue.id)}
                  variant="outline"
                  className="flex-1"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
                <Button
                  onClick={() => handleRejectIssue(selectedIssue.id)}
                  variant="outline"
                  className="flex-1"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button
                  onClick={() => openResolveDialog(selectedIssue)}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Resolve
                </Button>
                <Button
                  onClick={() => handleDeleteIssue(selectedIssue.id)}
                  variant="destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIssueDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Department Dialog */}
      <Dialog open={deptDialogOpen} onOpenChange={setDeptDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDept ? "Edit Department" : "Add Department"}</DialogTitle>
            <DialogDescription>
              {editingDept ? "Update department details" : "Create a new department"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Name</Label>
              <Input
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder="Department name"
              />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                value={deptDescription}
                onChange={(e) => setDeptDescription(e.target.value)}
                placeholder="Department description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeptDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveDepartment}>
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;

