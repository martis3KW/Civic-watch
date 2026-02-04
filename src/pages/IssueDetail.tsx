import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Calendar, ThumbsUp, MessageCircle, AlertCircle, CheckCircle, Clock, Download } from "lucide-react";
import Navbar from "@/components/Navbar";
import { downloadReport } from "@/utils/reportGenerator";

interface Issue {
  id: string;
  title: string;
  description: string;
  status: string;
  category: string;
  locationText: string;
  imageUrl: string | null;
  createdAt: string;
  reporterId: string;
  reporterName?: string;
  upvoteCount: number;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  userId: string;
  issueId: string;
  authorName?: string;
}

const API_URL = 'http://localhost:5000/api';

const IssueDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userHasUpvoted, setUserHasUpvoted] = useState(false);

  const fetchIssueData = useCallback(async () => {
    if (!id) return;

    try {
      const response = await fetch(`${API_URL}/issues/${id}`);
      if (!response.ok) throw new Error('Failed to load issue');

      const issueData = await response.json();
      setIssue(issueData);
    } catch (error) {
      console.error("Error fetching issue:", error);
      toast.error("Failed to load issue");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchComments = useCallback(async () => {
    if (!id) return;
    try {
      const response = await fetch(`${API_URL}/issues/${id}/comments`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  }, [id]);

  useEffect(() => {
    fetchIssueData();
    fetchComments();
  }, [fetchIssueData, fetchComments]);

  const handleUpvote = async () => {
    if (!user) {
      toast.error("Please sign in to upvote");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/issues/${id}/upvote`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setUserHasUpvoted(data.upvoted);
        fetchIssueData();
        toast.success(data.upvoted ? "Issue upvoted!" : "Upvote removed");
      }
    } catch (error) {
      console.error("Error toggling upvote:", error);
      toast.error("Failed to update upvote");
    }
  };

  const handleSubmitComment = async () => {
    if (!user) {
      toast.error("Please sign in to comment");
      return;
    }
    if (!newComment.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/issues/${id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: newComment })
      });

      if (response.ok) {
        setNewComment("");
        toast.success("Comment posted!");
        fetchComments();
      } else {
        throw new Error('Failed to post comment');
      }
    } catch (error) {
      console.error("Error posting comment:", error);
      toast.error("Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReport = () => {
    if (!issue || !user) {
      toast.error("Please sign in to download report");
      return;
    }

    try {
      downloadReport({
        issue: {
          ...issue,
          createdAt: { toDate: () => new Date(issue.createdAt) } as any,
          address: issue.locationText,
          location: issue.locationText
        },
        userName: user.displayName || user.email || "Anonymous",
        userEmail: user.email || undefined,
        userContact: undefined // Can be added if user profile has contact info
      });
      toast.success("Report downloaded successfully!");
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Failed to download report");
    }
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { variant: "secondary", label: "Pending", icon: Clock, className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" },
      in_progress: { variant: "default", label: "In Progress", icon: AlertCircle, className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
      resolved: { variant: "outline", label: "Resolved", icon: CheckCircle, className: "bg-green-500/10 text-green-500 border-green-500/20" },
      closed: { variant: "destructive", label: "Closed", icon: CheckCircle, className: "" },
    }[status] || { variant: "secondary", label: "Pending", icon: Clock, className: "" };

    const Icon = config.icon;

    return (
      <Badge variant="outline" className={`gap-1 ${config.className}`}>
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    );
  };

  if (loading || !issue) {
    return (
      <div className="min-h-screen bg-background relative">
        <Navbar />
        <div className="container mx-auto px-4 py-8 pt-32 text-center text-muted-foreground">
          {loading ? "Loading..." : "Issue not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden pb-20">
      {/* Background decorations */}
      <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[120px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-[0%] left-[-10%] w-[40%] h-[40%] bg-accent/10 rounded-full blur-[100px] pointer-events-none animate-pulse-glow" style={{ animationDelay: "1s" }} />

      <Navbar />

      <div className="container mx-auto px-4 py-8 pt-24 md:pt-32 relative z-10">
        <Button
          variant="ghost"
          onClick={() => navigate("/issues")}
          className="mb-6 hover:scale-105 transition-all duration-300 hover:bg-white/10"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Issues
        </Button>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card className="shadow-glass border-border/50 bg-card/40 backdrop-blur-xl relative overflow-hidden animate-slide-up">
              <CardHeader className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <CardTitle className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                      {issue.title}
                    </CardTitle>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {new Date(issue.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                      <span className="mx-1">•</span>
                      <span>By {issue.reporterName || "Anonymous"}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(issue.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {issue.imageUrl && (
                  <div className="rounded-xl overflow-hidden shadow-lg border border-white/10">
                    <img
                      src={`http://localhost:5000${issue.imageUrl}`}
                      alt={issue.title}
                      className="w-full object-cover max-h-[500px] hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                )}

                <div className="prose prose-invert max-w-none">
                  <h3 className="text-lg font-semibold mb-2">Description</h3>
                  <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">{issue.description}</p>
                </div>

                <div className="flex flex-wrap gap-4 pt-6 border-t border-border/30">
                  <div className="flex items-center gap-2 text-muted-foreground bg-muted/30 px-3 py-1.5 rounded-full text-sm">
                    <MapPin className="h-4 w-4" />
                    {issue.locationText || "Location not specified"}
                  </div>
                  {issue.category && (
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      {issue.category}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-glass border-border/50 bg-card/40 backdrop-blur-xl relative overflow-hidden animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Comments ({comments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {user ? (
                  <div className="space-y-3 bg-muted/20 p-4 rounded-xl border border-white/5">
                    <Textarea
                      placeholder="Share your thoughts or updates..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={3}
                      className="bg-background/50 border-white/10 focus:ring-primary/50 resize-none"
                    />
                    <div className="flex justify-end">
                      <Button
                        onClick={handleSubmitComment}
                        disabled={submitting || !newComment.trim()}
                        className="hover:scale-105 transition-all duration-300 shadow-glow"
                      >
                        Post Comment
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-6 bg-muted/20 rounded-xl border border-white/5">
                    <p className="text-muted-foreground text-sm">Please sign in to join the discussion</p>
                    <Button variant="link" onClick={() => navigate('/login')} className="text-primary">Sign In</Button>
                  </div>
                )}

                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-4 p-4 rounded-xl bg-card/30 border border-white/5 hover:bg-card/50 transition-colors">
                      <Avatar className="w-10 h-10 border border-white/10">
                        <AvatarFallback className="bg-primary/20 text-primary">{comment.authorName?.charAt(0) || "?"}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm">{comment.authorName}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/90 leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  ))}

                  {comments.length === 0 && (
                    <div className="text-center py-10">
                      <MessageCircle className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground text-sm">No comments yet. Be the first to verify or discuss this issue!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6 lg:sticky lg:top-24 h-fit">
            <Card className="shadow-glass border-border/50 bg-card/40 backdrop-blur-xl relative overflow-hidden animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <CardHeader>
                <CardTitle>Community Support</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between bg-muted/30 p-4 rounded-xl">
                  <div className="text-sm text-muted-foreground">Total Upvotes</div>
                  <div className="text-2xl font-bold text-primary">{issue.upvoteCount || 0}</div>
                </div>

                <Button
                  onClick={handleUpvote}
                  variant={userHasUpvoted ? "default" : "outline"}
                  className={`w-full h-12 text-lg hover:scale-[1.02] transition-all duration-300 ${userHasUpvoted ? 'shadow-glow' : ''}`}
                  disabled={!user}
                >
                  <ThumbsUp className={`mr-2 h-5 w-5 transition-transform duration-300 ${userHasUpvoted ? 'scale-125' : ''}`} />
                  {userHasUpvoted ? "Upvoted" : "Support Issue"}
                </Button>

                <Button
                  onClick={handleDownloadReport}
                  variant="secondary"
                  className="w-full h-12 hover:scale-[1.02] transition-all duration-300 bg-gradient-to-r from-primary/10 to-accent/10 hover:from-primary/20 hover:to-accent/20"
                  disabled={!user}
                >
                  <Download className="mr-2 h-5 w-5" />
                  Download Formal Report
                </Button>

                {!user && (
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-xs text-yellow-600 text-center">
                    Sign in to upvote and track this issue
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-glass border-border/50 bg-card/40 backdrop-blur-xl relative overflow-hidden animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <CardHeader>
                <CardTitle>Reporter</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12 border-2 border-primary/20">
                    <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-foreground font-semibold">
                      {issue.reporterName?.charAt(0) || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="font-semibold text-lg">{issue.reporterName || "Anonymous"}</span>
                    <span className="text-xs text-muted-foreground">Community Member</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueDetail;
