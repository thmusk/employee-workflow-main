import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export type UserRole = "admin" | "employee";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  avatar?: string;
  joinDate: string;
  phone: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  status: "present" | "absent" | "late" | "half-day";
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: "sick" | "casual" | "annual" | "other";
  startDate: string;
  endDate: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
  appliedOn: string;
}

interface AppContextType {
  currentUser: User | null;
  employees: User[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  addEmployee: (emp: Omit<User, "id">) => Promise<void>;
  updateEmployee: (id: string, emp: Partial<User>) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  addAttendance: (record: Omit<AttendanceRecord, "id">) => Promise<void>;
  addLeave: (leave: Omit<LeaveRequest, "id" | "status" | "appliedOn">) => Promise<void>;
  updateLeaveStatus: (id: string, status: "approved" | "rejected") => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Map DB row to app User
const mapEmployee = (row: any): User => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role as UserRole,
  department: row.department,
  position: row.position,
  avatar: row.avatar ?? undefined,
  joinDate: row.join_date,
  phone: row.phone,
});

const mapAttendance = (row: any): AttendanceRecord => ({
  id: row.id,
  employeeId: row.employee_id,
  date: row.date,
  checkIn: row.check_in,
  checkOut: row.check_out,
  status: row.status as AttendanceRecord["status"],
});

const mapLeave = (row: any): LeaveRequest => ({
  id: row.id,
  employeeId: row.employee_id,
  type: row.type as LeaveRequest["type"],
  startDate: row.start_date,
  endDate: row.end_date,
  reason: row.reason,
  status: row.status as LeaveRequest["status"],
  appliedOn: row.applied_on,
});

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<User[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = useCallback(async () => {
    const { data } = await supabase.from("employees").select("*").order("created_at");
    if (data) setEmployees(data.map(mapEmployee));
  }, []);

  const fetchAttendance = useCallback(async () => {
    const { data } = await supabase.from("attendance_records").select("*").order("created_at", { ascending: false });
    if (data) setAttendance(data.map(mapAttendance));
  }, []);

  const fetchLeaves = useCallback(async () => {
    const { data } = await supabase.from("leave_requests").select("*").order("created_at", { ascending: false });
    if (data) setLeaves(data.map(mapLeave));
  }, []);

  useEffect(() => {
    const init = async () => {
      await Promise.all([fetchEmployees(), fetchAttendance(), fetchLeaves()]);
      setLoading(false);
    };
    init();
  }, [fetchEmployees, fetchAttendance, fetchLeaves]);

  const login = async (email: string, _password: string) => {
    const { data } = await supabase.from("employees").select("*").eq("email", email).single();
    if (data) {
      setCurrentUser(mapEmployee(data));
      return true;
    }
    return false;
  };

  const logout = () => setCurrentUser(null);

  const addEmployee = async (emp: Omit<User, "id">) => {
    const { error } = await supabase.from("employees").insert({
      name: emp.name,
      email: emp.email,
      role: emp.role,
      department: emp.department,
      position: emp.position,
      phone: emp.phone,
      join_date: emp.joinDate,
      avatar: emp.avatar ?? null,
    });
    if (!error) await fetchEmployees();
  };

  const updateEmployee = async (id: string, data: Partial<User>) => {
    const mapped: any = {};
    if (data.name !== undefined) mapped.name = data.name;
    if (data.email !== undefined) mapped.email = data.email;
    if (data.role !== undefined) mapped.role = data.role;
    if (data.department !== undefined) mapped.department = data.department;
    if (data.position !== undefined) mapped.position = data.position;
    if (data.phone !== undefined) mapped.phone = data.phone;
    if (data.joinDate !== undefined) mapped.join_date = data.joinDate;
    if (data.avatar !== undefined) mapped.avatar = data.avatar;

    const { error } = await supabase.from("employees").update(mapped).eq("id", id);
    if (!error) await fetchEmployees();
  };

  const deleteEmployee = async (id: string) => {
    const { error } = await supabase.from("employees").delete().eq("id", id);
    if (!error) await fetchEmployees();
  };

  const addAttendance = async (record: Omit<AttendanceRecord, "id">) => {
    const { error } = await supabase.from("attendance_records").insert({
      employee_id: record.employeeId,
      date: record.date,
      check_in: record.checkIn,
      check_out: record.checkOut || null,
      status: record.status,
    });
    if (!error) await fetchAttendance();
  };

  const addLeave = async (leave: Omit<LeaveRequest, "id" | "status" | "appliedOn">) => {
    const today = new Date().toISOString().split("T")[0];
    const { error } = await supabase.from("leave_requests").insert({
      employee_id: leave.employeeId,
      type: leave.type,
      start_date: leave.startDate,
      end_date: leave.endDate,
      reason: leave.reason,
      status: "pending",
      applied_on: today,
    });
    if (!error) await fetchLeaves();
  };

  const updateLeaveStatus = async (id: string, status: "approved" | "rejected") => {
    const { error } = await supabase.from("leave_requests").update({ status }).eq("id", id);
    if (!error) await fetchLeaves();
  };

  return (
    <AppContext.Provider
      value={{ currentUser, employees, attendance, leaves, loading, login, logout, addEmployee, updateEmployee, deleteEmployee, addAttendance, addLeave, updateLeaveStatus }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
};
