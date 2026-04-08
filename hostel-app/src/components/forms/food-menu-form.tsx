'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FoodMenu, CreateFoodMenuRequest, UpdateFoodMenuRequest } from '@/lib/types';
import { foodMenuService } from '@/lib/api/services';
import { toast } from 'react-hot-toast';

const foodMenuSchema = z.object({
  day: z.string().min(1, 'Day is required'),
  breakfast: z.string().min(1, 'Breakfast menu is required'),
  lunch: z.string().min(1, 'Lunch menu is required'),
  dinner: z.string().min(1, 'Dinner menu is required'),
});

type FoodMenuFormData = z.infer<typeof foodMenuSchema>;

interface FoodMenuFormProps {
  foodMenu?: FoodMenu;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function FoodMenuForm({ foodMenu, onSuccess, onCancel }: FoodMenuFormProps) {
  const [loading, setLoading] = useState(false);
  const isEditing = !!foodMenu;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<FoodMenuFormData>({
    resolver: zodResolver(foodMenuSchema),
    defaultValues: foodMenu ? {
      day: foodMenu.day,
      breakfast: foodMenu.breakfast,
      lunch: foodMenu.lunch,
      dinner: foodMenu.dinner,
    } : {
      day: '',
      breakfast: '',
      lunch: '',
      dinner: '',
    },
  });

  const onSubmit = async (data: FoodMenuFormData) => {
    try {
      setLoading(true);
      
      if (isEditing) {
        await foodMenuService.update(foodMenu.menu_id, data as UpdateFoodMenuRequest);
        toast.success('Food menu updated successfully');
      } else {
        await foodMenuService.create(data as CreateFoodMenuRequest);
        toast.success('Food menu created successfully');
      }
      
      reset();
      onSuccess?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save food menu');
    } finally {
      setLoading(false);
    }
  };

  const daysOfWeek = [
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
  ];

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Food Menu' : 'Add Food Menu'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update food menu for the day' : 'Create a new food menu for a specific day'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="day" className="text-sm font-medium text-gray-700">
              Day of Week
            </label>
            <select
              id="day"
              {...register('day')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isEditing}
            >
              <option value="">Select a day</option>
              {daysOfWeek.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
            {errors.day && (
              <p className="text-sm text-red-600">{errors.day.message}</p>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Meal Items</h3>
            
            <div className="space-y-2">
              <label htmlFor="breakfast" className="text-sm font-medium text-gray-700">
                Breakfast
              </label>
              <textarea
                id="breakfast"
                rows={3}
                placeholder="Enter breakfast menu items..."
                {...register('breakfast')}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.breakfast ? 'border-red-500' : ''}`}
              />
              {errors.breakfast && (
                <p className="text-sm text-red-600">{errors.breakfast.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="lunch" className="text-sm font-medium text-gray-700">
                Lunch
              </label>
              <textarea
                id="lunch"
                rows={3}
                placeholder="Enter lunch menu items..."
                {...register('lunch')}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.lunch ? 'border-red-500' : ''}`}
              />
              {errors.lunch && (
                <p className="text-sm text-red-600">{errors.lunch.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="dinner" className="text-sm font-medium text-gray-700">
                Dinner
              </label>
              <textarea
                id="dinner"
                rows={3}
                placeholder="Enter dinner menu items..."
                {...register('dinner')}
                className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.dinner ? 'border-red-500' : ''}`}
              />
              {errors.dinner && (
                <p className="text-sm text-red-600">{errors.dinner.message}</p>
              )}
            </div>
          </div>

          {/* Preview */}
          {(watch('day') || watch('breakfast') || watch('lunch') || watch('dinner')) && (
            <div className="p-4 bg-blue-50 rounded-md">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Menu Preview</h4>
              <div className="space-y-2 text-sm text-blue-800">
                {watch('day') && <p><strong>Day:</strong> {watch('day')}</p>}
                {watch('breakfast') && (
                  <div>
                    <strong>Breakfast:</strong>
                    <p className="mt-1">{watch('breakfast')}</p>
                  </div>
                )}
                {watch('lunch') && (
                  <div>
                    <strong>Lunch:</strong>
                    <p className="mt-1">{watch('lunch')}</p>
                  </div>
                )}
                {watch('dinner') && (
                  <div>
                    <strong>Dinner:</strong>
                    <p className="mt-1">{watch('dinner')}</p>
                  </div>
                )}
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
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : isEditing ? 'Update Menu' : 'Create Menu'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

