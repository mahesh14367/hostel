'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Room, CreateRoomRequest, UpdateRoomRequest } from '@/lib/types';
import { roomService } from '@/lib/api/services';
import { toast } from 'react-hot-toast';

const roomSchema = z.object({
  room_type: z.string().min(1, 'Room type is required'),
  rent: z.number().min(0, 'Rent must be a positive number'),
  status: z.enum(['available', 'occupied', 'maintenance']),
});

type RoomFormData = z.infer<typeof roomSchema>;

interface RoomFormProps {
  room?: Room;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function RoomForm({ room, onSuccess, onCancel }: RoomFormProps) {
  const [loading, setLoading] = useState(false);
  const isEditing = !!room;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomSchema),
    defaultValues: room ? {
      room_type: room.room_type,
      rent: room.rent,
      status: room.status,
    } : {
      room_type: '',
      rent: 0,
      status: 'available',
    },
  });

  const onSubmit = async (data: RoomFormData) => {
    try {
      setLoading(true);
      
      if (isEditing) {
        await roomService.update(room.room_id, data as UpdateRoomRequest);
        toast.success('Room updated successfully');
      } else {
        await roomService.create(data as CreateRoomRequest);
        toast.success('Room created successfully');
      }
      
      reset();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save room');
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: 'available', label: 'Available', color: 'bg-green-100 text-green-800' },
    { value: 'occupied', label: 'Occupied', color: 'bg-red-100 text-red-800' },
    { value: 'maintenance', label: 'Maintenance', color: 'bg-yellow-100 text-yellow-800' },
  ];

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Room' : 'Add New Room'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update room information' : 'Create a new room in the hostel'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="room_type" className="text-sm font-medium text-gray-700">
                Room Type
              </label>
              <Input
                id="room_type"
                placeholder="e.g., Deluxe, Standard, Suite"
                {...register('room_type')}
                className={errors.room_type ? 'border-red-500' : ''}
              />
              {errors.room_type && (
                <p className="text-sm text-red-600">{errors.room_type.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="rent" className="text-sm font-medium text-gray-700">
                Monthly Rent (₹)
              </label>
              <Input
                id="rent"
                type="number"
                placeholder="0"
                {...register('rent', { valueAsNumber: true })}
                className={errors.rent ? 'border-red-500' : ''}
              />
              {errors.rent && (
                <p className="text-sm text-red-600">{errors.rent.message}</p>
              )}
            </div>
          </div>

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
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : isEditing ? 'Update Room' : 'Create Room'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
