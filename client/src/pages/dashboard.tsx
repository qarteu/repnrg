import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, TrendingDown, TrendingUp, AlertCircle, Zap, DollarSign } from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { DashboardStats, EnergyChartData } from "@shared/schema";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: chartData, isLoading: chartLoading } = useQuery<EnergyChartData[]>({
    queryKey: ["/api/dashboard/chart"],
  });

  const { data: recentAnomalies } = useQuery({
    queryKey: ["/api/anomalies/recent"],
  });

  if (statsLoading || chartLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      title: "Total Energy Consumption",
      value: stats?.totalEnergy ? `${stats.totalEnergy.toFixed(1)} kWh` : "0 kWh",
      icon: Zap,
      color: "text-chart-1",
      bgColor: "bg-chart-1/10",
      testId: "metric-total-energy",
    },
    {
      title: "Predicted Waste",
      value: stats?.predictedWaste ? `${stats.predictedWaste.toFixed(1)} kWh` : "0 kWh",
      icon: Activity,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
      testId: "metric-predicted-waste",
      trend: stats?.wastePercentage ? `${stats.wastePercentage.toFixed(1)}%` : "0%",
    },
    {
      title: "Potential Savings",
      value: stats?.potentialSavings ? `$${stats.potentialSavings.toFixed(0)}` : "$0",
      icon: DollarSign,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
      testId: "metric-potential-savings",
      trend: stats?.energyTrend === 'down' ? 'Improving' : stats?.energyTrend === 'up' ? 'Declining' : 'Stable',
      trendIcon: stats?.energyTrend === 'down' ? TrendingDown : stats?.energyTrend === 'up' ? TrendingUp : null,
    },
    {
      title: "Active Alerts",
      value: stats?.activeAlerts?.toString() || "0",
      icon: AlertCircle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      testId: "metric-active-alerts",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Energy Optimization Dashboard</h1>
        <p className="text-muted-foreground mt-2">Monitor building energy consumption and identify optimization opportunities</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          const TrendIcon = metric.trendIcon;
          return (
            <Card key={metric.title} className="hover-elevate transition-all duration-200">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </CardTitle>
                <div className={`p-2 rounded-md ${metric.bgColor}`}>
                  <Icon className={`h-4 w-4 ${metric.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-mono font-semibold" data-testid={metric.testId}>
                  {metric.value}
                </div>
                {metric.trend && (
                  <div className="flex items-center gap-1 mt-1">
                    {TrendIcon && <TrendIcon className="h-3 w-3 text-muted-foreground" />}
                    <p className="text-xs text-muted-foreground">{metric.trend}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Energy Consumption Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Energy Consumption Timeline</CardTitle>
          <p className="text-sm text-muted-foreground">Actual vs Predicted energy usage with anomaly detection</p>
        </CardHeader>
        <CardContent>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData || []}>
                <defs>
                  <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-5))" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="hsl(var(--chart-5))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis 
                  dataKey="timestamp" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="hsl(var(--chart-1))" 
                  fill="url(#colorActual)"
                  strokeWidth={2}
                  name="Actual Energy"
                />
                <Area 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="hsl(var(--chart-5))" 
                  fill="url(#colorPredicted)"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Predicted Energy"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Recent Anomalies */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Energy Waste Alerts</CardTitle>
          <p className="text-sm text-muted-foreground">Latest detected anomalies requiring attention</p>
        </CardHeader>
        <CardContent>
          {!recentAnomalies || recentAnomalies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-chart-2/10 flex items-center justify-center mb-4">
                <TrendingDown className="w-8 h-8 text-chart-2" />
              </div>
              <p className="text-sm font-medium">No anomalies detected</p>
              <p className="text-sm text-muted-foreground mt-1">Your building is operating efficiently</p>
            </div>
          ) : (
            <div className="space-y-3" data-testid="anomalies-list">
              {recentAnomalies.slice(0, 5).map((anomaly: any, index: number) => (
                <div 
                  key={index} 
                  className="flex items-start justify-between p-4 rounded-lg border border-border hover-elevate transition-all"
                  data-testid={`anomaly-item-${index}`}
                >
                  <div className="flex gap-3">
                    <div className={`mt-0.5 p-2 rounded-md ${
                      anomaly.severity === 'critical' ? 'bg-destructive/10' :
                      anomaly.severity === 'high' ? 'bg-chart-3/10' :
                      'bg-muted'
                    }`}>
                      <AlertCircle className={`h-4 w-4 ${
                        anomaly.severity === 'critical' ? 'text-destructive' :
                        anomaly.severity === 'high' ? 'text-chart-3' :
                        'text-muted-foreground'
                      }`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {anomaly.wasteAmount?.toFixed(1)} kWh waste detected
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(anomaly.timestamp).toLocaleString()} • {anomaly.severity} severity
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono font-semibold text-destructive">
                      ${anomaly.estimatedCost?.toFixed(2) || '0.00'}
                    </p>
                    <p className="text-xs text-muted-foreground">Est. cost</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
