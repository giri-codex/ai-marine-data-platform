import { Waves, LayoutDashboard, TrendingUp, Box, Brain, Upload, Database, Map, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { NavLink } from "@/components/NavLink";

export const AdminSidebar = () => {
  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin" },
    { icon: TrendingUp, label: "Dynamic Analytics", path: "/analytics", badge: "NEW", badgeColor: "bg-green-500" },
    { icon: Box, label: "Digital Twin", path: "/digital-twin", badge: "AI", badgeColor: "bg-purple-500" },
    { icon: Brain, label: "ML Predictions", path: "/ml-predictions", badge: "ML", badgeColor: "bg-green-500" },
   
    { icon: Upload, label: "Upload", path: "/enhanced-upload", badge: "AI", badgeColor: "bg-purple-500" },
    { icon: Database, label: "Data Explorer", path: "/data-explorer", badge: "NEW", badgeColor: "bg-purple-500" },
    { icon: Map, label: "Marine Map", path: "/marine-map", badge: "NEW", badgeColor: "bg-green-500" },
  ];

  return (
    <aside className="w-64 bg-card/80 backdrop-blur-xl border-r border-border flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full border-3 border-primary flex items-center justify-center bg-primary/20">
            <Waves className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Oceanus</h2>
            <p className="text-xs text-muted-foreground">Marine Data Platform</p>
          </div>
        </div>

        {/* Admin User Profile */}
        <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              AU
            </div>
            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-card"></div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">Admin User</p>
            <Badge className="bg-primary text-white text-xs">Admin</Badge>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
            activeClassName="bg-primary/10 text-primary"
          >
            <item.icon className="w-5 h-5" />
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <Badge className={`${item.badgeColor} text-white text-xs`}>
                {item.badge}
              </Badge>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};
