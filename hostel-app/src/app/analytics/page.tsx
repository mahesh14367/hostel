'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { StatsCard } from '@/components/charts/stats-card';
import { OccupancyChart } from '@/components/charts/occupancy-chart';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  CreditCard,
  Building,
  AlertTriangle,
  Download,
  RefreshCw,
  Filter
} from 'lucide-react';
import { 
  analyticsService, 
  advancedAnalyticsService 
} from '@/lib/api/services';
import { 
  ComprehensiveAnalytics, 
  OccupancyRate, 
  RevenueSummary,
  TenantDetails,
  PaymentSummary,
  RoomOccupancyAnalytics,
  ComplaintAnalytics,
  FinancialDashboard
} from '@/lib/types';
import { formatCurrency, formatDate, calculatePercentage } from '@/lib/utils';
import { toast } from 'react-hot-toast';

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'views' | 'subqueries' | 'procedures' | 'advanced'>('overview');
  
  // Overview data
  const [comprehensiveData, setComprehensiveData] = useState<ComprehensiveAnalytics | null>(null);
  const [occupancyData, setOccupancyData] = useState<OccupancyRate[]>([]);
  const [revenueData, setRevenueData] = useState<RevenueSummary[]>([]);
  
  // Views data
  const [tenantDetails, setTenantDetails] = useState<TenantDetails[]>([]);
  const [paymentSummary, setPaymentSummary] = useState<PaymentSummary[]>([]);
  const [roomOccupancy, setRoomOccupancy] = useState<RoomOccupancyAnalytics[]>([]);
  const [complaintAnalytics, setComplaintAnalytics] = useState<ComplaintAnalytics[]>([]);
  const [financialDashboard, setFinancialDashboard] = useState<FinancialDashboard | null>(null);
  
  // Advanced data
  const [aboveAverageRent, setAboveAverageRent] = useState<any[]>([]);
  const [belowAverageOccupancy, setBelowAverageOccupancy] = useState<any[]>([]);
  const [longPendingComplaints, setLongPendingComplaints] = useState<any[]>([]);
  const [paymentIssues, setPaymentIssues] = useState<any[]>([]);
  const [problematicAccounts, setProblematicAccounts] = useState<any[]>([]);
  const [revenueProjection, setRevenueProjection] = useState<any>(null);
  const [pricingStrategy, setPricingStrategy] = useState<any[]>([]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [activeTab]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      
      if (activeTab === 'overview') {
        const [comprehensive, occupancy, revenue] = await Promise.all([
          analyticsService.getComprehensive(),
          analyticsService.getOccupancyRate(),
          analyticsService.getRevenueSummary(),
        ]);
        setComprehensiveData(comprehensive.data);
        setOccupancyData(occupancy.data);
        setRevenueData(revenue.data);
      } else if (activeTab === 'views') {
        const [tenants, payments, rooms, complaints, financial] = await Promise.all([
          advancedAnalyticsService.getTenantDetails(),
          advancedAnalyticsService.getPaymentSummary(),
          advancedAnalyticsService.getRoomOccupancy(),
          advancedAnalyticsService.getComplaintAnalytics(),
          advancedAnalyticsService.getFinancialDashboard(),
        ]);
        setTenantDetails(Array.isArray(tenants.data) ? tenants.data : [tenants.data]);
        setPaymentSummary(payments.data);
        setRoomOccupancy(rooms.data);
        setComplaintAnalytics(complaints.data);
        setFinancialDashboard(financial.data);
      } else if (activeTab === 'subqueries') {
        const [aboveRent, belowOccupancy, longComplaints, issues] = await Promise.all([
          advancedAnalyticsService.getAboveAverageRent(),
          advancedAnalyticsService.getBelowAverageOccupancy(),
          advancedAnalyticsService.getLongPendingComplaints(),
          advancedAnalyticsService.getPaymentIssues(),
        ]);
        setAboveAverageRent(aboveRent.data);
        setBelowAverageOccupancy(belowOccupancy.data);
        setLongPendingComplaints(longComplaints.data);
        setPaymentIssues(issues.data);
      } else if (activeTab === 'advanced') {
        const [problems, projection, pricing] = await Promise.all([
          advancedAnalyticsService.getProblematicAccounts(),
          advancedAnalyticsService.getRevenueProjection(),
          advancedAnalyticsService.getPricingStrategy(),
        ]);
        setProblematicAccounts(problems.data);
        setRevenueProjection(projection.data);
        setPricingStrategy(pricing.data);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const exportData = (data: any[], filename: string) => {
    const csv = [
      Object.keys(data[0] || {}),
      ...data.map(item => Object.values(item))
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'views', label: 'Database Views', icon: Building },
    { id: 'subqueries', label: 'Subqueries', icon: Filter },
    { id: 'procedures', label: 'Procedures', icon: RefreshCw },
    { id: 'advanced', label: 'Business Intelligence', icon: TrendingUp },
  ];

  const renderOverviewTab = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(comprehensiveData?.total_revenue || 0)}
          description="Lifetime revenue"
          icon={CreditCard}
          trend={{ value: 15, direction: 'up' }}
        />
        <StatsCard
          title="Occupancy Rate"
          value={`${typeof comprehensiveData?.overall_occupancy_rate === 'number' ? comprehensiveData.overall_occupancy_rate : 0}%`}
          description="Current occupancy"
          icon={Building}
          trend={{ value: 5, direction: 'up' }}
        />
        <StatsCard
          title="Active Tenants"
          value={comprehensiveData?.total_tenants || 0}
          description="Current residents"
          icon={Users}
          trend={{ value: 8, direction: 'up' }}
        />
        <StatsCard
          title="Pending Issues"
          value={comprehensiveData?.pending_complaints || 0}
          description="Active complaints"
          icon={AlertTriangle}
          trend={{ value: -2, direction: 'down' }}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <OccupancyChart
          data={occupancyData.map(item => ({
            room_type: item.room_type,
            total_beds: item.total_beds,
            occupied_beds: item.occupied_beds,
            available_beds: item.available_beds,
            occupancy_rate: item.occupancy_rate,
          }))}
          description="Occupancy rate by room type"
        />
        <RevenueChart
          data={revenueData.slice(-6).map(item => ({
            month: new Date(item.month).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            completed: item.completed_amount,
            pending: item.pending_amount,
            total: item.total_amount,
          }))}
          description="Monthly revenue breakdown"
        />
      </div>
    </div>
  );

  const renderViewsTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Tenant Details View */}
        <Card className="relative overflow-hidden border-0">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
          
          {/* Decorative accent */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
          
          <CardHeader className="relative z-10">
            <div className="flex items-center justify-between">
              <CardTitle className="text-foreground">Tenant Details</CardTitle>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => exportData(tenantDetails, 'tenant-details.csv')}
                className="bg-white/60 dark:bg-blue-800/40 backdrop-blur-sm border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-800/60"
              >
                <Download className="h-4 w-4 text-blue-600 dark:text-blue-300" />
              </Button>
            </div>
            <CardDescription className="text-muted-foreground">Comprehensive tenant information</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="max-h-64 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Rent</TableHead>
                    <TableHead>Payments</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tenantDetails.slice(0, 5).map((tenant) => (
                    <TableRow key={tenant.tenant_id}>
                      <TableCell className="font-medium text-foreground">{tenant.name}</TableCell>
                      <TableCell className="text-foreground">{tenant.room_type}</TableCell>
                      <TableCell className="text-foreground">{formatCurrency(tenant.rent)}</TableCell>
                      <TableCell className="text-foreground">{tenant.total_payments}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Financial Dashboard View */}
        <Card className="relative overflow-hidden border-0">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
          
          {/* Decorative accent */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
          
          <CardHeader className="relative z-10">
            <CardTitle className="text-foreground">Financial Dashboard</CardTitle>
            <CardDescription className="text-muted-foreground">Key financial metrics</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {financialDashboard && (
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-foreground">Total Revenue:</span>
                  <span className="font-bold text-foreground">{formatCurrency(financialDashboard.total_revenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground">Monthly Revenue:</span>
                  <span className="font-bold text-foreground">{formatCurrency(financialDashboard.monthly_revenue)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground">Occupancy Rate:</span>
                  <span className="font-bold text-foreground">{financialDashboard.occupancy_rate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground">Average Rent:</span>
                  <span className="font-bold text-foreground">{formatCurrency(financialDashboard.average_rent)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground">Revenue Growth:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">+{financialDashboard.revenue_growth}%</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderSubqueriesTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Above Average Rent */}
        <Card className="relative overflow-hidden border-0">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
          
          {/* Decorative accent */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
          
          <CardHeader className="relative z-10">
            <CardTitle className="text-foreground">Tenants with Above Average Rent</CardTitle>
            <CardDescription className="text-muted-foreground">Tenants paying more than average rent</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="max-h-64 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Room Type</TableHead>
                    <TableHead>Rent</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {aboveAverageRent.slice(0, 5).map((tenant, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium text-foreground">{tenant.name}</TableCell>
                      <TableCell className="text-foreground">{tenant.room_type}</TableCell>
                      <TableCell className="text-foreground">{formatCurrency(tenant.rent)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Payment Issues */}
        <Card className="relative overflow-hidden border-0">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
          
          {/* Decorative accent */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
          
          <CardHeader className="relative z-10">
            <CardTitle className="text-foreground">Tenants with Payment Issues</CardTitle>
            <CardDescription className="text-muted-foreground">Tenants with pending or failed payments</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="max-h-64 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Pending</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentIssues.slice(0, 5).map((tenant, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium text-foreground">{tenant.name}</TableCell>
                      <TableCell className="text-foreground">{formatCurrency(tenant.pending_amount)}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          tenant.status === 'critical' 
                            ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' 
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                        }`}>
                          {tenant.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderProceduresTab = () => (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-0">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
        
        {/* Decorative accent */}
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
        
        <CardHeader className="relative z-10">
          <CardTitle className="text-foreground">Stored Procedures</CardTitle>
          <CardDescription className="text-muted-foreground">Execute database stored procedures</CardDescription>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              onClick={async () => {
                try {
                  await advancedAnalyticsService.processRent({ month: 'January', year: 2024 });
                  toast.success('Monthly rent processed successfully');
                } catch (error: any) {
                  toast.error(error.message);
                }
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Process Monthly Rent
            </Button>
            <Button 
              variant="outline"
              onClick={async () => {
                try {
                  await advancedAnalyticsService.processPayments();
                  toast.success('Payments processed successfully');
                } catch (error: any) {
                  toast.error(error.message);
                }
              }}
              className="bg-white/60 dark:bg-blue-800/40 backdrop-blur-sm border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-800/60"
            >
              Process Pending Payments
            </Button>
            <Button 
              variant="outline"
              onClick={async () => {
                try {
                  await advancedAnalyticsService.updateRoomStatus({ room_ids: [1, 2, 3], status: 'maintenance' });
                  toast.success('Room status updated successfully');
                } catch (error: any) {
                  toast.error(error.message);
                }
              }}
              className="bg-white/60 dark:bg-blue-800/40 backdrop-blur-sm border-blue-200 dark:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-800/60"
            >
              Update Room Status
            </Button>
          </div>\n        </CardContent>\n      </Card>
    </div>
  );

  const renderAdvancedTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Problematic Accounts */}
        <Card className="relative overflow-hidden border-0">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
          
          {/* Decorative accent */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
          
          <CardHeader className="relative z-10">
            <CardTitle className="text-foreground">Problematic Accounts</CardTitle>
            <CardDescription className="text-muted-foreground">Tenants requiring attention</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
          <CardHeader>
            <CardTitle>Problematic Accounts</CardTitle>
            <CardDescription>Tenants requiring attention</CardDescription>
          </CardHeader>
            <div className="max-h-64 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Issues</TableHead>
                    <TableHead>Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {problematicAccounts.slice(0, 5).map((account, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium text-foreground">{account.name}</TableCell>
                      <TableCell className="text-foreground">{account.issue_count}</TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          account.risk_score > 80 ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' : 
                          account.risk_score > 60 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' : 
                          'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                        }`}>
                          {account.risk_score}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Projection */}
        <Card className="relative overflow-hidden border-0">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/30" />
          
          {/* Decorative accent */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-200/50 to-transparent rounded-bl-full" />
          
          <CardHeader className="relative z-10">
            <CardTitle className="text-foreground">Revenue Projection</CardTitle>
            <CardDescription className="text-muted-foreground">Next 6 months forecast</CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {revenueProjection && (
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-foreground">Current Month:</span>
                  <span className="font-bold text-foreground">{formatCurrency(revenueProjection.current_month)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground">Projected Next Month:</span>
                  <span className="font-bold text-foreground">{formatCurrency(revenueProjection.next_month)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground">Quarterly Projection:</span>
                  <span className="font-bold text-foreground">{formatCurrency(revenueProjection.quarterly_projection)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground">Growth Rate:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">+{revenueProjection.growth_rate}%</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return renderOverviewTab();
      case 'views': return renderViewsTab();
      case 'subqueries': return renderSubqueriesTab();
      case 'procedures': return renderProceduresTab();
      case 'advanced': return renderAdvancedTab();
      default: return renderOverviewTab();
    }
  };

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Advanced Analytics</h1>
            <p className="text-muted-foreground mt-2">Comprehensive insights and business intelligence</p>
          </div>
          <Button onClick={fetchAnalyticsData} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
        </div>

        {/* Tabs */}
        <div className="border-b border-border">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
                  }`}
                >
                  <Icon className="mr-2 h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="mt-6">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <LoadingSpinner size="lg" />
            </div>
          ) : (
            renderContent()
          )}
        </div>
      </div>
    </MainLayout>
  );
}
