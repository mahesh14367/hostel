'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { StatsCard } from '@/components/charts/stats-card';
import { OccupancyChart } from '@/components/charts/occupancy-chart';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Building, 
  Bed, 
  Users, 
  CreditCard, 
  MessageSquare, 
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { analyticsService, complaintService } from '@/lib/api/services';
import { ComprehensiveAnalytics, OccupancyRate, RevenueSummary } from '@/lib/types';
import { formatCurrency, calculatePercentage } from '@/lib/utils';

export default function Dashboard() {
  const [comprehensiveData, setComprehensiveData] = useState<ComprehensiveAnalytics | null>(null);
  const [occupancyData, setOccupancyData] = useState<OccupancyRate[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueSummary[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [pendingComplaints, setPendingComplaints] = useState<any[]>([]);
  const [resolvedComplaints, setResolvedComplaints] = useState<any[]>([]);
  const [inProgressComplaints, setInProgressComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [comprehensive, occupancy, revenue, Complaints] = await Promise.all([
          analyticsService.getComprehensive(),
          analyticsService.getOccupancyRate(),
          analyticsService.getRevenueSummary(),
          complaintService.getAll(),
        ]);


        setComprehensiveData(comprehensive.data);
        setOccupancyData(occupancy.data);
        setRevenueData(revenue.data);
        setComplaints(Complaints.data);
        
        // Filter complaints by status
        setPendingComplaints(Complaints.data.filter((c: any) => c.status === 'Pending'));
        setResolvedComplaints(Complaints.data.filter((c: any) => c.status === 'Resolved'));
        setInProgressComplaints(Complaints.data.filter((c: any) => c.status === 'In Progress'));

        console.log(pendingComplaints);
        console.log(resolvedComplaints);
        console.log(inProgressComplaints);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!comprehensiveData) {
    return (
      <MainLayout>
        <div className="text-center text-gray-500">No data available</div>
      </MainLayout>
    );
  }

  
  const revenueChartData = revenueData.slice(-6).map(item => ({
    month: new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    completed: item.completed_amount,
    pending: item.pending_amount,
    total: item.total_amount,
  }));

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Overview of your hostel management system</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Rooms"
            value={comprehensiveData.total_rooms}
            description={`${comprehensiveData.available_rooms} available`}
            icon={Building}
            trend={{
              value: 5,
              direction: 'up'
            }}
          />
          <StatsCard
            title="Occupancy Rate"
            value={`${typeof comprehensiveData?.overall_occupancy_rate? comprehensiveData.overall_occupancy_rate: 0}%`}
            description={`${comprehensiveData.occupied_beds} of ${comprehensiveData.total_beds} beds occupied`}
            icon={Bed}
            trend={{
              value: 2.5,
              direction: 'up'
            }}
          />
          <StatsCard
            title="Total Tenants"
            value={comprehensiveData.total_tenants}
            description={`${comprehensiveData.new_tenants_this_month} new this month`}
            icon={Users}
            trend={{
              value: 8,
              direction: 'up'
            }}
          />
          <StatsCard
            title="Total Revenue"
            value={formatCurrency(comprehensiveData.total_revenue)}
            description={`${formatCurrency(comprehensiveData.pending_revenue)} pending`}
            icon={CreditCard}
            trend={{
              value: 12,
              direction: 'up'
            }}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <OccupancyChart
            data={occupancyData}
            description="Occupancy rate by room type"
          />
          <RevenueChart
            data={revenueChartData}
            description="Monthly revenue breakdown"
          />
        </div>

        {/* Quick Actions and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <Card className="relative overflow-hidden border-0">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
            
            {/* Decorative accent */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
            
            <CardHeader className="relative z-10">
              <CardTitle className="text-foreground">Quick Actions</CardTitle>
              <CardDescription className="text-muted-foreground">Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10 space-y-3">
              <Button variant="outline" className="w-full justify-start bg-white/60 dark:bg-blue-800/40 backdrop-blur-sm border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-800/60">
                <Users className="mr-2 h-4 w-4 text-blue-600 dark:text-blue-300" />
                Add New Tenant
              </Button>
              <Button variant="outline" className="w-full justify-start bg-white/60 dark:bg-blue-800/40 backdrop-blur-sm border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-800/60">
                <CreditCard className="mr-2 h-4 w-4 text-blue-600 dark:text-blue-300" />
                Record Payment
              </Button>
              <Button variant="outline" className="w-full justify-start bg-white/60 dark:bg-blue-800/40 backdrop-blur-sm border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-800/60">
                <MessageSquare className="mr-2 h-4 w-4 text-blue-600 dark:text-blue-300" />
                View Complaints
              </Button>
              <Button variant="outline" className="w-full justify-start bg-white/60 dark:bg-blue-800/40 backdrop-blur-sm border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-800/60">
                <Building className="mr-2 h-4 w-4 text-blue-600 dark:text-blue-300" />
                Add New Room
              </Button>
            </CardContent>
          </Card>

          {/* Recent Complaints */}
          <Card className="relative overflow-hidden border-0">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
            
            {/* Decorative accent */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent [00000000-6rounded-bl-full" />
            
            <CardHeader className="relative z-10">
              <CardTitle className="text-foreground">Recent Complaints</CardTitle>
              <CardDescription className="text-muted-foreground">Latest tenant complaints</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-300 mr-2" />
                    <span className="text-sm text-foreground">{pendingComplaints[0]?.description}</span>
                  </div>
                  <Badge variant="warning">Pending</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-300 mr-2" />
                    <span className="text-sm text-foreground">{inProgressComplaints[0]?.description}</span>
                  </div>
                  <Badge variant="secondary">In Progress</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-300 mr-2" />
                    <span className="text-sm text-foreground">{resolvedComplaints[0]?.description}</span>
                  </div>
                  <Badge variant="success">Resolved</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* System Status */}
          <Card className="relative overflow-hidden border-0">
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
            
            {/* Decorative accent */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
            
            <CardHeader className="relative z-10">
              <CardTitle className="text-foreground">System Status</CardTitle>
              <CardDescription className="text-muted-foreground">Overall system health</CardDescription>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">Database Connection</span>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mr-1" />
                    <span className="text-sm text-emerald-600 dark:text-emerald-400">Healthy</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">API Status</span>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400 mr-1" />
                    <span className="text-sm text-emerald-600 dark:text-emerald-400">Online</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Pending Tasks</span>
                  <Badge variant="warning">{comprehensiveData.pending_complaints}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
