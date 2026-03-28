import { useApp } from "@/context/AppContext";
import Login from "@/pages/Login";
import Leaves from "@/pages/Leaves";
import { AppLayout } from "@/components/AppLayout";

const LeavesPage = () => {
  const { currentUser } = useApp();
  if (!currentUser) return <Login />;
  return <AppLayout><Leaves /></AppLayout>;
};

export default LeavesPage;
