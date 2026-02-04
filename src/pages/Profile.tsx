import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { User, Mail, Shield, Calendar, MapPin, Clock } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import { formatDistanceToNow } from "date-fns";

interface Issue {
    id: string;
    title: string;
    description: string;
    category: string | null;
    status: string;
    locationText: string | null;
    createdAt: string;
    imageUrl: string | null;
    reporterId: string;
    upvoteCount?: number;
}

const API_URL = 'http://localhost:5000/api';

const Profile = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [myIssues, setMyIssues] = useState<Issue[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }

        const fetchMyIssues = async () => {
            try {
                setLoading(true);
                const token = localStorage.getItem('token');
                const headers: Record<string, string> = {};
                if (token) headers['Authorization'] = `Bearer ${token}`;

                const response = await fetch(`${API_URL}/issues`, { headers });
                if (!response.ok) throw new Error('Failed to fetch issues');

                const data: Issue[] = await response.json();
                const userIssues = data.filter(issue => String(issue.reporterId) === String(user.uid));
                setMyIssues(userIssues);
            } catch (error) {
                console.error("Error fetching user issues:", error);
                toast.error("Failed to load your history");
            } finally {
                setLoading(false);
            }
        };

        fetchMyIssues();
    }, [user, navigate]);

    if (!user) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending": return "text-yellow-500 bg-yellow-500/10 border-yellow-500/20";
            case "in_progress": return "text-blue-500 bg-blue-500/10 border-blue-500/20";
            case "resolved": return "text-green-500 bg-green-500/10 border-green-500/20";
            default: return "text-muted-foreground bg-muted/10";
        }
    };

    return (
        <div className="min-h-screen relative pb-20 overflow-x-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px]" />
            </div>

            <Navbar />

            <div className="container mx-auto px-4 pt-24 md:pt-32 relative z-10 max-w-6xl">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

                    {/* Left Column: User Profile Card */}
                    <div className="md:col-span-4 lg:col-span-3 space-y-6">
                        <Card className="border-border/50 bg-card/40 backdrop-blur-xl shadow-glass overflow-hidden animate-slide-up">
                            <div className="h-32 bg-gradient-to-r from-primary/20 to-accent/20 relative">
                                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
                                    <div className="w-24 h-24 rounded-full bg-background border-4 border-background flex items-center justify-center shadow-lg">
                                        <User className="w-10 h-10 text-muted-foreground" />
                                    </div>
                                </div>
                            </div>
                            <CardContent className="pt-16 pb-8 text-center space-y-4">
                                <div>
                                    <h2 className="text-2xl font-bold">{user.displayName || "Citizen"}</h2>
                                    <p className="text-muted-foreground text-sm">{user.email}</p>
                                </div>

                                <div className="flex flex-wrap justify-center gap-2">
                                    <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary">
                                        <Shield className="w-3 h-3 mr-1" />
                                        {user.role === 'admin' ? 'Administrator' : 'Verified Citizen'}
                                    </Badge>
                                </div>

                                <div className="pt-6 border-t border-border/50 grid grid-cols-2 gap-4">
                                    <div className="text-center p-3 rounded-lg bg-muted/20">
                                        <p className="text-2xl font-bold text-foreground">{myIssues.length}</p>
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Reports</p>
                                    </div>
                                    <div className="text-center p-3 rounded-lg bg-muted/20">
                                        <p className="text-2xl font-bold text-foreground">
                                            {myIssues.filter(i => i.status === 'resolved').length}
                                        </p>
                                        <p className="text-xs text-muted-foreground uppercase tracking-wider">Resolved</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border/50 bg-card/40 backdrop-blur-xl shadow-glass p-6 animate-slide-up hover:bg-card/50 transition-colors cursor-pointer" style={{ animationDelay: "0.1s" }} onClick={() => navigate('/report')}>
                            <div className="flex items-center space-x-4">
                                <div className="p-3 rounded-full bg-primary/10 text-primary">
                                    <MapPin className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">New Report</h3>
                                    <p className="text-sm text-muted-foreground">Spot an issue? Report it now.</p>
                                </div>
                            </div>
                        </Card>
                    </div>

                    {/* Right Column: Activity Feed */}
                    <div className="md:col-span-8 lg:col-span-9 space-y-6">
                        <div className="flex items-center justify-between mb-2 animate-fade-in">
                            <h3 className="text-2xl font-bold">My Activity</h3>
                            <Badge variant="secondary" className="bg-muted text-muted-foreground">
                                History
                            </Badge>
                        </div>

                        {loading ? (
                            <div className="space-y-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-40 rounded-xl bg-muted/10 animate-pulse border border-white/5" />
                                ))}
                            </div>
                        ) : myIssues.length > 0 ? (
                            <div className="space-y-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
                                {myIssues.map((issue) => (
                                    <Card
                                        key={issue.id}
                                        className="group border-border/50 bg-card/30 backdrop-blur-sm hover:bg-card/50 transition-all cursor-pointer overflow-hidden"
                                        onClick={() => navigate(`/issues/${issue.id}`)}
                                    >
                                        <div className="flex flex-col md:flex-row gap-4 p-5">
                                            {issue.imageUrl && (
                                                <div className="w-full md:w-32 h-32 shrink-0 rounded-lg overflow-hidden bg-muted relative">
                                                    <img
                                                        src={`http://localhost:5000${issue.imageUrl}`}
                                                        alt={issue.title}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                    />
                                                </div>
                                            )}

                                            <div className="flex-1 space-y-2">
                                                <div className="flex justify-between items-start">
                                                    <div className="space-y-1">
                                                        <h4 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
                                                            {issue.title}
                                                        </h4>
                                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                                            {issue.description}
                                                        </p>
                                                    </div>
                                                    <Badge className={getStatusColor(issue.status)}>
                                                        {issue.status.replace('_', ' ')}
                                                    </Badge>
                                                </div>

                                                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-2 mt-auto">
                                                    <div className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {formatDistanceToNow(new Date(issue.createdAt), { addSuffix: true })}
                                                    </div>
                                                    {issue.locationText && (
                                                        <div className="flex items-center gap-1 truncate max-w-[200px]">
                                                            <MapPin className="w-3 h-3" />
                                                            {issue.locationText}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 rounded-2xl bg-muted/10 border border-white/5 animate-slide-up">
                                <div className="w-16 h-16 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-4">
                                    <Calendar className="h-8 w-8 text-muted-foreground" />
                                </div>
                                <h3 className="text-lg font-medium">No activity yet</h3>
                                <p className="text-muted-foreground mb-6">You haven't reported any issues yet.</p>
                                <Button onClick={() => navigate('/report')}>Report your first issue</Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
