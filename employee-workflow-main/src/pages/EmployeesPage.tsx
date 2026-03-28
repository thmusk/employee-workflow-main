import { useApp } from "@/context/AppContext";
import Login from "@/pages/Login";
import Employees from "@/pages/Employees";
import { AppLayout } from "@/components/AppLayout";

const EmployeesPage = () => {
  const { currentUser } = useApp();
  if (!currentUser) return <Login />;
  return <AppLayout><Employees /></AppLayout>;
};

export default EmployeesPage;
