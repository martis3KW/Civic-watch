import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trash2, Plus, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Todo {
    id: number;
    text: string;
    completed: boolean;
}

const Todo = () => {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [newTodo, setNewTodo] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    // Fetch Todos
    useEffect(() => {
        fetchTodos();
    }, []);

    const fetchTodos = async () => {
        try {
            const response = await fetch("http://localhost:5000/api/todos");
            if (!response.ok) throw new Error("Failed to fetch todos");
            const data = await response.json();
            setTodos(data);
        } catch (error) {
            console.error("Error fetching todos:", error);
            toast.error("Could not load tasks. Is the backend server running?");
        } finally {
            setIsLoading(false);
        }
    };

    // Add Todo
    const handleAddTodo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTodo.trim()) return;

        try {
            const response = await fetch("http://localhost:5000/api/todos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: newTodo }),
            });

            if (!response.ok) throw new Error("Failed to add todo");

            const todo = await response.json();
            setTodos([...todos, todo]);
            setNewTodo("");
            toast.success("Task added successfully!");
        } catch (error) {
            console.error("Error adding todo:", error);
            toast.error("Failed to add task");
        }
    };

    // Delete Todo
    const handleDeleteTodo = async (id: number) => {
        try {
            const response = await fetch(`http://localhost:5000/api/todos/${id}`, {
                method: "DELETE",
            });

            if (!response.ok) throw new Error("Failed to delete todo");

            setTodos(todos.filter((t) => t.id !== id));
            toast.success("Task deleted");
        } catch (error) {
            console.error("Error deleting todo:", error);
            toast.error("Failed to delete task");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background animate-gradient overflow-hidden">
            <Navbar />

            <main className="container mx-auto px-4 py-16 max-w-2xl relative">
                {/* Decorative background elements */}
                <div className="absolute -top-20 -left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
                <div className="absolute top-40 -right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse-glow delay-1000" />

                <div className="relative animate-slide-up">
                    <Card className="glass border-white/20 shadow-2xl overflow-hidden backdrop-blur-xl bg-white/40 dark:bg-black/40">
                        <CardHeader className="text-center pb-8 pt-10 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-50" />
                            <div className="relative z-10">
                                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-accent rounded-2xl flex items-center justify-center shadow-lg mb-6 animate-float">
                                    <CheckCircle2 className="h-8 w-8 text-white" />
                                </div>
                                <CardTitle className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent-foreground mb-2">
                                    My Tasks
                                </CardTitle>
                                <CardDescription className="text-lg font-medium text-muted-foreground">
                                    Stay organized and productive
                                </CardDescription>
                            </div>
                        </CardHeader>

                        <CardContent className="p-8">
                            <form onSubmit={handleAddTodo} className="flex gap-4 mb-10 relative z-10">
                                <Input
                                    placeholder="What's your next goal?"
                                    value={newTodo}
                                    onChange={(e) => setNewTodo(e.target.value)}
                                    className="h-12 text-lg bg-white/50 border-white/20 focus:border-primary/50 focus:ring-primary/20 transition-all shadow-sm hover:shadow-md"
                                />
                                <Button
                                    type="submit"
                                    disabled={!newTodo.trim()}
                                    size="lg"
                                    className="h-12 px-6 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 bg-gradient-to-r from-primary to-primary/90"
                                >
                                    <Plus className="h-5 w-5 mr-2" />
                                    Add
                                </Button>
                            </form>

                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground animate-pulse">
                                    <Loader2 className="h-10 w-10 animate-spin mb-4 text-primary/50" />
                                    <p>Syncing tasks...</p>
                                </div>
                            ) : todos.length === 0 ? (
                                <div className="text-center py-16 px-4 rounded-2xl border-2 border-dashed border-primary/10 bg-primary/5 animate-fade-in">
                                    <div className="bg-white/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                                        <Sparkles className="h-8 w-8 text-accent" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-foreground mb-2">All caught up!</h3>
                                    <p className="text-muted-foreground">You have no pending tasks. Enjoy your day!</p>
                                </div>
                            ) : (
                                <ul className="space-y-4">
                                    {todos.map((todo, index) => (
                                        <li
                                            key={todo.id}
                                            style={{ animationDelay: `${index * 100}ms` }}
                                            className={cn(
                                                "stagger-item group flex items-center justify-between p-4 rounded-xl",
                                                "bg-white/60 dark:bg-black/60 border border-white/20 shadow-sm",
                                                "hover:shadow-md hover:scale-[1.02] hover:bg-white/80 dark:hover:bg-black/80",
                                                "transition-all duration-300 backdrop-blur-sm"
                                            )}
                                        >
                                            <span className="text-lg font-medium text-foreground/90 pl-2 border-l-4 border-transparent group-hover:border-primary transition-all">
                                                {todo.text}
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDeleteTodo(todo.id)}
                                                className="opacity-0 group-hover:opacity-100 transition-all duration-300 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full h-10 w-10"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
};

export default Todo;
