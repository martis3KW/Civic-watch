import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, ThumbsUp, Clock, CheckCircle, AlertCircle, Search, Filter } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import { formatDistanceToNow } from "date-fns";
import { generateIssuePDF } from "@/utils/pdf";

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string | null;
  status: string;
  locationText: string | null;
  createdAt: string; // ISO string from API
  imageUrl: string | null;
  upvoteCount?: number;
  userHasUpvoted?: boolean;
}

const API_URL = 'http://localhost:5000/api';

const Issues = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchIssues = useCallback(async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(`${API_URL}/issues`, { headers });

      if (!response.ok) {
        throw new Error('Failed to fetch issues');
      }

      const data = await response.json();
      setIssues(data);
    } catch (error) {
      console.error("Error fetching issues:", error);
      toast.error("Failed to load issues");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  const handleUpvote = async (issueId: string, hasUpvoted: boolean) => {
    if (!user) {
      toast.error("Please sign in to upvote");
      return;
    }
    toast.info("Click to open issue details for upvoting and comments.");
    navigate(`/issues/${issueId}`);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pending":
        return { label: "Pending", variant: "secondary" as const, icon: Clock, className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" };
      case "in_progress":
        return { label: "In Progress", variant: "default" as const, icon: AlertCircle, className: "bg-blue-500/10 text-blue-500 border-blue-500/20" };
      case "resolved":
        return { label: "Resolved", variant: "outline" as const, icon: CheckCircle, className: "bg-green-500/10 text-green-500 border-green-500/20" };
      default:
        return { label: status, variant: "secondary" as const, icon: Clock, className: "" };
    }
  };

  const filteredIssues = issues.filter((issue) => {
    const matchesSearch =
      issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === "all" || issue.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleDownloadReport = async (issue: Issue) => {
    try {
      toast.info("Generating PDF...");
      const pdfBlob = await generateIssuePDF({
        id: issue.id,
        title: issue.title,
        description: issue.description,
        locationText: issue.locationText || "",
        address: null,
        city: null,
        state: null,
        zipCode: null,
        landmark: null,
        latitude: null,
        longitude: null,
        reporterEmail: null,
        reporterName: null,
        createdAt: new Date(issue.createdAt),
        imageUrl: issue.imageUrl ? `http://localhost:5000${issue.imageUrl}` : null,
      });

      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `issue-${issue.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF Downloaded");
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate report PDF");
    }
  };

  return (
    <div className="min-h-screen relative pb-20 overflow-x-hidden">
      {/* Animated Background Gradients */}
      <div className="absolute top-[-10%] left-[-20%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute top-[40%] right-[-20%] w-[50%] h-[50%] bg-accent/10 rounded-full blur-[100px] pointer-events-none animate-pulse-glow" style={{ animationDelay: "2s" }} />

      <Navbar />

      <div className="container mx-auto px-4 pt-24 md:pt-32 relative z-10">
        <div className="mb-10 text-center md:text-left animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-hero mb-4">
            Community Issues
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Browse, track, and support civic issues reported by your neighbors. Together we can build a better community.
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-8 p-4 rounded-xl bg-card/30 backdrop-blur-md border border-white/10 shadow-lg flex flex-col md:flex-row gap-4 items-center animate-slide-up">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search issues by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-background/50 border-input/50 focus:ring-primary/50"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <div className="flex bg-muted/50 p-1 rounded-lg">
              <Button
                variant={selectedStatus === "all" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedStatus("all")}
                className="rounded-md"
              >
                All
              </Button>
              <Button
                variant={selectedStatus === "pending" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedStatus("pending")}
                className="rounded-md"
              >
                Pending
              </Button>
              <Button
                variant={selectedStatus === "in_progress" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedStatus("in_progress")}
                className="rounded-md"
              >
                In Progress
              </Button>
              <Button
                variant={selectedStatus === "resolved" ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedStatus("resolved")}
                className="rounded-md"
              >
                Resolved
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-64 rounded-xl bg-muted/20 animate-pulse border border-white/5" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            {filteredIssues.map((issue, index) => {
              const statusConfig = getStatusConfig(issue.status);
              const StatusIcon = statusConfig.icon;

              return (
                <Card
                  key={issue.id}
                  className="group flex flex-col overflow-hidden border-border/50 bg-card/40 backdrop-blur-sm shadow-sm hover:shadow-card hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                  onClick={() => navigate(`/issues/${issue.id}`)}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-4 gap-4">
                      <Badge variant="outline" className={`shrink-0 ${statusConfig.className} shadow-sm backdrop-blur-md`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusConfig.label}
                      </Badge>
                      {issue.category && (
                        <Badge variant="secondary" className="bg-primary/5 text-xs">
                          {issue.category}
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {issue.title}
                    </h3>

                    <p className="text-muted-foreground text-sm line-clamp-3 mb-4 flex-1">
                      {issue.description}
                    </p>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-auto pt-4 border-t border-border/30">
                      <Clock className="h-3 w-3" />
                      <span>{formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}</span>
                      {issue.locationText && (
                        <>
                          <span className="mx-1">•</span>
                          <span className="flex items-center gap-1 truncate max-w-[150px]">
                            <MapPin className="h-3 w-3" />
                            {issue.locationText}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="bg-muted/30 p-4 border-t border-border/30 flex justify-between items-center">
                    <div className="flex items-center gap-1 text-sm font-medium text-foreground/80">
                      <ThumbsUp className={`h-4 w-4 ${issue.userHasUpvoted ? 'text-primary fill-primary' : ''}`} />
                      <span>{issue.upvoteCount || 0}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); handleDownloadReport(issue); }}
                      className="text-xs h-8 hover:bg-primary/10 hover:text-primary hover:backdrop-blur-sm"
                    >
                      Download PDF
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {filteredIssues.length === 0 && !loading && (
          <div className="text-center py-20 rounded-2xl bg-muted/10 border border-white/10 mt-8">
            <div className="w-16 h-16 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No issues found</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              We couldn't find any issues matching your search criteria. Try adjusting your filters or search terms.
            </p>
            <Button variant="outline" className="mt-6" onClick={() => { setSearchQuery(""); setSelectedStatus("all"); }}>
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Issues;
