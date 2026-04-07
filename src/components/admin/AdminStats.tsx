import { Users, Clock, Database, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const stats = [
  {
    icon: Users,
    title: "4",
    subtitle: "Total Users",
    change: "+3 this week",
    changeColor: "text-primary",
  },
  {
    icon: Clock,
    title: "2",
    subtitle: "Pending Approvals",
    change: "2 new today",
    changeColor: "text-primary",
  },
  {
    icon: Database,
    title: "1",
    subtitle: "Active Datasets",
    change: "+5 this month",
    changeColor: "text-primary",
  },
  {
    icon: Activity,
    title: "99.9%",
    subtitle: "System Health",
    change: "All systems operational",
    changeColor: "text-primary",
  },
];

export const AdminStats = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <Card
          key={index}
          className="bg-card/50 backdrop-blur-sm border-primary/30 hover:border-primary/50 transition-colors"
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-foreground">{stat.title}</p>
              <p className="text-sm text-muted-foreground">{stat.subtitle}</p>
              <p className={`text-sm ${stat.changeColor} font-medium`}>{stat.change}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
