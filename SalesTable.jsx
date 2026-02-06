import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, MoreHorizontal, CreditCard, Banknote, ArrowRightLeft, ArrowUpDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const statusConfig = {
  pending: { label: "Pendiente", class: "bg-amber-100 text-amber-700 border-amber-200" },
  completed: { label: "Completada", class: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  cancelled: { label: "Cancelada", class: "bg-red-100 text-red-700 border-red-200" },
  refunded: { label: "Reembolsada", class: "bg-gray-100 text-gray-700 border-gray-200" }
};

const paymentIcons = {
  cash: Banknote,
  card: CreditCard,
  transfer: ArrowRightLeft,
  other: MoreHorizontal
};

export default function SalesTable({ sales, onViewDetails, onStatusChange, onSort }) {
  const PaymentIcon = ({ method }) => {
    const Icon = paymentIcons[method] || MoreHorizontal;
    return <Icon className="w-4 h-4 text-gray-500" />;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50 hover:bg-gray-50">
            <TableHead className="font-semibold text-gray-700">
              <button 
                onClick={() => onSort('customer_name')}
                className="flex items-center gap-2 hover:text-gray-900"
              >
                Cliente
                <ArrowUpDown className="w-3 h-3" />
              </button>
            </TableHead>
            <TableHead className="font-semibold text-gray-700">
              <button 
                onClick={() => onSort('created_date')}
                className="flex items-center gap-2 hover:text-gray-900"
              >
                Fecha
                <ArrowUpDown className="w-3 h-3" />
              </button>
            </TableHead>
            <TableHead className="font-semibold text-gray-700">
              <button 
                onClick={() => onSort('total_amount')}
                className="flex items-center gap-2 hover:text-gray-900"
              >
                Monto
                <ArrowUpDown className="w-3 h-3" />
              </button>
            </TableHead>
            <TableHead className="font-semibold text-gray-700">Pago</TableHead>
            <TableHead className="font-semibold text-gray-700">Estado</TableHead>
            <TableHead className="font-semibold text-gray-700 text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <AnimatePresence>
            {sales.map((sale, index) => (
              <motion.tr
                key={sale.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: index * 0.03 }}
                className="group hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
              >
                <TableCell>
                  <div>
                    <p className="font-medium text-gray-900">{sale.customer_name}</p>
                    {sale.customer_email && (
                      <p className="text-sm text-gray-500">{sale.customer_email}</p>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-gray-600">
                  {format(new Date(sale.created_date), "dd MMM yyyy", { locale: es })}
                  <p className="text-xs text-gray-400">
                    {format(new Date(sale.created_date), "HH:mm")}
                  </p>
                </TableCell>
                <TableCell>
                  <span className="font-semibold text-gray-900">
                    ${sale.total_amount?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <PaymentIcon method={sale.payment_method} />
                    <span className="text-sm text-gray-600 capitalize">
                      {sale.payment_method === 'cash' ? 'Efectivo' : 
                       sale.payment_method === 'card' ? 'Tarjeta' :
                       sale.payment_method === 'transfer' ? 'Transferencia' : 'Otro'}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge 
                    variant="outline" 
                    className={`${statusConfig[sale.status]?.class} font-medium`}
                  >
                    {statusConfig[sale.status]?.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDetails(sale)}
                      className="h-8 px-3 text-sm"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Ver
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => onStatusChange(sale, 'completed')}>
                          Marcar completada
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onStatusChange(sale, 'cancelled')}>
                          Cancelar venta
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onStatusChange(sale, 'refunded')}>
                          Reembolsar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </motion.tr>
            ))}
          </AnimatePresence>
        </TableBody>
      </Table>
      
      {sales.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-gray-500">No hay ventas registradas</p>
        </div>
      )}
    </div>
  );
}