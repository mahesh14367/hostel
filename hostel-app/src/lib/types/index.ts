// Base API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  error?: string;
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

// Core Entity Types
export interface Room {
  room_id: number;
  room_type: string;
  rent: number;
  status: 'available' | 'occupied' | 'maintenance';
}

export interface Bed {
  bed_id: number;
  room_id: number;
  bed_number: number;
  status: 'available' | 'occupied' | 'maintenance';
  room_type?: string;
  room_number?: number;
}

export interface Tenant {
  tenant_id: number;
  name: string;
  phone: string;
  aadhaar: string;
  join_date: string;
  bed_id: number;
  bed_number?: number;
  room_type?: string;
  room_number?: number;
}

export interface Payment {
  payment_id: number;
  tenant_id: number;
  amount: number;
  payment_date: string;
  payment_mode: string;
  status: 'pending' | 'completed' | 'failed';
  tenant_name?: string;
  tenant_phone?: string;
}

export interface FoodMenu {
  menu_id: number;
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
}

export interface Complaint {
  complaint_id: number;
  tenant_id: number;
  description: string;
  status: 'pending' | 'in_progress' | 'resolved';
  created_at: string;
  tenant_name?: string;
  tenant_phone?: string;
}

// Analytics Types
export interface OccupancyRate {
  room_type: string;
  total_beds: number;
  occupied_beds: number;
  available_beds: number;
  occupancy_rate: number;
}

export interface RevenueSummary {
  month: string;
  payment_count: number;
  total_amount: number;
  pending_amount: number;
  completed_amount: number;
}

export interface ComprehensiveAnalytics {
  total_rooms: number;
  available_rooms: number;
  total_beds: number;
  occupied_beds: number;
  available_beds: number;
  total_tenants: number;
  new_tenants_this_month: number;
  total_revenue: number;
  pending_revenue: number;
  payments_this_month: number;
  total_complaints: number;
  pending_complaints: number;
  resolved_complaints: number;
  overall_occupancy_rate: number;
}

// Advanced Analytics Types
export interface TenantDetails {
  tenant_id: number;
  name: string;
  phone: string;
  aadhaar: string;
  join_date: string;
  bed_id: number;
  bed_number: number;
  room_type: string;
  room_number: number;
  rent: number;
  total_payments: number;
  pending_payments: number;
}

export interface PaymentSummary {
  tenant_id: number;
  tenant_name: string;
  total_paid: number;
  pending_amount: number;
  last_payment_date?: string;
  payment_status: string;
}

export interface RoomOccupancyAnalytics {
  room_id: number;
  room_type: string;
  room_number: number;
  total_beds: number;
  occupied_beds: number;
  occupancy_rate: number;
  monthly_revenue: number;
}

export interface ComplaintAnalytics {
  complaint_id: number;
  tenant_name: string;
  description: string;
  status: string;
  created_at: string;
  resolved_at?: string;
  resolution_time_hours?: number;
}

export interface FinancialDashboard {
  total_revenue: number;
  monthly_revenue: number;
  pending_revenue: number;
  occupancy_rate: number;
  total_tenants: number;
  active_complaints: number;
  average_rent: number;
  revenue_growth: number;
}

// Form Types for Create/Update Operations
export interface CreateRoomRequest {
  room_type: string;
  rent: number;
  status: 'available' | 'occupied' | 'maintenance';
}

export interface UpdateRoomRequest extends Partial<CreateRoomRequest> {}

export interface CreateBedRequest {
  room_id: number;
  bed_number: number;
  status: 'available' | 'occupied' | 'maintenance';
}

export interface UpdateBedRequest extends Partial<CreateBedRequest> {}

export interface CreateTenantRequest {
  name: string;
  phone: string;
  aadhaar: string;
  join_date: string;
  bed_id: number;
}

export interface UpdateTenantRequest extends Partial<CreateTenantRequest> {}

export interface CreatePaymentRequest {
  tenant_id: number;
  amount: number;
  payment_date: string;
  payment_mode: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface UpdatePaymentRequest extends Partial<CreatePaymentRequest> {}

export interface CreateFoodMenuRequest {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
}

export interface UpdateFoodMenuRequest extends Partial<CreateFoodMenuRequest> {}

export interface CreateComplaintRequest {
  tenant_id: number;
  description: string;
  status: 'pending' | 'in_progress' | 'resolved';
}

export interface UpdateComplaintRequest extends Partial<CreateComplaintRequest> {}

// Advanced Analytics Request Types
export interface ProcessRentRequest {
  month: string;
  year: number;
}

export interface OccupancyReportRequest {
  start_date: string;
  end_date: string;
}

export interface UpdatePaymentStatusRequest {
  tenant_id: number;
  status: string;
}

export interface UpdateRoomStatusRequest {
  room_ids: number[];
  status: string;
}

// Dashboard Types
export interface DashboardStats {
  totalRooms: number;
  occupiedRooms: number;
  totalBeds: number;
  occupiedBeds: number;
  totalTenants: number;
  totalRevenue: number;
  pendingPayments: number;
  activeComplaints: number;
}

export interface RecentActivity {
  id: number;
  type: 'tenant' | 'payment' | 'complaint' | 'room';
  description: string;
  timestamp: string;
}

// Chart Data Types
export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string[];
    borderColor?: string[];
  }[];
}

// Utility Types
export type SortOrder = 'asc' | 'desc';
export type FilterStatus = 'all' | 'pending' | 'completed' | 'failed' | 'available' | 'occupied' | 'maintenance' | 'in_progress' | 'resolved';

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface FilterParams {
  search?: string;
  status?: FilterStatus;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: SortOrder;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
