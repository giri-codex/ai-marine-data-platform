import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { forgotPassword } from "@/services/auth";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState("");

  const handleForgot = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await forgotPassword(email);
      if (!res.success) {
        toast.error(res.error || "Failed to send reset token");
      } else {
        setResetToken(res.token || "");
        toast.success("Reset token generated. Use the token to reset password.");
      }
    } catch (error) {
      toast.error("Forgot password failed: " + (error.message || "unknown"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1a2e] to-[#0f2b4a] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl">
        <h2 className="text-2xl font-bold text-foreground mb-4">Forgot Password</h2>
        <form onSubmit={handleForgot} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary to-[#00ffff] hover:opacity-90 transition-opacity text-white font-semibold py-4">
            {loading ? "Submitting..." : "Request Reset Token"}
          </Button>
        </form>

        {resetToken && (
          <div className="mt-4 p-4 border border-dashed border-primary rounded-lg text-sm bg-primary/10">
            <p className="font-semibold mb-2">Reset Token (copy to reset password)</p>
            <code className="break-all text-xs">{resetToken}</code>
          </div>
        )}

        <div className="mt-4 text-sm text-primary">
          <button className="font-semibold underline" onClick={() => navigate('/reset')}>
            I already have a token
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
