import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, TrendingUp, Calendar, Filter } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import type { Anomaly } from "@shared/schema";

export default function Anomalies() {
  const [severityFilter, setSeverityFilter] = useState<string | null>(null);

  const { data: anomalies, isLoading } = useQuery<Anomaly[]>({
    queryKey: ["/api/anomalies"],
  });

  const filteredAnomalies = anomalies?.filter(a => 
    !severityFilter || a.severity === severityFilter
  );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getSeverityBgColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-destructive/10';
      case 'high': return 'bg-chart-3/10';
      case 'medium': return 'bg-chart-4/10';
      case 'low': return 'bg-muted';
      default: return 'bg-muted';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Loading anomalies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Energy Waste Anomalies</h1>
          <p className="text-muted-foreground mt-2">Detected instances where energy consumption exceeded predictions</p>
        </div>
        <Button variant="outline" size="sm" data-testid="button-filter">
          <Filter className="w-4 h-4 mr-2" />
          Filters
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {['critical', 'high', 'medium', 'low'].map((severity) => {
          const count = anomalies?.filter(a => a.severity === severity).length || 0;
          return (
            <Button
              key={severity}
              variant={severityFilter === severity ? "default" : "outline"}
              className="h-auto py-4 px-4 flex-col items-start hover-elevate active-elevate-2"
              onClick={() => setSeverityFilter(severityFilter === severity ? null : severity)}
              data-testid={`filter-${severity}`}
            >
              <div className="text-2xl font-mono font-semibold">{count}</div>
              <div className="text-xs capitalize mt-1 opacity-80">{severity} Severity</div>
            </Button>
          );
        })}
      </div>

      {/* Anomaly Timeline */}
      {filteredAnomalies && filteredAnomalies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Anomaly Timeline</CardTitle>
            <p className="text-sm text-muted-foreground">Visual representation of waste events over time</p>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={filteredAnomalies.map(a => ({
                  timestamp: new Date(a.timestamp).toLocaleDateString(),
                  waste: a.wasteAmount,
                  actual: a.actualEnergy,
                  predicted: a.predictedEnergy,
                }))}>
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
                  <Line 
                    type="monotone" 
                    dataKey="waste" 
                    stroke="hsl(var(--destructive))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--destructive))', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Anomaly List */}
      <Card>
        <CardHeader>
          <CardTitle>Detected Anomalies</CardTitle>
          <p className="text-sm text-muted-foreground">
            {filteredAnomalies?.length || 0} anomalies found
            {severityFilter && ` (filtered by ${severityFilter} severity)`}
          </p>
        </CardHeader>
        <CardContent>
          {!filteredAnomalies || filteredAnomalies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-chart-2/10 flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-chart-2" />
              </div>
              <p className="text-sm font-medium">No anomalies detected</p>
              <p className="text-sm text-muted-foreground mt-1">
                {severityFilter ? 'Try adjusting your filters' : 'Your building is operating efficiently'}
              </p>
            </div>
          ) : (
            <div className="space-y-4" data-testid="anomalies-list">
              {filteredAnomalies.map((anomaly) => (
                <div
                  key={anomaly.id}
                  className="border border-border rounded-lg p-6 hover-elevate transition-all"
                  data-testid={`anomaly-${anomaly.id}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${getSeverityBgColor(anomaly.severity)}`}>
                        <AlertTriangle className={`w-6 h-6 ${
                          anomaly.severity === 'critical' ? 'text-destructive' :
                          anomaly.severity === 'high' ? 'text-chart-3' :
                          'text-muted-foreground'
                        }`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">
                            {anomaly.wasteAmount.toFixed(1)} kWh Waste Detected
                          </h3>
                          <Badge variant={getSeverityColor(anomaly.severity)}>
                            {anomaly.severity}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(anomaly.timestamp).toLocaleString()}
                          </span>
                          <span>•</span>
                          <span>
                            Actual: {anomaly.actualEnergy.toFixed(1)} kWh
                          </span>
                          <span>•</span>
                          <span>
                            Predicted: {anomaly.predictedEnergy.toFixed(1)} kWh
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-mono font-semibold text-destructive">
                        ${anomaly.estimatedCost?.toFixed(2) || '0.00'}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Estimated cost</p>
                    </div>
                  </div>

                  {/* Mini chart showing the spike */}
                  <div className="h-[100px] mt-4 bg-muted/30 rounded-md p-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={[
                        { name: 'T-2', predicted: anomaly.predictedEnergy * 0.95, actual: anomaly.actualEnergy * 0.9 },
                        { name: 'T-1', predicted: anomaly.predictedEnergy * 0.98, actual: anomaly.actualEnergy * 0.95 },
                        { name: 'Event', predicted: anomaly.predictedEnergy, actual: anomaly.actualEnergy },
                        { name: 'T+1', predicted: anomaly.predictedEnergy * 0.98, actual: anomaly.actualEnergy * 0.85 },
                      ]}>
                        <XAxis dataKey="name" fontSize={10} stroke="hsl(var(--muted-foreground))" />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: "hsl(var(--popover))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "6px",
                            fontSize: "12px",
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="predicted" 
                          stroke="hsl(var(--chart-5))" 
                          strokeWidth={2}
                          strokeDasharray="5 5"
                          dot={false}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="actual" 
                          stroke="hsl(var(--destructive))" 
                          strokeWidth={2}
                          dot={{ r: 3 }}
                        />
                        <ReferenceLine 
                          x="Event" 
                          stroke="hsl(var(--destructive))" 
                          strokeDasharray="3 3" 
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      Mark Resolved
                    </Button>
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
