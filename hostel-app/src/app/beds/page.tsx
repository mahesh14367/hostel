'use client';

import { useEffect, useState } from 'react';
import { MainLayout } from '@/components/layout/main-layout';
import { BedForm } from '@/components/forms/bed-form';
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
  Bed as BedIcon,
  Building,
  Filter,
  Download
} from 'lucide-react';
import { bedService, roomService } from '@/lib/api/services';
import { Bed, CreateBedRequest, UpdateBedRequest, Room } from '@/lib/types';
import { formatCurrency, getStatusColor } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { debounce } from '@/lib/utils';

export default function BedsPage() {
  const [beds, setBeds] = useState<Bed[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filteredBeds, setFilteredBeds] = useState<Bed[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roomFilter, setRoomFilter] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingBed, setEditingBed] = useState<Bed | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    filterBeds();
  }, [beds, searchTerm, statusFilter, roomFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bedsResponse, roomsResponse] = await Promise.all([
        bedService.getAll(),
        roomService.getAll(),
      ]);
      setBeds(bedsResponse.data);
      setRooms(roomsResponse.data);
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const filterBeds = () => {
    let filtered = [...beds];

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(bed =>
        bed.bed_number.toString().includes(searchTerm) ||
        (bed.room_type && bed.room_type.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(bed => bed.status === statusFilter);
    }

    // Filter by room
    if (roomFilter !== 'all') {
      filtered = filtered.filter(bed => bed.room_id === parseInt(roomFilter));
    }

    setFilteredBeds(filtered);
  };

  const debouncedSearch = debounce((value: string) => {
    setSearchTerm(value);
  }, 300);

  const handleCreateBed = () => {
    setEditingBed(null);
    setShowForm(true);
  };

  const handleEditBed = (bed: Bed) => {
    setEditingBed(bed);
    setShowForm(true);
  };

  const handleDeleteBed = async (bedId: number) => {
    if (window.confirm('Are you sure you want to delete this bed?')) {
      try {
        await bedService.delete(bedId);
        toast.success('Bed deleted successfully');
        fetchData();
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete bed');
      }
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingBed(null);
    fetchData();
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingBed(null);
  };

  const exportToCSV = () => {
    const csv = [
      ['Bed ID', 'Room ID', 'Room Type', 'Bed Number', 'Status'],
      ...filteredBeds.map(bed => [
        bed.bed_id.toString(),
        bed.room_id.toString(),
        bed.room_type || 'N/A',
        bed.bed_number.toString(),
        bed.status
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'beds.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const getRoomType = (roomId: number): string => {
    const room = rooms.find(r => r.room_id === roomId);
    return room ? room.room_type : 'Unknown';
  };

  if (showForm) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {editingBed ? 'Edit Bed' : 'Add New Bed'}
              </h1>
              <p className="text-gray-600">
                {editingBed ? 'Update bed information' : 'Create a new bed in the hostel'}
              </p>
            </div>
            <Button variant="outline" onClick={handleFormCancel}>
              Back to Beds
            </Button>
          </div>
          <BedForm
            bed={editingBed || undefined}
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
            <h1 className="text-3xl font-bold text-gray-900">Bed Management</h1>
            <p className="text-gray-600">Manage hostel beds and their allocation</p>
          </div>
          <Button onClick={handleCreateBed}>
            <Plus className="mr-2 h-4 w-4" />
            Add Bed
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Beds</CardTitle>
              <BedIcon className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{beds.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available</CardTitle>
              <div className="h-4 w-4 bg-green-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {beds.filter(b => b.status === 'available').length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupied</CardTitle>
              <div className="h-4 w-4 bg-red-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {beds.filter(b => b.status === 'occupied').length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
              <div className="h-4 w-4 bg-yellow-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">
                {beds.filter(b => b.status === 'maintenance').length}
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
                    placeholder="Search beds..."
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
                  <option value="all">All Status</option>
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </select>
                <select
                  value={roomFilter}
                  onChange={(e) => setRoomFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Rooms</option>
                  {rooms.map((room) => (
                    <option key={room.room_id} value={room.room_id}>
                      Room #{room.room_id} - {room.room_type}
                    </option>
                  ))}
                </select>
                <Button variant="outline" onClick={exportToCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Beds Table */}
        <Card>
          <CardHeader>
            <CardTitle>Beds ({filteredBeds.length})</CardTitle>
            <CardDescription>Manage your hostel beds</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <LoadingSpinner size="lg" />
              </div>
            ) : filteredBeds.length === 0 ? (
              <div className="text-center py-12">
                <BedIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No beds found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchTerm || statusFilter !== 'all' || roomFilter !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'Get started by adding your first bed'}
                </p>
                {!searchTerm && statusFilter === 'all' && roomFilter === 'all' && (
                  <div className="mt-6">
                    <Button onClick={handleCreateBed}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Bed
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Bed ID</TableHead>
                    <TableHead>Room</TableHead>
                    <TableHead>Bed Number</TableHead>
                    <TableHead>Room Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBeds.map((bed) => (
                    <TableRow key={bed.bed_id}>
                      <TableCell className="font-medium">#{bed.bed_id}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Building className="mr-2 h-4 w-4 text-gray-400" />
                          Room #{bed.room_id}
                        </div>
                      </TableCell>
                      <TableCell>{bed.bed_number}</TableCell>
                      <TableCell>{getRoomType(bed.room_id)}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(bed.status)}>
                          {bed.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditBed(bed)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteBed(bed.bed_id)}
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
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
