'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tenant, CreateTenantRequest, UpdateTenantRequest, Bed } from '@/lib/types';
import { tenantService, bedService } from '@/lib/api/services';
import { toast } from 'react-hot-toast';
import { formatPhoneNumber, formatAadhaar, validatePhone, validateAadhaar } from '@/lib/utils';

const tenantSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').refine(validatePhone, 'Invalid phone number'),
  aadhaar: z.string().length(12, 'Aadhaar must be exactly 12 digits').refine(validateAadhaar, 'Invalid Aadhaar number'),
  join_date: z.string().min(1, 'Join date is required'),
  bed_id: z.number().min(1, 'Bed is required'),
});

type TenantFormData = z.infer<typeof tenantSchema>;

interface TenantFormProps {
  tenant?: Tenant;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function TenantForm({ tenant, onSuccess, onCancel }: TenantFormProps) {
  const [loading, setLoading] = useState(false);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [bedsLoading, setBedsLoading] = useState(true);
  const isEditing = !!tenant;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<TenantFormData>({
    resolver: zodResolver(tenantSchema),
    defaultValues: tenant ? {
      name: tenant.name,
      phone: tenant.phone,
      aadhaar: tenant.aadhaar,
      join_date: tenant.join_date.split('T')[0],
      bed_id: tenant.bed_id,
    } : {
      name: '',
      phone: '',
      aadhaar: '',
      join_date: new Date().toISOString().split('T')[0],
      bed_id: 0,
    },
  });

  const selectedBedId = watch('bed_id');

  useEffect(() => {
    fetchAvailableBeds();
  }, []);

  const fetchAvailableBeds = async () => {
    try {
      setBedsLoading(true);
      const response = await bedService.getAvailable();
      setBeds(response.data);
      
      // If editing, include the current bed even if not available
      if (tenant) {
        const currentBed = await bedService.getById(tenant.bed_id);
        if (!beds.find(b => b.bed_id === tenant.bed_id)) {
          setBeds(prev => [...prev, currentBed.data]);
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch available beds');
    } finally {
      setBedsLoading(false);
    }
  };

  const onSubmit = async (data: TenantFormData) => {
    try {
      setLoading(true);
      
      if (isEditing) {
        await tenantService.update(tenant.tenant_id, data as UpdateTenantRequest);
        toast.success('Tenant updated successfully');
      } else {
        await tenantService.create(data as CreateTenantRequest);
        toast.success('Tenant created successfully');
      }
      
      reset();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save tenant');
    } finally {
      setLoading(false);
    }
  };

  const selectedBed = beds.find(b => b.bed_id === selectedBedId);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Tenant' : 'Add New Tenant'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update tenant information' : 'Register a new tenant in the hostel'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  {...register('name')}
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="phone" className="text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <Input
                  id="phone"
                  placeholder="9876543210"
                  {...register('phone')}
                  className={errors.phone ? 'border-red-500' : ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setValue('phone', value);
                  }}
                />
                {errors.phone && (
                  <p className="text-sm text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="aadhaar" className="text-sm font-medium text-gray-700">
                  Aadhaar Number
                </label>
                <Input
                  id="aadhaar"
                  placeholder="123456789012"
                  {...register('aadhaar')}
                  className={errors.aadhaar ? 'border-red-500' : ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 12);
                    setValue('aadhaar', value);
                  }}
                />
                {errors.aadhaar && (
                  <p className="text-sm text-red-600">{errors.aadhaar.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="join_date" className="text-sm font-medium text-gray-700">
                  Join Date
                </label>
                <Input
                  id="join_date"
                  type="date"
                  {...register('join_date')}
                  className={errors.join_date ? 'border-red-500' : ''}
                />
                {errors.join_date && (
                  <p className="text-sm text-red-600">{errors.join_date.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Bed Assignment */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Bed Assignment</h3>
            <div className="space-y-2">
              <label htmlFor="bed_id" className="text-sm font-medium text-gray-700">
                Select Bed
              </label>
              <select
                id="bed_id"
                {...register('bed_id', { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={bedsLoading}
              >
                <option value={0}>Select a bed</option>
                {beds.map((bed) => (
                  <option key={bed.bed_id} value={bed.bed_id}>
                    Bed #{bed.bed_number} - Room #{bed.room_id} 
                    {bed.room_type && ` (${bed.room_type})`}
                    {bed.status && ` - ${bed.status}`}
                  </option>
                ))}
              </select>
              {errors.bed_id && (
                <p className="text-sm text-red-600">{errors.bed_id.message}</p>
              )}
            </div>

            {selectedBed && (
              <div className="p-3 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-600">
                  <strong>Selected Bed:</strong> #{selectedBed.bed_number} in Room #{selectedBed.room_id}
                  {selectedBed.room_type && ` (${selectedBed.room_type})`}
                </p>
              </div>
            )}
          </div>

          {/* Preview */}
          {(watch('name') || watch('phone') || watch('aadhaar')) && (
            <div className="p-4 bg-blue-50 rounded-md">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Preview</h4>
              <div className="space-y-1 text-sm text-blue-800">
                {watch('name') && <p><strong>Name:</strong> {watch('name')}</p>}
                {watch('phone') && <p><strong>Phone:</strong> {formatPhoneNumber(watch('phone'))}</p>}
                {watch('aadhaar') && <p><strong>Aadhaar:</strong> {formatAadhaar(watch('aadhaar'))}</p>}
                {watch('join_date') && <p><strong>Join Date:</strong> {new Date(watch('join_date')).toLocaleDateString()}</p>}
                {selectedBed && <p><strong>Bed:</strong> #{selectedBed.bed_number} in Room #{selectedBed.room_id}</p>}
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
            <Button type="submit" disabled={loading || bedsLoading}>
              {loading ? 'Saving...' : isEditing ? 'Update Tenant' : 'Register Tenant'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
