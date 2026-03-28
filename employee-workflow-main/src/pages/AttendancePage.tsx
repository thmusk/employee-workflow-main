import { useApp } from "@/context/AppContext";
import Login from "@/pages/Login";
import Attendance from "@/pages/Attendance";
import { AppLayout } from "@/components/AppLayout";

const AttendancePage = () => {
  const { currentUser } = useApp();
  if (!currentUser) return <Login />;
  return <AppLayout><Attendance /></AppLayout>;
};

export default AttendancePage;
