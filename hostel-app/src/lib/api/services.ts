import apiClient from './client';
import {
  Room,
  Bed,
  Tenant,
  Payment,
  FoodMenu,
  Complaint,
  OccupancyRate,
  RevenueSummary,
  ComprehensiveAnalytics,
  TenantDetails,
  PaymentSummary,
  RoomOccupancyAnalytics,
  ComplaintAnalytics,
  FinancialDashboard,
  CreateRoomRequest,
  UpdateRoomRequest,
  CreateBedRequest,
  UpdateBedRequest,
  CreateTenantRequest,
  UpdateTenantRequest,
  CreatePaymentRequest,
  UpdatePaymentRequest,
  CreateFoodMenuRequest,
  UpdateFoodMenuRequest,
  CreateComplaintRequest,
  UpdateComplaintRequest,
  ProcessRentRequest,
  OccupancyReportRequest,
  UpdatePaymentStatusRequest,
  UpdateRoomStatusRequest,
} from '../types';

// Room Service
export const roomService = {
  getAll: () => apiClient.get<Room[]>('/rooms'),
  getAvailable: () => apiClient.get<Room[]>('/rooms/available'),
  getById: (id: number) => apiClient.get<Room>(`/rooms/${id}`),
  create: (data: CreateRoomRequest) => apiClient.post<Room>('/rooms', data),
  update: (id: number, data: UpdateRoomRequest) => apiClient.put<Room>(`/rooms/${id}`, data),
  delete: (id: number) => apiClient.delete<Room>(`/rooms/${id}`),
};

// Bed Service
export const bedService = {
  getAll: () => apiClient.get<Bed[]>('/beds'),
  getAvailable: () => apiClient.get<Bed[]>('/beds/available'),
  getByRoom: (roomId: number) => apiClient.get<Bed[]>(`/beds/room/${roomId}`),
  getAvailableByRoom: (roomId: number) => apiClient.get<Bed[]>(`/beds/room/${roomId}/available`),
  getById: (id: number) => apiClient.get<Bed>(`/beds/${id}`),
  create: (data: CreateBedRequest) => apiClient.post<Bed>('/beds', data),
  update: (id: number, data: UpdateBedRequest) => apiClient.put<Bed>(`/beds/${id}`, data),
  delete: (id: number) => apiClient.delete<Bed>(`/beds/${id}`),
};

// Tenant Service
export const tenantService = {
  getAll: () => apiClient.get<Tenant[]>('/tenants'),
  getByPhone: (phone: string) => apiClient.get<Tenant>(`/tenants/phone/${phone}`),
  getByAadhaar: (aadhaar: string) => apiClient.get<Tenant>(`/tenants/aadhaar/${aadhaar}`),
  getByRoom: (roomId: number) => apiClient.get<Tenant[]>(`/tenants/room/${roomId}`),
  getById: (id: number) => apiClient.get<Tenant>(`/tenants/${id}`),
  create: (data: CreateTenantRequest) => apiClient.post<Tenant>('/tenants', data),
  update: (id: number, data: UpdateTenantRequest) => apiClient.put<Tenant>(`/tenants/${id}`, data),
  delete: (id: number) => apiClient.delete<Tenant>(`/tenants/${id}`),
};

// Payment Service
export const paymentService = {
  getAll: () => apiClient.get<Payment[]>('/payments'),
  getPending: () => apiClient.get<Payment[]>('/payments/pending'),
  getRevenue: () => apiClient.get<{ total_revenue: number }>('/payments/revenue'),
  getByStatus: (status: string) => apiClient.get<Payment[]>(`/payments/status/${status}`),
  getByDateRange: (startDate: string, endDate: string) => 
    apiClient.get<Payment[]>(`/payments/date-range?start=${startDate}&end=${endDate}`),
  getByTenant: (tenantId: number) => apiClient.get<Payment[]>(`/payments/tenant/${tenantId}`),
  getById: (id: number) => apiClient.get<Payment>(`/payments/${id}`),
  create: (data: CreatePaymentRequest) => apiClient.post<Payment>('/payments', data),
  update: (id: number, data: UpdatePaymentRequest) => apiClient.put<Payment>(`/payments/${id}`, data),
  delete: (id: number) => apiClient.delete<Payment>(`/payments/${id}`),
};

// Food Menu Service
export const foodMenuService = {
  getAll: () => apiClient.get<FoodMenu[]>('/food-menu'),
  getWeekly: () => apiClient.get<FoodMenu[]>('/food-menu/weekly'),
  getToday: () => apiClient.get<FoodMenu>('/food-menu/today'),
  getByDay: (day: string) => apiClient.get<FoodMenu>(`/food-menu/day/${day}`),
  getById: (id: number) => apiClient.get<FoodMenu>(`/food-menu/${id}`),
  create: (data: CreateFoodMenuRequest) => apiClient.post<FoodMenu>('/food-menu', data),
  update: (id: number, data: UpdateFoodMenuRequest) => apiClient.put<FoodMenu>(`/food-menu/${id}`, data),
  updateByDay: (day: string, data: UpdateFoodMenuRequest) => 
    apiClient.put<FoodMenu>(`/food-menu/day/${day}`, data),
  delete: (id: number) => apiClient.delete<FoodMenu>(`/food-menu/${id}`),
};

