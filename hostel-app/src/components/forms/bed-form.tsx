'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bed, CreateBedRequest, UpdateBedRequest, Room } from '@/lib/types';
import { bedService, roomService } from '@/lib/api/services';
import { toast } from 'react-hot-toast';

const bedSchema = z.object({
  room_id: z.number().min(1, 'Room is required'),
  bed_number: z.number().min(1, 'Bed number must be at least 1'),
  status: z.enum(['available', 'occupied', 'maintenance']),
});

type BedFormData = z.infer<typeof bedSchema>;

interface BedFormProps {
  bed?: Bed;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function BedForm({ bed, onSuccess, onCancel }: BedFormProps) {
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const isEditing = !!bed;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<BedFormData>({
    resolver: zodResolver(bedSchema),
    defaultValues: bed ? {
      room_id: bed.room_id,
      bed_number: bed.bed_number,
      status: bed.status,
    } : {
      room_id: 0,
      bed_number: 1,
      status: 'available',
    },
  });

  const selectedRoomId = watch('room_id');

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setRoomsLoading(true);
      const response = await roomService.getAll();
      setRooms(response.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch rooms');
    } finally {
      setRoomsLoading(false);
    }
  };

  const onSubmit = async (data: BedFormData) => {
    try {
      setLoading(true);
      
      if (isEditing) {
        await bedService.update(bed.bed_id, data as UpdateBedRequest);
        toast.success('Bed updated successfully');
      } else {
        await bedService.create(data as CreateBedRequest);
        toast.success('Bed created successfully');
      }
      
      reset();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save bed');
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: 'available', label: 'Available', color: 'bg-green-100 text-green-800' },
    { value: 'occupied', label: 'Occupied', color: 'bg-red-100 text-red-800' },
    { value: 'maintenance', label: 'Maintenance', color: 'bg-yellow-100 text-yellow-800' },
  ];

  const selectedRoom = rooms.find(r => r.room_id === selectedRoomId);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Bed' : 'Add New Bed'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update bed information' : 'Create a new bed in the hostel'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="room_id" className="text-sm font-medium text-gray-700">
                Room
              </label>
              <select
                id="room_id"
                {...register('room_id', { valueAsNumber: true })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={roomsLoading}
              >
                <option value={0}>Select a room</option>
                {rooms.map((room) => (
                  <option key={room.room_id} value={room.room_id}>
                    Room #{room.room_id} - {room.room_type}
                  </option>
                ))}
              </select>
              {errors.room_id && (
                <p className="text-sm text-red-600">{errors.room_id.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="bed_number" className="text-sm font-medium text-gray-700">
                Bed Number
              </label>
              <Input
                id="bed_number"
                type="number"
                placeholder="1"
                {...register('bed_number', { valueAsNumber: true })}
                className={errors.bed_number ? 'border-red-500' : ''}
              />
              {errors.bed_number && (
                <p className="text-sm text-red-600">{errors.bed_number.message}</p>
              )}
            </div>
          </div>

          {selectedRoom && (
            <div className="p-3 bg-gray-50 rounded-md">
              <p className="text-sm text-gray-600">
                <strong>Selected Room:</strong> {selectedRoom.room_type} - {formatCurrency(selectedRoom.rent)}/month
              </p>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="status" className="text-sm font-medium text-gray-700">
              Status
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
            <Button type="submit" disabled={loading || roomsLoading}>
              {loading ? 'Saving...' : isEditing ? 'Update Bed' : 'Create Bed'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

// Helper function for currency formatting
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount);
}
