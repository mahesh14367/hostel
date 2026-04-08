'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface RoomOccupancyData {
  room_type: string;
  total_beds: number;
  occupied_beds: number;
  available_beds: number;
  occupancy_rate: string;
}

interface OccupancyData {
  name: string;
  value: number;
  color: string;
  count: number;
}

interface OccupancyChartProps {
  data: RoomOccupancyData[];
  title?: string;
  description?: string;
}

const ROOM_COLORS = {
  'Single': '#3b82f6',
  'Double': '#10b981', 
  'Triple': '#f59e0b',
  'Quad': '#ef4444',
  'Deluxe': '#8b5cf6',
};

export function OccupancyChart({ data, title = "Occupancy Rate", description }: OccupancyChartProps) {
  // Transform room occupancy data to chart format
  const chartData: OccupancyData[] = data.map(room => ({
    name: room.room_type,
    value: parseFloat(room.occupancy_rate),
    color: ROOM_COLORS[room.room_type as keyof typeof ROOM_COLORS] || '#6b7280',
    count: room.occupied_beds
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const roomData = data.find(r => r.room_type === payload[0].name);
      return (
        <div className="bg-card p-3 border border-border rounded-lg shadow-lg backdrop-blur-sm">
          <p className="text-sm font-medium text-foreground">{`${payload[0].name}: ${payload[0].value}%`}</p>
          <p className="text-xs text-muted-foreground">{`${roomData?.occupied_beds} of ${roomData?.total_beds} beds occupied`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="relative overflow-hidden border-0">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
      
      {/* Decorative accent */}
      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
      
      <CardHeader className="relative z-10">
        <CardTitle className="text-foreground">{title}</CardTitle>
        {description && <CardDescription className="text-muted-foreground">{description}</CardDescription>}
      </CardHeader>
      <CardContent className="relative z-10">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${value}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
