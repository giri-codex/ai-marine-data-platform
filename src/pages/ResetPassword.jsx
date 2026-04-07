import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { resetPassword } from "@/services/auth";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(token, password);
      if (!res.success) {
        toast.error(res.error || "Reset failed");
      } else {
        toast.success("Password reset successful. Please login.");
        navigate("/");
      }
    } catch (error) {
      toast.error("Reset failed: " + (error.message || "unknown"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1a2e] to-[#0f2b4a] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl">
        <h2 className="text-2xl font-bold text-foreground mb-4">Reset Password</h2>
        <form onSubmit={handleReset} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="token">Reset Token</Label>
            <Input id="token" value={token} onChange={(e) => setToken(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input id="newPassword" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-[#00ffff] hover:opacity-90 transition-opacity text-white font-semibold py-4">
            {loading ? "Resetting..." : "Reset Password"}
          </Button>
        </form>
        <div className="mt-4 text-sm text-primary">
          <button className="font-semibold underline" onClick={() => navigate('/')}>Back to sign in</button>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
