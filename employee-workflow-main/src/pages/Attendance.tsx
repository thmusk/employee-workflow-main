import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, CalendarCheck, Clock, UserX, Timer } from "lucide-react";
import { motion } from "framer-motion";

const Attendance = () => {
  const { employees, attendance, addAttendance, currentUser } = useApp();
  const isAdmin = currentUser?.role === "admin";
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [form, setForm] = useState({ employeeId: "", checkIn: "", checkOut: "", status: "present" as const });

  const filteredRecords = attendance.filter((a) => a.date === selectedDate);
  const presentCount = filteredRecords.filter(r => r.status === "present").length;
  const lateCount = filteredRecords.filter(r => r.status === "late").length;
  const absentCount = filteredRecords.filter(r => r.status === "absent").length;

  const handleAdd = async () => {
    if (!form.employeeId || !form.checkIn) return;
    await addAttendance({ ...form, date: selectedDate });
    setDialogOpen(false);
    setForm({ employeeId: "", checkIn: "", checkOut: "", status: "present" });
  };

  const statusColor = (s: string) => {
    switch (s) {
      case "present": return "default";
      case "late": return "secondary";
      case "absent": return "destructive";
      case "half-day": return "outline";
      default: return "secondary";
    }
  };

  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").toUpperCase();

  const summaryStats = [
    { label: "Present", value: presentCount, icon: CalendarCheck, color: "bg-success/10 text-success" },
    { label: "Late", value: lateCount, icon: Clock, color: "bg-warning/10 text-warning" },
    { label: "Absent", value: absentCount, icon: UserX, color: "bg-destructive/10 text-destructive" },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Attendance</h1>
          <p className="page-subtitle">Track daily attendance records</p>
        </div>
        {isAdmin && (
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Mark Attendance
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
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <div className="space-y-1">
                <Label className="text-xs font-medium">Select Date</Label>
                <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-44 h-10" />
              </div>
              <Badge variant="secondary" className="text-xs self-end mb-1 py-1.5">
                {filteredRecords.length} record{filteredRecords.length !== 1 ? "s" : ""}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Employee</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-12">
                        <div className="flex flex-col items-center text-muted-foreground">
                          <CalendarCheck className="w-10 h-10 mb-3 opacity-30" />
                          <p className="text-sm font-medium">No records for this date</p>
                          <p className="text-xs mt-1">Select a different date or add a new record</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRecords.map((rec) => {
                      const emp = employees.find((e) => e.id === rec.employeeId);
                      return (
                        <TableRow key={rec.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                                  {emp ? getInitials(emp.name) : "?"}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium text-sm">{emp?.name || "Unknown"}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-1.5">
                              <Timer className="w-3.5 h-3.5 text-muted-foreground" />
                              {rec.checkIn || "—"}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            <div className="flex items-center gap-1.5">
                              <Timer className="w-3.5 h-3.5 text-muted-foreground" />
                              {rec.checkOut || "—"}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={statusColor(rec.status) as any} className="capitalize text-xs">{rec.status}</Badge>
                          </TableCell>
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
          <DialogHeader><DialogTitle className="font-display text-lg">Mark Attendance</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label className="text-xs font-medium">Employee</Label>
              <Select value={form.employeeId} onValueChange={(v) => setForm({ ...form, employeeId: v })}>
                <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>
                  {employees.filter((e) => e.role !== "admin").map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label className="text-xs font-medium">Check In</Label><Input type="time" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} /></div>
              <div className="space-y-2"><Label className="text-xs font-medium">Check Out</Label><Input type="time" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} /></div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium">Status</Label>
              <Select value={form.status} onValueChange={(v: any) => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="late">Late</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                  <SelectItem value="half-day">Half Day</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAdd} className="w-full h-10 font-semibold">Save Record</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Attendance;
