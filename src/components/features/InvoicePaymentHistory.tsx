'use client';
import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { CheckCircle } from 'lucide-react';

interface InvoicePaymentHistoryProps {
  invoiceStatistics: any;
  dateRange: any;
  setDateRange: (val: any) => void;
  dateRangeText: string;
  paymentHistory: any[];
}

export const InvoicePaymentHistory: React.FC<InvoicePaymentHistoryProps> = ({
  invoiceStatistics,
  dateRange,
  setDateRange,
  dateRangeText,
  paymentHistory,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-primary mb-4">Invoice Statistics</h2>
          <div className="mb-4">
            <DateRangePicker value={dateRange} onChange={setDateRange} placeholder={dateRangeText} />
          </div>
          <div className="space-y-3">
            {[
              { label: 'Total Earnings', val: invoiceStatistics.invoiced, color: 'bg-purple-600' },
              { label: 'Received', val: invoiceStatistics.received, color: 'bg-green-600' },
              { label: 'Pending', val: invoiceStatistics.outstanding, color: 'bg-purple-600' },
              { label: 'Offline', val: invoiceStatistics.total, color: 'bg-red-600' },
            ].map((stat, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${stat.color}`} />
                  <span className="text-sm text-secondary">{stat.label}</span>
                </div>
                <span className="text-lg font-bold text-primary">{stat.val}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold text-primary mb-4">Payments History</h2>
          <div className="space-y-3">
            {paymentHistory.length === 0 ? (
              <p className="text-sm text-secondary text-center py-4">No recent history invoices recorded</p>
            ) : (
              paymentHistory.slice(0,3).map((payment) => (
                <div key={payment.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                      <span className={`text-xs font-bold ${payment.method === 'Paypal' ? 'text-blue-600' : 'text-purple-600'}`}>
                        {payment.method === 'Paypal' ? 'PP' : 'S'}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary">{payment.method} #{payment.invoiceNumber}</p>
                      <p className="text-xs text-secondary">{payment.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-primary">{payment.amount}</span>
                    {payment.status === 'Paid' && <CheckCircle className="w-5 h-5 text-green-600" />}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};