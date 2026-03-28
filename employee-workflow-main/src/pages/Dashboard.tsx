import { useApp } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CalendarCheck, FileText, Clock, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const Dashboard = () => {
  const { employees, attendance, leaves, currentUser } = useApp();
  const today = new Date().toISOString().split("T")[0];
  const todayAttendance = attendance.filter((a) => a.date === today);
  const present = todayAttendance.filter((a) => a.status === "present" || a.status === "late").length;
  const totalNonAdmin = employees.length - 1;
  const attendanceRate = totalNonAdmin > 0 ? Math.round((present / totalNonAdmin) * 100) : 0;
  const pendingLeaves = leaves.filter((l) => l.status === "pending").length;
  const approvedLeaves = leaves.filter((l) => l.status === "approved").length;

  const stats = [
    { title: "Total Employees", value: employees.length, icon: Users, trend: "+2 this month", trendUp: true, color: "from-primary to-primary/80", iconBg: "bg-primary/10 text-primary" },
    { title: "Present Today", value: `${present}/${totalNonAdmin}`, icon: CalendarCheck, trend: `${attendanceRate}% rate`, trendUp: attendanceRate >= 80, color: "from-success to-success/80", iconBg: "bg-success/10 text-success" },
    { title: "Pending Leaves", value: pendingLeaves, icon: Clock, trend: "Needs review", trendUp: false, color: "from-warning to-warning/80", iconBg: "bg-warning/10 text-warning" },
    { title: "Approved Leaves", value: approvedLeaves, icon: FileText, trend: "This quarter", trendUp: true, color: "from-info to-info/80", iconBg: "bg-info/10 text-info" },
  ];

  const recentLeaves = leaves.slice(0, 5);
  const getInitials = (name: string) => name.split(" ").map(n => n[0]).join("").toUpperCase();

  return (
    <div className="max-w-7xl mx-auto">
      <div className="page-header">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="page-title text-3xl">Welcome back, {currentUser?.name?.split(" ")[0]} 👋</h1>
          <p className="page-subtitle">Here's an overview of your organization today</p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6 mb-8">
        {stats.map((stat, i) => (
          <motion.div key={stat.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.4 }}>
            <Card className="stat-card group overflow-hidden relative">
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-[0.03] transition-opacity duration-300`} />
              <div className="flex items-start justify-between relative">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold font-display">{stat.value}</p>
                  <div className="flex items-center gap-1 pt-1">
                    {stat.trendUp ? (
                      <ArrowUpRight className="w-3.5 h-3.5 text-success" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5 text-warning" />
                    )}
                    <span className={`text-xs font-medium ${stat.trendUp ? "text-success" : "text-warning"}`}>
                      {stat.trend}
                    </span>
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg} transition-transform group-hover:scale-110`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Attendance Progress */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold font-display text-foreground">Today's Attendance Rate</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{present} out of {totalNonAdmin} employees present</p>
              </div>
              <span className="text-2xl font-bold font-display text-primary">{attendanceRate}%</span>
            </div>
            <Progress value={attendanceRate} className="h-2" />
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-display">Today's Attendance</CardTitle>
                <Badge variant="secondary" className="text-xs">{todayAttendance.length} records</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {todayAttendance.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <CalendarCheck className="w-10 h-10 mb-3 opacity-30" />
                  <p className="text-sm">No attendance records yet</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {todayAttendance.map((rec) => {
                    const emp = employees.find((e) => e.id === rec.employeeId);
                    return (
                      <div key={rec.id} className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                            {emp ? getInitials(emp.name) : "?"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{emp?.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {rec.checkIn ? `${rec.checkIn}` : "Not checked in"}
                            {rec.checkOut ? ` — ${rec.checkOut}` : ""}
                          </p>
                        </div>
                        <Badge
                          variant={rec.status === "present" ? "default" : rec.status === "late" ? "secondary" : "destructive"}
                          className="capitalize text-xs shrink-0"
                        >
                          {rec.status}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
          <Card className="h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-display">Recent Leave Requests</CardTitle>
                <Badge variant="secondary" className="text-xs">{pendingLeaves} pending</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-1">
                {recentLeaves.map((leave) => {
                  const emp = employees.find((e) => e.id === leave.employeeId);
                  return (
                    <div key={leave.id} className="flex items-center gap-3 py-3 px-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <Avatar className="h-9 w-9">
                        <AvatarFallback className="bg-accent text-accent-foreground text-xs font-semibold">
                          {emp ? getInitials(emp.name) : "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{emp?.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {leave.type} · {leave.startDate} → {leave.endDate}
                        </p>
                      </div>
                      <Badge
                        variant={leave.status === "approved" ? "default" : leave.status === "rejected" ? "destructive" : "secondary"}
                        className="capitalize text-xs shrink-0"
                      >
                        {leave.status}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
