import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin, useRegisterUser, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Scissors } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type LoginValues = z.infer<typeof loginSchema>;
type SignupValues = z.infer<typeof signupSchema>;

function LoginForm({
  onSuccess,
}: {
  onSuccess: (role: string) => void;
}) {
  const { toast } = useToast();
  const loginMutation = useLogin();
  const queryClient = useQueryClient();

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: LoginValues) => {
    loginMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          toast({ title: "Logged in successfully" });
          onSuccess(data.user.role);
        },
        onError: () => {
          toast({ title: "Login failed", description: "Please check your credentials.", variant: "destructive" });
        },
      }
    );
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="email" render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl><Input placeholder="name@example.com" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="password" render={({ field }) => (
          <FormItem>
            <FormLabel>Password</FormLabel>
            <FormControl><Input type="password" autoComplete="current-password" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? "Logging in..." : "Login"}
        </Button>
      </form>
    </Form>
  );
}

function UserSignupForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const registerMutation = useRegisterUser();
  const queryClient = useQueryClient();

  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  const onSubmit = (values: SignupValues) => {
    registerMutation.mutate(
      { data: { name: values.name, email: values.email, phone: values.phone, password: values.password } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          toast({ title: "Account created successfully" });
          onSuccess();
        },
        onError: (err: any) => {
          toast({
            title: "Sign up failed",
            description: err?.data?.error ?? "There was an error creating your account.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl><Input placeholder="Your name" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="phone" render={({ field }) => (
            <FormItem>
              <FormLabel>Phone <span className="text-muted-foreground text-xs">(optional)</span></FormLabel>
              <FormControl><Input placeholder="+91-XXXXXXXXXX" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <FormField control={form.control} name="email" render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl><Input placeholder="name@example.com" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <div className="grid grid-cols-2 gap-3">
          <FormField control={form.control} name="password" render={({ field }) => (
            <FormItem>
              <FormLabel>Password</FormLabel>
              <FormControl><Input type="password" autoComplete="new-password" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="confirmPassword" render={({ field }) => (
            <FormItem>
              <FormLabel>Confirm Password</FormLabel>
              <FormControl><Input type="password" autoComplete="new-password" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </Form>
  );
}

export default function Login() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("user");
  const [userMode, setUserMode] = useState<"login" | "signup">("login");

  const handleLoginSuccess = (role: string) => {
    if (role === "admin") setLocation("/admin-dashboard");
    else if (role === "salon_owner") setLocation("/salon-dashboard");
    else window.location.href = "/index.html";
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8 text-primary">
          <Scissors className="w-12 h-12 mb-2" />
          <h1 className="text-3xl font-bold tracking-tight">StyleSync</h1>
          <p className="text-muted-foreground text-sm">Haveri's Premium Salon Network</p>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setUserMode("login"); }} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="user">User</TabsTrigger>
            <TabsTrigger value="owner">Salon Owner</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
          </TabsList>

          {/* ── User Tab ── */}
          <TabsContent value="user">
            <Card>
              <CardHeader>
                <CardTitle>{userMode === "login" ? "User Login" : "Create Account"}</CardTitle>
                <CardDescription>
                  {userMode === "login"
                    ? "Sign in to explore salons and services."
                    : "Join StyleSync and discover Haveri's best salons."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {userMode === "login" ? (
                  <>
                    <LoginForm onSuccess={handleLoginSuccess} />
                    <div className="mt-5 text-center text-sm">
                      <span className="text-muted-foreground">Don't have an account? </span>
                      <Button variant="link" className="p-0 h-auto" onClick={() => setUserMode("signup")}>
                        Sign up
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <UserSignupForm onSuccess={() => { window.location.href = "/index.html"; }} />
                    <div className="mt-5 text-center text-sm">
                      <span className="text-muted-foreground">Already have an account? </span>
                      <Button variant="link" className="p-0 h-auto" onClick={() => setUserMode("login")}>
                        Sign in
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Salon Owner Tab ── */}
          <TabsContent value="owner">
            <Card>
              <CardHeader>
                <CardTitle>Owner Login</CardTitle>
                <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
              </CardHeader>
              <CardContent>
                <LoginForm onSuccess={handleLoginSuccess} />
                <div className="mt-5 text-center text-sm">
                  <span className="text-muted-foreground">Don't have an account? </span>
                  <Button variant="link" className="p-0 h-auto" onClick={() => setLocation("/register")}>
                    Register your salon
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Admin Tab ── */}
          <TabsContent value="admin">
            <Card>
              <CardHeader>
                <CardTitle>Admin Login</CardTitle>
                <CardDescription>Restricted to platform administrators.</CardDescription>
              </CardHeader>
              <CardContent>
                <LoginForm onSuccess={handleLoginSuccess} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
