import { useListSalons, useUpdateSalon, getListSalonsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Check, X } from "lucide-react";
import { format } from "date-fns";

export default function AdminSalons() {
  const { data: salons, isLoading } = useListSalons();
  const updateSalonMutation = useUpdateSalon();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  if (isLoading) {
    return <div className="p-8">Loading salons...</div>;
  }

  const handleToggleStatus = (id: number, currentStatus: boolean) => {
    updateSalonMutation.mutate(
      { id, data: { isActive: !currentStatus } },
      {
        onSuccess: () => {
          toast({ title: `Salon ${!currentStatus ? 'activated' : 'deactivated'} successfully` });
          queryClient.invalidateQueries({ queryKey: getListSalonsQueryKey() });
        },
        onError: () => {
          toast({ title: "Failed to update salon status", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Salons</h1>
        <p className="text-muted-foreground mt-1">Manage all registered salons on the platform.</p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Salon</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salons?.map((salon) => (
                <TableRow key={salon.id}>
                  <TableCell>
                    <div className="font-medium">{salon.name}</div>
                    <div className="text-xs text-muted-foreground truncate w-48">{salon.address}</div>
                  </TableCell>
                  <TableCell>{salon.ownerName || "Unknown"}</TableCell>
                  <TableCell>{salon.phone || "-"}</TableCell>
                  <TableCell>{format(new Date(salon.createdAt), "MMM d, yyyy")}</TableCell>
                  <TableCell>
                    <Badge variant={salon.isActive ? "default" : "secondary"}>
                      {salon.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      variant={salon.isActive ? "outline" : "default"}
                      onClick={() => handleToggleStatus(salon.id, salon.isActive)}
                      disabled={updateSalonMutation.isPending}
                    >
                      {salon.isActive ? (
                        <><X className="w-4 h-4 mr-1" /> Deactivate</>
                      ) : (
                        <><Check className="w-4 h-4 mr-1" /> Activate</>
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(!salons || salons.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No salons found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}