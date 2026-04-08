'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Complaint, CreateComplaintRequest, UpdateComplaintRequest, Tenant } from '@/lib/types';
import { complaintService, tenantService } from '@/lib/api/services';
import { toast } from 'react-hot-toast';
import { formatDateTime } from '@/lib/utils';

const complaintSchema = z.object({
  tenant_id: z.number().min(1, 'Tenant is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  status: z.enum(['pending', 'in_progress', 'resolved']),
});

type ComplaintFormData = z.infer<typeof complaintSchema>;

interface ComplaintFormProps {
  complaint?: Complaint;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ComplaintForm({ complaint, onSuccess, onCancel }: ComplaintFormProps) {
  const [loading, setLoading] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tenantsLoading, setTenantsLoading] = useState(true);
  const isEditing = !!complaint;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ComplaintFormData>({
    resolver: zodResolver(complaintSchema),
    defaultValues: complaint ? {
      tenant_id: complaint.tenant_id,
      description: complaint.description,
      status: complaint.status,
    } : {
      tenant_id: 0,
      description: '',
      status: 'pending',
    },
  });

  const selectedTenantId = watch('tenant_id');

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      setTenantsLoading(true);
      const response = await tenantService.getAll();
      setTenants(response.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch tenants');
    } finally {
      setTenantsLoading(false);
    }
  };

  const onSubmit = async (data: ComplaintFormData) => {
    try {
      setLoading(true);
      
      if (isEditing) {
        await complaintService.update(complaint.complaint_id, data as UpdateComplaintRequest);
        toast.success('Complaint updated successfully');
      } else {
        await complaintService.create(data as CreateComplaintRequest);
        toast.success('Complaint created successfully');
      }
      
      reset();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save complaint');
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'in_progress', label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
    { value: 'resolved', label: 'Resolved', color: 'bg-green-100 text-green-800' },
  ];

  const selectedTenant = tenants.find(t => t.tenant_id === selectedTenantId);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Complaint' : 'Register Complaint'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update complaint information' : 'Register a new complaint from a tenant'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="tenant_id" className="text-sm font-medium text-gray-700">
              Tenant
            </label>
            <select
              id="tenant_id"
              {...register('tenant_id', { valueAsNumber: true })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={tenantsLoading}
            >
              <option value={0}>Select a tenant</option>
              {tenants.map((tenant) => (
                <option key={tenant.tenant_id} value={tenant.tenant_id}>
                  {tenant.name} - Room #{tenant.room_number}
                </option>
              ))}
            </select>
            {errors.tenant_id && (
              <p className="text-sm text-red-600">{errors.tenant_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-gray-700">
              Complaint Description
            </label>
            <textarea
              id="description"
              rows={4}
              placeholder="Describe the complaint in detail..."
              {...register('description')}
              className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.description ? 'border-red-500' : ''}`}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="status" className="text-sm font-medium text-gray-700">
              Complaint Status
            </label>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    value={option.value}
                    {...register('status')}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <Badge className={option.color}>
                    {option.label}
                  </Badge>
                </label>
              ))}
            </div>
            {errors.status && (
              <p className="text-sm text-red-600">{errors.status.message}</p>
            )}
          </div>

          {selectedTenant && (
            <div className="p-3 bg-gray-50 rounded-md">
              <p className="text-sm text-gray-600">
                <strong>Selected Tenant:</strong> {selectedTenant.name}
                {selectedTenant.room_number && ` - Room #${selectedTenant.room_number}`}
                {selectedTenant.room_type && ` (${selectedTenant.room_type})`}
              </p>
            </div>
          )}

          {/* Preview */}
          {(watch('description') || selectedTenant) && (
            <div className="p-4 bg-blue-50 rounded-md">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Complaint Preview</h4>
              <div className="space-y-1 text-sm text-blue-800">
                {selectedTenant && <p><strong>Tenant:</strong> {selectedTenant.name}</p>}
                {watch('description') && (
                  <div>
                    <strong>Description:</strong>
                    <p className="mt-1">{watch('description')}</p>
                  </div>
                )}
                {watch('status') && <p><strong>Status:</strong> {watch('status')}</p>}
              </div>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            {onCancel && (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={loading || tenantsLoading}>
              {loading ? 'Saving...' : isEditing ? 'Update Complaint' : 'Register Complaint'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
