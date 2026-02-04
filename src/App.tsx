import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import RequireAdmin from "./guards/RequireAdmin";
import { ThemeProvider } from "@/components/theme-provider";
import Index from "./pages/Index";
import Report from "./pages/Report";
import Issues from "./pages/Issues";
import IssueDetail from "./pages/IssueDetail";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminLogin from "./pages/AdminLogin";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import Todo from "./pages/Todo";
import Profile from "./pages/Profile";
import BackgroundCollage from "./components/BackgroundCollage";

const queryClient = new QueryClient();

// Layout component that wraps all routes with AuthProvider
const RootLayout = () => (
  <AuthProvider>
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <BackgroundCollage />
      <Outlet />
      <Toaster />
      <Sonner />
    </div>
  </AuthProvider>
);

const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        {
          path: "/",
          element: <Index />,
        },
        {
          path: "/report",
          element: <Report />,
        },
        {
          path: "/issues",
          element: <Issues />,
        },
        {
          path: "/issues/:id",
          element: <IssueDetail />,
        },
        {
          path: "/login",
          element: <Login />,
        },
        {
          path: "/signup",
          element: <Signup />,
        },
        {
          path: "/todo",
          element: <Todo />,
        },
        {
          path: "/profile",
          element: <Profile />,
        },
        {
          path: "/admin/login",
          element: <AdminLogin />,
        },
        {
          path: "/admin/dashboard",
          element: (
            <RequireAdmin>
              <Admin />
            </RequireAdmin>
          ),
        },
        {
          path: "/admin",
          element: (
            <RequireAdmin>
              <Admin />
            </RequireAdmin>
          ),
        },
        {
          path: "*",
          element: <NotFound />,
        },
      ],
    },
  ],
  {
    future: {
      v7_relativeSplatPath: true,
      // @ts-ignore
      v7_startTransition: true,
    },
  }
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" disableTransitionOnChange>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <RouterProvider router={router} />
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
