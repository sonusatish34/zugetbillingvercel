'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  User,
} from 'lucide-react';

import { API_BASE_URL } from '@/api/config';

const BASE_API_URL = `${API_BASE_URL}/admin/online-orders`;
const PAGE_SIZE = 10;

export default function OrdersTable({ status = 'booked' }) {
  const [previewImage, setPreviewImage] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [expandedRowId, setExpandedRowId] = useState(null);

  const offset = (page - 1) * PAGE_SIZE;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  // Reset page & expanded row when status changes
  useEffect(() => {
    setPage(1);
    setExpandedRowId(null);
  }, [status]);

  useEffect(() => {
    fetchOrders();
  }, [page, status]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const userPhone = localStorage.getItem('user_phone') || '';
      const token = localStorage.getItem(`${userPhone}_token`) || '';

      const res = await fetch(`${BASE_API_URL}?status=${status}`, {
        headers: {
          accept: 'application/json',
          Authorization: `${token}`,
        },
      });

      const json = await res.json();

      if (json.status === 'success') {
        const results = json.data?.results || [];
        // console.log(results,'llllllllllll');
        
        setTotalCount(results.length);
        setOrders(results);
      }
    } catch (err) {
      console.error(`Error fetching orders for status [${status}]:`, err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= TABLE COLUMNS ================= */
  const columns = useMemo(
    () => [
      {
        header: 'Order ID',
        accessorKey: '_id',
        cell: ({ row }) => `#${row.original._id}`,
      },
      {
        header: 'Product',
        accessorKey: 'items_json',
        cell: ({ row }) => {
          const items = row.original.items_json || [];
          return (
            <div className="max-w-xs">
              {items.slice(0, 2).map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 py-1">
                  <div className="w-6 h-6 bg-gray-100 rounded overflow-hidden shrink-0">
                    <img
                      src={
                        item.item_image ||
                        'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=120&q=80'
                      }
                      alt={item.item_name || 'Product'}
                      className="w-full h-full object-cover cursor-zoom-in"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewImage(item.item_image);
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-xs truncate">
                      {item.item_name || 'Jeans'}
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {item.brand || 'Denim Hike'}
                    </div>
                  </div>
                </div>
              ))}
              {items.length > 2 && (
                <div className="text-xs text-gray-500 font-medium mt-0.5">
                  +{items.length - 2} more
                </div>
              )}
            </div>
          );
        },
      },
      {
        header: 'Delivery',
        accessorKey: 'delivery_location',
        cell: ({ row }) => (
          <div className="max-w-md">
            <div
              className="font-medium text-xs truncate w-36 text-slate-700"
              title={row.original.delivery_location}
            >
              {row.original.delivery_location || 'Medipally, Hyderabad'}
            </div>
            <div className="text-xs text-gray-400">
              Fee: ₹{row.original.delivery_price || 0}
            </div>
          </div>
        ),
      },
      {
        header: 'Amount',
        accessorKey: 'final_amount',
        cell: ({ row }) => (
          <div className="text-left">
            <div className="font-semibold text-slate-900">
              ₹{row.original.final_amount}
            </div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              {row.original.payment_method}
            </div>
          </div>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => {
          const itemStatus = row.original.status?.toLowerCase();
          const badgeStyles = {
            booked: 'bg-blue-50 text-blue-600 border-blue-100',
            delivered: 'bg-emerald-50 text-emerald-600 border-emerald-100',
            completed: 'bg-indigo-50 text-indigo-600 border-indigo-100',
            cancelled: 'bg-rose-50 text-rose-600 border-rose-100',
          };

          return (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${
                badgeStyles[itemStatus] || 'bg-slate-50 text-slate-600 border-slate-100'
              }`}
            >
              {row.original.status}
            </span>
          );
        },
      },
      {
        header: 'Date',
        accessorKey: 'created_on',
        cell: ({ row }) => {
          const date = new Date(row.original.created_on).toLocaleDateString();
          return <span className="text-xs font-medium text-slate-600">{date}</span>;
        },
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => {
          const isCurrentExpanded = expandedRowId === row.original._id;
          return (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setExpandedRowId(isCurrentExpanded ? null : row.original._id);
              }}
              className="flex items-center gap-1.5 ml-auto text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50/50 hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <span>{isCurrentExpanded ? 'Show less' : 'Show more'}</span>
              {isCurrentExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          );
        },
      },
    ],
    [expandedRowId]
  );

  const table = useReactTable({
    data: orders,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <main className="space-y-6 max-w-[1600px] mx-auto antialiased">
      <div className="rounded-2xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
        {/* Top Filter Bar */}
        <div className="flex flex-col sm:flex-row justify-between gap-3 p-5 border-b border-slate-100 bg-white">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" />
            <input
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm bg-slate-50/50 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium placeholder:text-slate-400"
              placeholder="Search orders by customer, item, or location…"
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
            />
          </div>
          <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer text-slate-700">
            <SlidersHorizontal className="w-4 h-4 text-slate-500" />
            Filters
          </button>
        </div>

        {/* Core Table Assembly */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/70 border-b border-slate-100">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      onClick={header.column.getToggleSortingHandler()}
                      className="px-6 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-slate-500 cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-1.5">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-400">
                    Loading orders...
                  </td>
                </tr>
              ) : table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => {
                  const isExpanded = expandedRowId === row.original._id;
                  const items = row.original.items_json || [];

                  return (
                    <React.Fragment key={row.id}>
                      {/* Primary Row */}
                      <tr
                        className={`hover:bg-slate-50/40 transition-colors cursor-pointer ${
                          isExpanded ? 'bg-indigo-50/10' : ''
                        }`}
                        onClick={() =>
                          setExpandedRowId(isExpanded ? null : row.original._id)
                        }
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td
                            key={cell.id}
                            className="px-6 py-4 whitespace-nowrap text-slate-700 text-xs sm:text-sm"
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </tr>

                      {/* Sub-Row Detail Drawer */}
                      {isExpanded && (
                        <tr>
                          <td
                            colSpan={columns.length}
                            className="bg-slate-50/60 p-4 sm:p-6 border-t border-b border-slate-100"
                          >
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
                              {/* Left Box Component: Order Line Items */}
                              <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/60 shadow-xs overflow-hidden">
                                <div className="px-5 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/40">
                                  <h3 className="font-bold text-sm tracking-tight text-slate-800">
                                    Order List :{' '}
                                    <span className="text-indigo-600">
                                      {items.length}
                                    </span>
                                  </h3>
                                  <span className="font-bold text-sm text-indigo-600">
                                    ₹{row.original.final_amount}/-
                                  </span>
                                </div>

                                <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto">
                                  {items.map((item, index) => (
                                    <div
                                      key={index}
                                      className="p-4 flex items-start gap-4 hover:bg-slate-50/30 transition-colors"
                                    >
                                      <div className="w-14 h-14 bg-slate-100 rounded-lg overflow-hidden shrink-0 border border-slate-200/40">
                                        <img
                                          src={
                                            item.item_image ||
                                            'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=120&q=80'
                                          }
                                          alt={item.item_name}
                                          className="w-full h-full object-cover"
                                        />
                                      </div>
                                      <div className="flex-1 min-w-0 space-y-0.5">
                                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                                          {item.item_name || 'Flying Machine T-Shirt'}
                                        </h4>
                                        <p className="text-xs font-semibold text-slate-400">
                                          Item Id :{' '}
                                          <span className="text-slate-600 font-mono">
                                            {item._id || '14545'}
                                          </span>
                                        </p>
                                        <p className="text-xs font-medium text-slate-500">
                                          Qty : {item.quantity || 1}
                                        </p>
                                        <p className="text-xs font-medium text-slate-500">
                                          Size :{' '}
                                          <span className="font-semibold text-slate-700">
                                            {item.size || 'XL'}
                                          </span>
                                        </p>
                                      </div>
                                      <div className="font-bold text-xs sm:text-sm text-slate-800 shrink-0">
                                        ₹{item.price || row.original.final_amount}/-
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Right Box Components Stack */}
                              <div className="space-y-6">
                                {/* Delivery Boy Details */}
                                <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-xs space-y-4">
                                  <h3 className="font-bold text-sm tracking-tight text-slate-800 border-b border-slate-100 pb-2">
                                    Delivery Boy Details
                                  </h3>
                                  <div className="flex items-center gap-3.5">
                                    <div className="w-11 h-11 bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-center shrink-0">
                                      <User className="w-5 h-5 text-slate-400" />
                                    </div>
                                    <div className="min-w-0 space-y-0.5">
                                      <p className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                                        {row.original.name || 'Dasari Chandra Sh.....'}
                                      </p>
                                      <p className="text-xs font-semibold text-slate-500 font-mono">
                                        {row.original.mobile || '6303968115'}
                                      </p>
                                      <span className="inline-block text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md mt-0.5">
                                        Assigned 7 : 30 AM
                                      </span>
                                    </div>
                                  </div>
                                  <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs font-bold text-slate-700">
                                    <span>Order Earnings :</span>
                                    <span className="text-slate-900 font-mono">₹400</span>
                                  </div>
                                </div>

                                {/* Financial Breakdown */}
                                <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-xs space-y-3.5">
                                  <h3 className="font-bold text-sm tracking-tight text-slate-800 border-b border-slate-100 pb-2">
                                    Payment Details
                                  </h3>

                                  <div className="space-y-2 text-xs font-medium text-slate-500">
                                    <div className="flex justify-between items-center">
                                      <span>Items Price</span>
                                      <span className="text-slate-800 font-mono">
                                        ₹{row.original.product_price || row.original.final_amount}
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center text-rose-500 font-semibold">
                                      <span>Discount</span>
                                      <span className="font-mono">
                                        -{row.original.discount_applied || 0}
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>Delivery Fee</span>
                                      <span className="text-slate-800 font-mono">
                                        ₹{row.original.delivery_price || 0}
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>Platform Fee</span>
                                      <span className="text-slate-800 font-mono">
                                        ₹{row.original.convenience_fee || 0}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="pt-3 border-t border-dashed border-slate-200 flex justify-between items-center text-xs font-bold text-slate-900 bg-slate-50/50 -mx-5 px-5 py-2.5 rounded-b-xl">
                                    <span className="uppercase tracking-wider text-slate-500 text-[10px]">
                                      Total Earning
                                    </span>
                                    <span className="text-sm font-mono text-indigo-600">
                                      ₹{row.original.amount_paid}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center text-gray-500">
                    No orders found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {totalCount > PAGE_SIZE && (
          <div className="flex flex-col sm:flex-row items-center justify-between p-5 border-t bg-slate-50/50 text-xs sm:text-sm">
            <span className="text-slate-600 font-medium">
              Showing {Math.min(offset + 1, totalCount)}–{Math.min(offset + PAGE_SIZE, totalCount)} of{' '}
              {totalCount.toLocaleString()} orders
            </span>
            <div className="flex items-center gap-2 mt-2 sm:mt-0">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Previous
              </button>
              <span className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-bold text-xs text-slate-700">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Media Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-slate-950/90 z-10000 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setPreviewImage('')}
        >
          <img
            src={previewImage}
            className="max-w-full max-h-[90vh] rounded-xl shadow-2xl object-contain animate-in zoom-in-95 duration-150"
            alt="Full Preview"
          />
        </div>
      )}

      <footer className="flex justify-between text-xs font-medium text-slate-400 border-t border-slate-200/60 pt-4">
        <p>© 2026 ZuGet Operations</p>
        <p>Version 1.3.8</p>
      </footer>
    </main>
  );
}