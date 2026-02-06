import React, { useState, useMemo } from 'react';
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnimatePresence } from "framer-motion";
import { Plus, Search, TrendingUp, DollarSign, ShoppingCart, CheckCircle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import StatsCard from "../components/sales/StatsCard";
import SalesTable from "../components/sales/SalesTable";
import SaleForm from "../components/sales/SaleForm";
import SaleDetails from "../components/sales/SaleDetails";

export default function SalesPage() {
  const [showForm, setShowForm] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('created_date');
  const [sortOrder, setSortOrder] = useState('desc');

  const queryClient = useQueryClient();

  const { data: sales = [], isLoading } = useQuery({
    queryKey: ['sales'],
    queryFn: () => base44.entities.Sale.list(),
  });

  const createSaleMutation = useMutation({
    mutationFn: (saleData) => base44.entities.Sale.create(saleData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
      setShowForm(false);
    },
  });

  const updateSaleMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Sale.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales'] });
    },
  });

  const handleSubmit = async (saleData) => {
    await createSaleMutation.mutateAsync(saleData);
  };

  const handleStatusChange = async (sale, newStatus) => {
    await updateSaleMutation.mutateAsync({
      id: sale.id,
      data: { ...sale, status: newStatus }
    });
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const filteredAndSortedSales = useMemo(() => {
    let filtered = sales.filter(sale => {
      const matchesSearch = sale.customer_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           sale.customer_email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || sale.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (sortField === 'created_date') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [sales, searchTerm, statusFilter, sortField, sortOrder]);

  const stats = useMemo(() => {
    const total = sales.reduce((sum, sale) => sum + (sale.total_amount || 0), 0);
    const completed = sales.filter(s => s.status === 'completed');
    const completedTotal = completed.reduce((sum, sale) => sum + (sale.total_amount || 0), 0);
    const pending = sales.filter(s => s.status === 'pending').length;

    return {
      totalSales: sales.length,
      totalRevenue: total,
      completedSales: completed.length,
      completedRevenue: completedTotal,
      pendingSales: pending
    };
  }, [sales]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Ventas</h1>
            <p className="text-gray-500 mt-2">Gestiona todas tus ventas en un solo lugar</p>
          </div>
          <Button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-lg"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nueva Venta
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Ventas"
            value={stats.totalSales}
            icon={ShoppingCart}
            color="blue"
          />
          <StatsCard
            title="Ingresos Totales"
            value={`$${stats.totalRevenue.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`}
            icon={DollarSign}
            color="green"
          />
          <StatsCard
            title="Completadas"
            value={stats.completedSales}
            subtitle={`$${stats.completedRevenue.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`}
            icon={CheckCircle}
            color="purple"
          />
          <StatsCard
            title="Pendientes"
            value={stats.pendingSales}
            icon={TrendingUp}
            color="gold"
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Buscar por cliente o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48 h-11">
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="pending">Pendiente</SelectItem>
                <SelectItem value="completed">Completada</SelectItem>
                <SelectItem value="cancelled">Cancelada</SelectItem>
                <SelectItem value="refunded">Reembolsada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <SalesTable
            sales={filteredAndSortedSales}
            onViewDetails={setSelectedSale}
            onStatusChange={handleStatusChange}
            onSort={handleSort}
          />
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full py-8">
              <SaleForm
                onSubmit={handleSubmit}
                onCancel={() => setShowForm(false)}
                isLoading={createSaleMutation.isPending}
              />
            </div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedSale && (
          <SaleDetails
            sale={selectedSale}
            onClose={() => setSelectedSale(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}