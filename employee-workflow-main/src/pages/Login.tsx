import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Building2, AlertCircle, Mail, Lock } from "lucide-react";
import { motion } from "framer-motion";

const Login = () => {
  const { login } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Please enter your email");
      return;
    }
    setSubmitting(true);
    const success = await login(email, password);
    setSubmitting(false);
    if (!success) setError("Invalid credentials. Try the demo accounts below.");
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-primary via-primary/90 to-primary/70 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-primary-foreground rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary-foreground rounded-full blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-11 h-11 rounded-xl bg-primary-foreground/20 backdrop-blur flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-primary-foreground font-display">WorkFlow</span>
          </div>
          <h1 className="text-4xl font-bold text-primary-foreground font-display leading-tight mb-4">
            Manage your<br />workforce with<br />confidence
          </h1>
          <p className="text-primary-foreground/70 text-lg max-w-md">
            Streamline HR operations, track attendance, and manage leave requests — all in one powerful platform.
          </p>
        </div>
        <div className="relative">
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {["SJ", "MC", "ED"].map((initials, i) => (
                <div key={i} className="w-9 h-9 rounded-full bg-primary-foreground/20 backdrop-blur border-2 border-primary-foreground/30 flex items-center justify-center text-xs font-semibold text-primary-foreground">
                  {initials}
                </div>
              ))}
            </div>
            <p className="text-sm text-primary-foreground/60">Trusted by 500+ companies worldwide</p>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-[420px]"
        >
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary mb-4">
              <Building2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold font-display text-foreground">WorkFlow</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold font-display text-foreground">Welcome back</h2>
            <p className="text-muted-foreground mt-1 text-sm">Enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="email" type="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9 h-11" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-9 h-11" />
              </div>
            </div>
            <Button type="submit" className="w-full h-11 font-semibold text-sm" disabled={submitting}>{submitting ? "Signing in..." : "Sign In"}</Button>
          </form>

          <div className="mt-8 p-4 rounded-xl bg-muted/50 border border-border/50">
            <p className="text-xs font-semibold text-foreground mb-2 uppercase tracking-wider">Demo Credentials</p>
            <div className="space-y-1.5 text-sm">
              <p className="text-muted-foreground">Admin: <span className="text-foreground font-medium">sarah@company.com</span></p>
              <p className="text-muted-foreground">Employee: <span className="text-foreground font-medium">michael@company.com</span></p>
              <p className="text-xs text-muted-foreground mt-2">Any password works for demo</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
