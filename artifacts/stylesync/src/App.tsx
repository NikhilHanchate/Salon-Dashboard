import { AuthProvider, ProtectedRoute, useAuth } from "@/lib/auth";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";

import NotFound from "@/pages/not-found";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

import Login from "@/pages/login";
import Register from "@/pages/register";
import UserDashboard from "@/pages/user/dashboard";
import SalonDashboard from "@/pages/salon/dashboard";
import SalonServices from "@/pages/salon/services";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminSalons from "@/pages/admin/salons";
import AdminUsers from "@/pages/admin/users";

const queryClient = new QueryClient();

function RootRedirect() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        setLocation("/login");
      } else if (user.role === "admin") {
        setLocation("/admin-dashboard");
      } else if (user.role === "salon_owner") {
        setLocation("/salon-dashboard");
      } else {
        setLocation("/user-dashboard");
      }
    }
  }, [user, isLoading, setLocation]);

  return <div className="min-h-screen w-full flex items-center justify-center">Loading...</div>;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootRedirect} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />

      <Route path="/user-dashboard">
        <ProtectedRoute allowedRoles={["user"]}>
          <UserDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/salon-dashboard">
        <ProtectedRoute allowedRoles={["salon_owner"]}>
          <DashboardLayout><SalonDashboard /></DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/salon-services">
        <ProtectedRoute allowedRoles={["salon_owner"]}>
          <DashboardLayout><SalonServices /></DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route path="/admin-dashboard">
        <ProtectedRoute allowedRoles={["admin"]}>
          <DashboardLayout><AdminDashboard /></DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin-salons">
        <ProtectedRoute allowedRoles={["admin"]}>
          <DashboardLayout><AdminSalons /></DashboardLayout>
        </ProtectedRoute>
      </Route>
      <Route path="/admin-users">
        <ProtectedRoute allowedRoles={["admin"]}>
          <DashboardLayout><AdminUsers /></DashboardLayout>
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
