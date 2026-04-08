'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Payment, CreatePaymentRequest, UpdatePaymentRequest, Tenant } from '@/lib/types';
import { paymentService, tenantService } from '@/lib/api/services';
import { toast } from 'react-hot-toast';
import { formatCurrency, formatDate } from '@/lib/utils';

const paymentSchema = z.object({
  tenant_id: z.number().min(1, 'Tenant is required'),
  amount: z.number().min(1, 'Amount must be greater than 0'),
  payment_date: z.string().min(1, 'Payment date is required'),
  payment_mode: z.enum(['cash', 'online', 'cheque', 'bank_transfer']),
  status: z.enum(['pending', 'completed', 'failed']),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface PaymentFormProps {
  payment?: Payment;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function PaymentForm({ payment, onSuccess, onCancel }: PaymentFormProps) {
  const [loading, setLoading] = useState(false);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tenantsLoading, setTenantsLoading] = useState(true);
  const isEditing = !!payment;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: payment ? {
      tenant_id: payment.tenant_id,
      amount: payment.amount,
      payment_date: payment.payment_date.split('T')[0],
      payment_mode: payment.payment_mode as 'cash' | 'online' | 'cheque' | 'bank_transfer',
      status: payment.status,
    } : {
      tenant_id: 0,
      amount: 0,
      payment_date: new Date().toISOString().split('T')[0],
      payment_mode: 'cash',
      status: 'completed',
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

  const onSubmit = async (data: PaymentFormData) => {
    try {
      setLoading(true);
      
      if (isEditing) {
        await paymentService.update(payment.payment_id, data as UpdatePaymentRequest);
        toast.success('Payment updated successfully');
      } else {
        await paymentService.create(data as CreatePaymentRequest);
        toast.success('Payment recorded successfully');
      }
      
      reset();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save payment');
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'completed', label: 'Completed', color: 'bg-green-100 text-green-800' },
    { value: 'failed', label: 'Failed', color: 'bg-red-100 text-red-800' },
  ];

  const paymentModeOptions = [
    { value: 'cash', label: 'Cash' },
    { value: 'online', label: 'Online' },
    { value: 'cheque', label: 'Cheque' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
  ];

  const selectedTenant = tenants.find(t => t.tenant_id === selectedTenantId);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Payment' : 'Record Payment'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update payment information' : 'Record a new payment from a tenant'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              <label htmlFor="amount" className="text-sm font-medium text-gray-700">
                Amount (₹)
              </label>
              <Input
                id="amount"
                type="number"
                placeholder="0"
                step="0.01"
                {...register('amount', { valueAsNumber: true })}
                className={errors.amount ? 'border-red-500' : ''}
              />
              {errors.amount && (
                <p className="text-sm text-red-600">{errors.amount.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="payment_date" className="text-sm font-medium text-gray-700">
                Payment Date
              </label>
              <Input
                id="payment_date"
                type="date"
                {...register('payment_date')}
                className={errors.payment_date ? 'border-red-500' : ''}
              />
              {errors.payment_date && (
                <p className="text-sm text-red-600">{errors.payment_date.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="payment_mode" className="text-sm font-medium text-gray-700">
                Payment Mode
              </label>
              <select
                id="payment_mode"
                {...register('payment_mode')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {paymentModeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.payment_mode && (
                <p className="text-sm text-red-600">{errors.payment_mode.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="status" className="text-sm font-medium text-gray-700">
              Payment Status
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
          {(watch('amount') || watch('payment_date') || selectedTenant) && (
            <div className="p-4 bg-blue-50 rounded-md">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Payment Preview</h4>
              <div className="space-y-1 text-sm text-blue-800">
                {selectedTenant && <p><strong>Tenant:</strong> {selectedTenant.name}</p>}
                {watch('amount') && <p><strong>Amount:</strong> {formatCurrency(watch('amount'))}</p>}
                {watch('payment_date') && <p><strong>Date:</strong> {formatDate(watch('payment_date'))}</p>}
                {watch('payment_mode') && <p><strong>Mode:</strong> {watch('payment_mode')}</p>}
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
              {loading ? 'Saving...' : isEditing ? 'Update Payment' : 'Record Payment'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
