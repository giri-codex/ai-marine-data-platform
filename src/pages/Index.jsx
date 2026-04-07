import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Waves, Activity, Fish, Dna } from "lucide-react";
import { toast } from "sonner";
import { loginUser, saveToken } from "@/services/auth";

const Index = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginUser(email, password);
      if (!res.success) {
        toast.error(res.error || "Invalid credentials");
        setLoading(false);
        return;
      }

      saveToken(res.token, res.data);
      toast.success("Login successful");
      navigate("/admin");
    } catch (err) {
      console.error(err);
      toast.error("Login failed: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1a2e] to-[#0f2b4a] relative overflow-hidden">
      {/* Animated wave patterns background */}
      <div className="absolute inset-0 opacity-10">
        <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="waves" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M0 50 Q 25 40, 50 50 T 100 50" stroke="white" fill="none" strokeWidth="1" />
              <path d="M0 70 Q 25 60, 50 70 T 100 70" stroke="white" fill="none" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#waves)" />
        </svg>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-16">
          <div className="w-12 h-12 rounded-full border-4 border-primary flex items-center justify-center bg-background/20">
            <Waves className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Oceanus</h1>
            <p className="text-xs text-primary">Marine Data Platform</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-7xl mx-auto">
          {/* Left content */}
          <div className="space-y-8">
            {/* Hero headline */}
            <div className="space-y-2">
              <h2 className="text-6xl md:text-7xl font-bold text-foreground leading-tight">
                Unlock the Secrets
              </h2>
              <h3 className="text-6xl md:text-7xl font-bold text-foreground leading-tight">
                of Marine
              </h3>
              <h4 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-[#00ffff] to-primary bg-clip-text text-transparent leading-tight">
                Ecosystems
              </h4>
            </div>

            {/* Subtext */}
            <p className="text-lg text-muted-foreground max-w-2xl">
              Advanced AI-powered platform for oceanographic research, fisheries analysis, and molecular biodiversity insights.
            </p>

            {/* Feature cards */}
            <div className="grid md:grid-cols-3 gap-4 pt-8">
              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-primary" />
                </div>
                <h5 className="font-semibold text-foreground">Real-time Analysis</h5>
                <p className="text-sm text-muted-foreground">Oceanographic data</p>
              </div>

              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Fish className="w-6 h-6 text-primary" />
                </div>
                <h5 className="font-semibold text-foreground">AI-Powered</h5>
                <p className="text-sm text-muted-foreground">Species Identification</p>
              </div>

              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <Dna className="w-6 h-6 text-primary" />
                </div>
                <h5 className="font-semibold text-foreground">Comprehensive</h5>
                <p className="text-sm text-muted-foreground">Biodiversity Insights</p>
              </div>
            </div>
          </div>

          {/* Login card */}
          <div className="bg-card/80 backdrop-blur-xl border border-border rounded-3xl p-8 shadow-2xl">
            <div className="space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">Welcome back</h3>
                <p className="text-muted-foreground">Sign in to your Oceanus account</p>
              </div>

              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-input border-border"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-input border-border"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked)}
                  />
                  <Label htmlFor="remember" className="text-sm font-normal cursor-pointer">
                    Remember me
                  </Label>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-primary to-[#00ffff] hover:opacity-90 transition-opacity text-white font-semibold py-6"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </Button>
              </form>

              <div className="pt-4 border-t border-border flex justify-between text-sm text-primary">
                <button onClick={() => navigate('/forgot')} className="underline hover:text-secondary">
                  Forgot password?
                </button>
                <button onClick={() => navigate('/register')} className="underline hover:text-secondary">
                  Create account
                </button>
              </div>
{/* 
              <div className="pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground mb-3">Demo Credentials:</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Admin:</span>
                    <span className="text-foreground">admin@oceanus.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Researcher:</span>
                    <span className="text-foreground">researcher@oceanus.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Policy User:</span>
                    <span className="text-foreground">policy@oceanus.com</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Guest:</span>
                    <span className="text-foreground">guest@oceanus.com</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border/50">
                    <span className="text-muted-foreground">Password:</span>
                    <span className="text-purple-400 font-mono">password</span>
                  </div>
                </div>
              </div>
*/}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
