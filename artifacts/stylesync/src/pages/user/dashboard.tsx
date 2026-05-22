import { useAuth } from "@/lib/auth";
import { useListSalons, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Scissors, MapPin, Phone, Star, LogOut, User } from "lucide-react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";

export default function UserDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const logoutMutation = useLogout();
  const { data: salons, isLoading } = useListSalons();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/login");
      },
    });
  };

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Header */}
      <header className="bg-background border-b sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <Scissors className="w-6 h-6" />
            <span className="text-xl font-bold">StyleSync</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              <span>{user?.name}</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout} disabled={logoutMutation.isPending}>
              <LogOut className="w-4 h-4 mr-1" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Welcome, {user?.name}!</h1>
          <p className="text-muted-foreground mt-1">Discover and book from Haveri's best salons.</p>
        </div>

        {/* Salons list */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Salons in Haveri</h2>
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map(i => (
                <div key={i} className="h-48 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : salons && salons.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {salons.map(salon => (
                <Card key={salon.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-base">{salon.name}</CardTitle>
                        {salon.description && (
                          <CardDescription className="mt-1 text-xs">{salon.description}</CardDescription>
                        )}
                      </div>
                      <Badge variant={salon.isActive ? "default" : "secondary"} className="shrink-0 ml-2">
                        {salon.isActive ? "Open" : "Closed"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{salon.address}</span>
                    </div>
                    {salon.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{salon.phone}</span>
                      </div>
                    )}
                    {salon.rating && (
                      <div className="flex items-center gap-1 text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="font-medium">{salon.rating}</span>
                        {salon.reviewCount && (
                          <span className="text-muted-foreground font-normal">({salon.reviewCount} reviews)</span>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No salons available yet.</p>
          )}
        </div>
      </main>
    </div>
  );
}
