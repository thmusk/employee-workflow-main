import { useApp } from "@/context/AppContext";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import { AppLayout } from "@/components/AppLayout";

const Index = () => {
  const { currentUser } = useApp();
  if (!currentUser) return <Login />;
  return <AppLayout><Dashboard /></AppLayout>;
};

export default Index;
