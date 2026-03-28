import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Check, X, FileText, Clock, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";

const Leaves = () => {
  const { employees, leaves, addLeave, updateLeaveStatus, currentUser } = useApp();
  const isAdmin = currentUser?.role === "admin";
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ employeeId: currentUser?.id || "", type: "casual" as const, startDate: "", endDate: "", reason: "" });

  const displayLeaves = isAdmin ? leaves : leaves.filter((l) => l.employeeId === currentUser?.id);
  const pendingCount = displayLeaves.filter(l => l.status === "pending").length;
  const approvedCount = displayLeaves.filter(l => l.status === "approved").length;
  const rejectedCount = displayLeaves.filter(l => l.status === "rejected").length;

  const statusColor = (s: string) => {
    switch (s) {
      case "approved": return "default";
      case "rejected": return "destructive";
      default: return "secondary";
    }
  };

  const handleSubmit = async () => {
    if (!form.startDate || !form.endDate || !form.reason) return;
    await addLeave({ ...form, employeeId: currentUser?.id || "" });
    setDialogOpen(false);
    setForm({ employeeId: currentUser?.id || "", type: "casual", startDate: "", endDate: "", reason: "" });
  };

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").toUpperCase();

  const summaryStats = [
    { label: "Pending", value: pendingCount, icon: Clock, color: "bg-warning/10 text-warning" },
    { label: "Approved", value: approvedCount, icon: CheckCircle2, color: "bg-success/10 text-success" },
    { label: "Rejected", value: rejectedCount, icon: XCircle, color: "bg-destructive/10 text-destructive" },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Leave Management</h1>
          <p className="page-subtitle">{isAdmin ? "Review and manage leave requests" : "Your leave requests"}</p>
        </div>
        {!isAdmin && (
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Request Leave
          </Button>
        )}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {summaryStats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold font-display">{stat.value}</p>
                  <p className="text-xs text-muted-foreground font-medium">{stat.label}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    {isAdmin && <TableHead>Employee</TableHead>}
                    <TableHead>Type</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead className="hidden md:table-cell">Reason</TableHead>
                    <TableHead>Status</TableHead>
                    {isAdmin && <TableHead className="text-right">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayLeaves.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={isAdmin ? 6 : 4} className="text-center py-12">
                        <div className="flex flex-col items-center text-muted-foreground">
                          <FileText className="w-10 h-10 mb-3 opacity-30" />
                          <p className="text-sm font-medium">No leave requests</p>
                          <p className="text-xs mt-1">{isAdmin ? "No requests to review" : "Submit a new leave request"}</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayLeaves.map((leave) => {
                      const emp = employees.find((e) => e.id === leave.employeeId);
                      return (
                        <TableRow key={leave.id} className="group">
                          {isAdmin && (
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                                    {emp ? getInitials(emp.name) : "?"}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="font-medium text-sm">{emp?.name}</span>
                              </div>
                            </TableCell>
                          )}
                          <TableCell>
                            <Badge variant="outline" className="capitalize text-xs">{leave.type}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div>
                              <p className="font-medium">{leave.startDate}</p>
                              <p className="text-xs text-muted-foreground">to {leave.endDate}</p>
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell max-w-[200px]">
                            <p className="text-sm text-muted-foreground truncate">{leave.reason}</p>
                          </TableCell>
                          <TableCell>
                            <Badge variant={statusColor(leave.status) as any} className="capitalize text-xs">{leave.status}</Badge>
                          </TableCell>
                          {isAdmin && (
                            <TableCell className="text-right">
                              {leave.status === "pending" && (
                                <div className="flex justify-end gap-1">
                                  <Button size="sm" variant="ghost" className="h-8 gap-1 text-success hover:text-success hover:bg-success/10" onClick={() => updateLeaveStatus(leave.id, "approved")}>
                                    <Check className="w-3.5 h-3.5" /> Approve
                                  </Button>
                                  <Button size="sm" variant="ghost" className="h-8 gap-1 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => updateLeaveStatus(leave.id, "rejected")}>
                                    <X className="w-3.5 h-3.5" /> Reject
                                  </Button>
                                </div>
                              )}
                            </TableCell>
                          )}
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle className="font-display text-lg">Request Leave</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Leave Type</Label>
              <Select value={form.type} onValueChange={(v: any) => setForm({ ...form, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="sick">Sick</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-xs font-medium">Start Date</Label><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
              <div className="space-y-2"><Label className="text-xs font-medium">End Date</Label><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Reason</Label>
              <Textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Describe your reason for leave..." className="min-h-[80px]" />
            </div>
            <Button onClick={handleSubmit} className="w-full h-10 font-semibold">Submit Request</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Leaves;
