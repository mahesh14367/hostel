'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { TenantForm } from '@/components/forms/tenant-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Users,
  Phone,
  CreditCard,
  Bed as BedIcon,
  Filter,
  Download,
  Calendar
} from 'lucide-react';
import { tenantService, paymentService } from '@/lib/api/services';
import { Tenant, CreateTenantRequest, UpdateTenantRequest, Payment } from '@/lib/types';
import { formatPhoneNumber, formatAadhaar, formatDate, getStatusColor } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { debounce } from '@/lib/utils';

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [filteredTenants, setFilteredTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);

  useEffect(() => {
    fetchTenants();
  }, []);

  useEffect(() => {
    filterTenants();
  }, [tenants, searchTerm, statusFilter]);

  const fetchTenants = async () => {
    try {
      setLoading(true);
      const response = await tenantService.getAll();
      setTenants(response.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch tenants');
    } finally {
      setLoading(false);
    }
  };

  const filterTenants = () => {
    let filtered = [...tenants];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(tenant =>
        tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenant.phone.includes(searchTerm) ||
        tenant.aadhaar.includes(searchTerm) ||
        (tenant.room_type && tenant.room_type.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by status (based on bed status)
    if (statusFilter !== 'all') {
      filtered = filtered.filter(tenant => {
        // This is a simplified filter - in a real app, you'd have a proper status field
        return statusFilter === 'occupied'; // All tenants are considered occupied
      });
    }

    setFilteredTenants(filtered);
  };

  const debouncedSearch = debounce((value: string) => {
    setSearchTerm(value);
  }, 300);

  const handleCreateTenant = () => {
    setEditingTenant(null);
    setShowForm(true);
  };

  const handleEditTenant = (tenant: Tenant) => {
    setEditingTenant(tenant);
    setShowForm(true);
  };

  const handleDeleteTenant = async (tenantId: number) => {
    if (window.confirm('Are you sure you want to delete this tenant? This action cannot be undone.')) {
      try {
        await tenantService.delete(tenantId);
        toast.success('Tenant deleted successfully');
        fetchTenants();
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete tenant');
      }
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingTenant(null);
    fetchTenants();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingTenant(null);
  };

  const exportToCSV = () => {
    const csv = [
      ['Tenant ID', 'Name', 'Phone', 'Aadhaar', 'Join Date', 'Room Type', 'Room Number', 'Bed Number'],
      ...filteredTenants.map(tenant => [
        tenant.tenant_id.toString(),
        tenant.name,
        formatPhoneNumber(tenant.phone),
        formatAadhaar(tenant.aadhaar),
        formatDate(tenant.join_date),
        tenant.room_type || 'N/A',
        tenant.room_number?.toString() || 'N/A',
        tenant.bed_number?.toString() || 'N/A'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tenants.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (showForm) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {editingTenant ? 'Edit Tenant' : 'Add New Tenant'}
              </h1>
              <p className="text-gray-600">
                {editingTenant ? 'Update tenant information' : 'Register a new tenant in the hostel'}
              </p>
            </div>
            <Button variant="outline" onClick={handleFormCancel}>
              Back to Tenants
            </Button>
          </div>
          <TenantForm
            tenant={editingTenant || undefined}
            onSuccess={handleFormSuccess}
            onCancel={handleFormCancel}
          />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tenant Management</h1>
            <p className="text-gray-600">Manage hostel tenants and their information</p>
          </div>
          <Button onClick={handleCreateTenant}>
            <Plus className="mr-2 h-4 w-4" />
            Add Tenant
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
              <Users className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tenants.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">New This Month</CardTitle>
              <Calendar className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {tenants.filter(t => {
                  const joinDate = new Date(t.join_date);
                  const thisMonth = new Date();
                  return joinDate.getMonth() === thisMonth.getMonth() && 
                         joinDate.getFullYear() === thisMonth.getFullYear();
                }).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupied Beds</CardTitle>
              <BedIcon className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{tenants.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Stay</CardTitle>
              <Phone className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {tenants.length > 0 ? Math.round(
                  tenants.reduce((acc, t) => {
                    const days = Math.floor((Date.now() - new Date(t.join_date).getTime()) / (1000 * 60 * 60 * 24));
                    return acc + days;
                  }, 0) / tenants.length
                ) : 0} days
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search tenants by name, phone, or Aadhaar..."
                    onChange={(e) => debouncedSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Tenants</option>
                  <option value="occupied">Occupied</option>
                </select>
                <Button variant="outline" onClick={exportToCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tenants Table */}
        <Card>
          <CardHeader>
            <CardTitle>Tenants ({filteredTenants.length})</CardTitle>
            <CardDescription>Manage your hostel tenants</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <LoadingSpinner size="lg" />
              </div>
            ) : filteredTenants.length === 0 ? (
              <div className="text-center py-12">
                <Users className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No tenants found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm || statusFilter !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'Get started by adding your first tenant'}
                </p>
                {!searchTerm && statusFilter === 'all' && (
                  <div className="mt-6">
                    <Button onClick={handleCreateTenant}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Tenant
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tenant ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Aadhaar</TableHead>
                      <TableHead>Join Date</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Bed</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTenants.map((tenant) => (
                      <TableRow key={tenant.tenant_id}>
                        <TableCell className="font-medium">#{tenant.tenant_id}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                              <span className="text-white text-xs font-medium">
                                {tenant.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <div className="font-medium">{tenant.name}</div>
                              <div className="text-sm text-gray-500">ID: {tenant.tenant_id}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Phone className="mr-2 h-4 w-4 text-gray-400" />
                            {formatPhoneNumber(tenant.phone)}
                          </div>
                        </TableCell>
                        <TableCell>{formatAadhaar(tenant.aadhaar)}</TableCell>
                        <TableCell>{formatDate(tenant.join_date)}</TableCell>
                        <TableCell>
                          {tenant.room_type ? (
                            <div>
                              <div className="font-medium">{tenant.room_type}</div>
                              <div className="text-sm text-gray-500">Room #{tenant.room_number}</div>
                            </div>
                          ) : (
                            'N/A'
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <BedIcon className="mr-2 h-4 w-4 text-gray-400" />
                            Bed #{tenant.bed_number}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditTenant(tenant)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteTenant(tenant.tenant_id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