// Complaint Service
export const complaintService = {
  getAll: () => apiClient.get<Complaint[]>('/complaints'),
  getPending: () => apiClient.get<Complaint[]>('/complaints/pending'),
  getResolved: () => apiClient.get<Complaint[]>('/complaints/resolved'),
  getByStatus: (status: string) => apiClient.get<Complaint[]>(`/complaints/status/${status}`),
  getByDateRange: (startDate: string, endDate: string) => 
    apiClient.get<Complaint[]>(`/complaints/date-range?start=${startDate}&end=${endDate}`),
  getByTenant: (tenantId: number) => apiClient.get<Complaint[]>(`/complaints/tenant/${tenantId}`),
  getById: (id: number) => apiClient.get<Complaint>(`/complaints/${id}`),
  create: (data: CreateComplaintRequest) => apiClient.post<Complaint>('/complaints', data),
  update: (id: number, data: UpdateComplaintRequest) => apiClient.put<Complaint>(`/complaints/${id}`, data),
  updateStatus: (id: number, status: string) => 
    apiClient.put<Complaint>(`/complaints/${id}/status`, { status }),
  delete: (id: number) => apiClient.delete<Complaint>(`/complaints/${id}`),
};

// Basic Analytics Service
export const analyticsService = {
  getOccupancyRate: () => apiClient.get<OccupancyRate[]>('/analytics/occupancy-rate'),
  getRevenueSummary: () => apiClient.get<RevenueSummary[]>('/analytics/revenue-summary'),
  getTenantStatistics: () => apiClient.get<any>('/analytics/tenant-statistics'),
  getRoomStatistics: () => apiClient.get<any>('/analytics/room-statistics'),
  getPaymentAnalytics: () => apiClient.get<any>('/analytics/payment-analytics'),
  getTenantsPendingPayments: () => apiClient.get<any>('/analytics/tenants-pending-payments'),
  getMostExpensiveRoom: () => apiClient.get<any>('/analytics/most-expensive-room'),
  getEmptyRooms: () => apiClient.get<any>('/analytics/empty-rooms'),
  getComprehensive: () => apiClient.get<ComprehensiveAnalytics>('/analytics/comprehensive'),
};

// Advanced Analytics Service
export const advancedAnalyticsService = {
  // Views
  getTenantDetails: (id?: number) => 
    id ? apiClient.get<TenantDetails>(`/advanced-analytics/views/tenant-details/${id}`)
       : apiClient.get<TenantDetails[]>('/advanced-analytics/views/tenant-details'),
  getPaymentSummary: () => apiClient.get<PaymentSummary[]>('/advanced-analytics/views/payment-summary'),
  getRoomOccupancy: () => apiClient.get<RoomOccupancyAnalytics[]>('/advanced-analytics/views/room-occupancy'),
  getComplaintAnalytics: () => apiClient.get<ComplaintAnalytics[]>('/advanced-analytics/views/complaint-analytics'),
  getFinancialDashboard: () => apiClient.get<FinancialDashboard>('/advanced-analytics/views/financial-dashboard'),
  
  // Subqueries
  getAboveAverageRent: () => apiClient.get<any>('/advanced-analytics/subqueries/above-average-rent'),
  getBelowAverageOccupancy: () => apiClient.get<any>('/advanced-analytics/subqueries/below-average-occupancy'),
  getLongPendingComplaints: () => apiClient.get<any>('/advanced-analytics/subqueries/long-pending-complaints'),
  getPaymentIssues: () => apiClient.get<any>('/advanced-analytics/subqueries/payment-issues'),
  
  // Stored Procedures
  processRent: (data: ProcessRentRequest) => 
    apiClient.post<any>('/advanced-analytics/procedures/process-rent', data),
  getOccupancyReport: (data: OccupancyReportRequest) => 
    apiClient.get<any>(`/advanced-analytics/procedures/occupancy-report?start=${data.start_date}&end=${data.end_date}`),
  updatePaymentStatus: (data: UpdatePaymentStatusRequest) => 
    apiClient.put<any>('/advanced-analytics/procedures/update-payment-status', data),
  
  // Cursor Operations
  updateRoomStatus: (data: UpdateRoomStatusRequest) => 
    apiClient.post<any>('/advanced-analytics/cursors/update-room-status', data),
  processPayments: () => apiClient.get<any>('/advanced-analytics/cursors/process-payments'),
  
  // Business Intelligence
  getProblematicAccounts: () => apiClient.get<any>('/advanced-analytics/advanced/problematic-accounts'),
  getRevenueProjection: () => apiClient.get<any>('/advanced-analytics/advanced/revenue-projection'),
  getPricingStrategy: () => apiClient.get<any>('/advanced-analytics/advanced/pricing-strategy'),
};
