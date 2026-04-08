'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { FoodMenuForm } from '@/components/forms/food-menu-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Utensils,
  Coffee,
  Sun,
  Moon,
  Filter,
  Download
} from 'lucide-react';
import { foodMenuService } from '@/lib/api/services';
import { FoodMenu, CreateFoodMenuRequest, UpdateFoodMenuRequest } from '@/lib/types';
import { toast } from 'react-hot-toast';
import { debounce } from '@/lib/utils';

export default function FoodMenuPage() {
  const [foodMenus, setFoodMenus] = useState<FoodMenu[]>([]);
  const [filteredFoodMenus, setFilteredFoodMenus] = useState<FoodMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingFoodMenu, setEditingFoodMenu] = useState<FoodMenu | null>(null);

  useEffect(() => {
    fetchFoodMenus();
  }, []);

  useEffect(() => {
    filterFoodMenus();
  }, [foodMenus, searchTerm]);

  const fetchFoodMenus = async () => {
    try {
      setLoading(true);
      const response = await foodMenuService.getAll();
      setFoodMenus(response.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch food menus');
    } finally {
      setLoading(false);
    }
  };

  const filterFoodMenus = () => {
    let filtered = [...foodMenus];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(menu =>
        menu.day.toLowerCase().includes(searchTerm.toLowerCase()) ||
        menu.breakfast.toLowerCase().includes(searchTerm.toLowerCase()) ||
        menu.lunch.toLowerCase().includes(searchTerm.toLowerCase()) ||
        menu.dinner.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by day order
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    filtered.sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day));

    setFilteredFoodMenus(filtered);
  };

  const debouncedSearch = debounce((value: string) => {
    setSearchTerm(value);
  }, 300);

  const handleCreateFoodMenu = () => {
    setEditingFoodMenu(null);
    setShowForm(true);
  };

  const handleEditFoodMenu = (foodMenu: FoodMenu) => {
    setEditingFoodMenu(foodMenu);
    setShowForm(true);
  };

  const handleDeleteFoodMenu = async (menuId: number) => {
    if (window.confirm('Are you sure you want to delete this food menu?')) {
      try {
        await foodMenuService.delete(menuId);
        toast.success('Food menu deleted successfully');
        fetchFoodMenus();
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete food menu');
      }
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingFoodMenu(null);
    fetchFoodMenus();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingFoodMenu(null);
  };

  const exportToCSV = () => {
    const csv = [
      ['Day', 'Breakfast', 'Lunch', 'Dinner'],
      ...filteredFoodMenus.map(menu => [
        menu.day,
        menu.breakfast.replace(/,/g, ';'),
        menu.lunch.replace(/,/g, ';'),
        menu.dinner.replace(/,/g, ';')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'food-menu.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const getTodayMenu = () => {
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
    return foodMenus.find(menu => menu.day === today);
  };

  const todayMenu = getTodayMenu();

  if (showForm) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {editingFoodMenu ? 'Edit Food Menu' : 'Add Food Menu'}
              </h1>
              <p className="text-gray-600">
                {editingFoodMenu ? 'Update food menu for the day' : 'Create a new food menu for a specific day'}
              </p>
            </div>
            <Button variant="outline" onClick={handleFormCancel}>
              Back to Food Menu
            </Button>
          </div>
          <FoodMenuForm
            foodMenu={editingFoodMenu || undefined}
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
            <h1 className="text-3xl font-bold text-gray-900">Food Menu Management</h1>
            <p className="text-gray-600">Manage weekly meal plans for hostel residents</p>
          </div>
          <Button onClick={handleCreateFoodMenu}>
            <Plus className="mr-2 h-4 w-4" />
            Add Menu
          </Button>
        </div>

        {/* Today's Menu Card */}
        {todayMenu && (
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-900">
                <Utensils className="mr-2 h-5 w-5" />
                Today's Menu - {todayMenu.day}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-start space-x-3">
                  <Coffee className="h-5 w-5 text-amber-600 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">Breakfast</h4>
                    <p className="text-sm text-gray-600 mt-1">{todayMenu.breakfast}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Sun className="h-5 w-5 text-orange-600 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">Lunch</h4>
                    <p className="text-sm text-gray-600 mt-1">{todayMenu.lunch}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Moon className="h-5 w-5 text-indigo-600 mt-1" />
                  <div>
                    <h4 className="font-medium text-gray-900">Dinner</h4>
                    <p className="text-sm text-gray-600 mt-1">{todayMenu.dinner}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Menus</CardTitle>
              <Utensils className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{foodMenus.length}</div>
              <p className="text-xs text-gray-500">Weekly meal plans</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Days Covered</CardTitle>
              <Sun className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{foodMenus.length}/7</div>
              <p className="text-xs text-gray-500">Days of the week</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Today's Menu</CardTitle>
              <Coffee className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {todayMenu ? 'Available' : 'Not Set'}
              </div>
              <p className="text-xs text-gray-500">
                {todayMenu ? 'Menu for today is ready' : 'No menu for today'}
              </p>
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
                    placeholder="Search menus by day or meal items..."
                    onChange={(e) => debouncedSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={exportToCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Food Menus Table */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Menu ({filteredFoodMenus.length})</CardTitle>
            <CardDescription>Manage your hostel meal plans</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <LoadingSpinner size="lg" />
              </div>
            ) : filteredFoodMenus.length === 0 ? (
              <div className="text-center py-12">
                <Utensils className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No menus found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm 
                    ? 'Try adjusting your search' 
                    : 'Get started by adding your first food menu'}
                </p>
                {!searchTerm && (
                  <div className="mt-6">
                    <Button onClick={handleCreateFoodMenu}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Menu
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Day</TableHead>
                      <TableHead>Breakfast</TableHead>
                      <TableHead>Lunch</TableHead>
                      <TableHead>Dinner</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFoodMenus.map((menu) => (
                      <TableRow key={menu.menu_id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center mr-3">
                              <span className="text-white text-xs font-medium">
                                {menu.day.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <div className="font-medium">{menu.day}</div>
                              {new Date().toLocaleDateString('en-US', { weekday: 'long' }) === menu.day && (
                                <div className="text-sm text-blue-600">Today</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <div className="flex items-start">
                              <Coffee className="mr-2 h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{menu.breakfast}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <div className="flex items-start">
                              <Sun className="mr-2 h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{menu.lunch}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <div className="flex items-start">
                              <Moon className="mr-2 h-4 w-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{menu.dinner}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditFoodMenu(menu)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteFoodMenu(menu.menu_id)}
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
