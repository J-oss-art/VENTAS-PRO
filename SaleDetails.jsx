import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Calendar, CreditCard, FileText, Package } from 'lucide-react';

const statusConfig = {
  pending: { label: "Pendiente", class: "bg-amber-100 text-amber-700 border-amber-200" },
  completed: { label: "Completada", class: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  cancelled: { label: "Cancelada", class: "bg-red-100 text-red-700 border-red-200" },
  refunded: { label: "Reembolsada", class: "bg-gray-100 text-gray-700 border-gray-200" }
};

export default function SaleDetails({ sale, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4 flex items-center justify-between sticky top-0">
          <h2 className="text-xl font-semibold text-white">Detalles de la Venta</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{sale.customer_name}</h3>
              {sale.customer_email && (
                <p className="text-gray-500 mt-1">{sale.customer_email}</p>
              )}
            </div>
            <Badge 
              variant="outline" 
              className={`${statusConfig[sale.status]?.class} font-medium text-sm px-3 py-1`}
            >
              {statusConfig[sale.status]?.label}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-500">Fecha</p>
                <p className="font-semibold text-gray-900">
                  {format(new Date(sale.created_date), "dd MMM yyyy", { locale: es })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <CreditCard className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-500">Método de Pago</p>
                <p className="font-semibold text-gray-900 capitalize">
                  {sale.payment_method === 'cash' ? 'Efectivo' : 
                   sale.payment_method === 'card' ? 'Tarjeta' :
                   sale.payment_method === 'transfer' ? 'Transferencia' : 'Otro'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
              <Package className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-xs text-gray-500">Total</p>
                <p className="font-bold text-xl text-blue-600">
                  ${sale.total_amount?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {sale.products && sale.products.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                <Package className="w-4 h-4" />
                Productos
              </h4>
              <div className="space-y-2">
                {sale.products.map((product, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">
                        {product.quantity} x ${product.unit_price?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <p className="font-semibold text-gray-900">
                      ${product.total?.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {sale.notes && (
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Notas
              </h4>
              <p className="text-gray-600 bg-gray-50 p-4 rounded-lg">{sale.notes}</p>
            </div>
          )}

          <div className="pt-4 border-t border-gray-200">
            <Button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600"
            >
              Cerrar
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}