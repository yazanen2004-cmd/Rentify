import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { API_ROUTES } from '../config/api';
import {
  Download,
  Search,
  Filter,
  CreditCard,
  Building,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  MoreVertical,
  Banknote,
  Landmark,
  ArrowDownToLine
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const getStatusBadge = (status) => {
  switch (status) {
    case 'success':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" /> Success
        </span>
      );
    case 'processing':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          <Clock className="w-3.5 h-3.5" /> Processing
        </span>
      );
    case 'failed':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
          <XCircle className="w-3.5 h-3.5" /> Failed
        </span>
      );
    default:
      return null;
  }
};

const getMethodIcon = (method) => {
  switch (method) {
    case 'credit_card': return <CreditCard className="w-5 h-5 text-slate-500" />;
    case 'bank_transfer': return <Landmark className="w-5 h-5 text-slate-500" />;
    case 'paypal': return <Banknote className="w-5 h-5 text-slate-500" />;
    default: return <CreditCard className="w-5 h-5 text-slate-500" />;
  }
};

const getTypeLabel = (type) => {
  switch (type) {
    case 'booking_payment': return 'Booking Payment';
    case 'platform_commission': return 'Commission';
    case 'owner_payout': return 'Owner Payout';
    default: return type;
  }
};

const formatDate = (isoString) => {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
  }).format(date);
};

function SkeletonCard() {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-pulse flex items-start gap-4">
      <div className="w-16 h-16 bg-slate-200 rounded-xl" />
      <div>
        <div className="w-32 h-4 bg-slate-200 rounded" />
        <div className="w-40 h-8 bg-slate-200 rounded mt-2" />
      </div>
    </div>
  );
}

function SkeletonTable() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 animate-pulse p-6">
      <div className="w-40 h-6 bg-slate-200 rounded mb-6" />
      {[1,2,3,4,5].map(i => (
        <div key={i} className="flex gap-4 mb-4">
          <div className="w-24 h-4 bg-slate-200 rounded" />
          <div className="w-32 h-4 bg-slate-200 rounded" />
          <div className="w-20 h-4 bg-slate-200 rounded" />
          <div className="w-28 h-4 bg-slate-200 rounded" />
          <div className="w-16 h-4 bg-slate-200 rounded" />
        </div>
      ))}
    </div>
  );
}

export default function FinancialManagement() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(API_ROUTES.financials);
        if (res.data.success) setData(res.data.data);
      } catch (err) {
        console.error('Failed to fetch financials:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fmt = (n) => '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const summaryCards = useMemo(() => {
    if (!data) return [];
    return [
      { id: 1, title: 'Total Gross Volume', value: fmt(data.grossVolume), icon: Wallet, color: 'text-rentify-600', bg: 'bg-rentify-50' },
      { id: 2, title: `Platform Commission (${data.commissionRate}%)`, value: fmt(data.platformCommission), icon: Landmark, color: 'text-purple-600', bg: 'bg-purple-50' },
      { id: 3, title: 'Payouts to Owners', value: fmt(data.ownerPayouts), icon: Building, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    ];
  }, [data]);

  const filteredTransactions = useMemo(() => {
    if (!data) return [];
    const term = searchTerm.toLowerCase();
    return data.recentTransactions.filter(txn => {
      const matchesSearch = txn.recipient_name?.toLowerCase().includes(term) ||
                            String(txn.id).includes(searchTerm);
      const matchesStatus = statusFilter === 'all' || txn.status === statusFilter;
      const matchesType = typeFilter === 'all' || txn.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [data, searchTerm, statusFilter, typeFilter]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fcf9f8] p-6 md:p-8 font-sans text-slate-800">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="w-64 h-8 bg-slate-200 rounded animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => <SkeletonCard key={i} />)}
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-pulse h-80" />
          <SkeletonTable />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#fcf9f8] p-6 md:p-8 font-sans text-slate-800">
        <div className="max-w-7xl mx-auto text-center py-20">
          <h1 className="text-2xl font-bold text-slate-900">Unable to load financial data</h1>
          <p className="text-slate-500 mt-2">Please check your connection and try again.</p>
          <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcf9f8] p-6 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-8">

        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Financial Management</h1>
              <p className="text-slate-500 mt-1">Overview of platform revenue, commissions, and payouts.</p>
            </div>
            <button className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors shadow-sm">
              <Download className="w-4 h-4" /> Download Statement
            </button>
          </div>
        </div>

        {/* Financial Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {summaryCards.map((card, i) => (
            <div
              key={card.id}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start gap-4"
            >
              <div className={`p-4 rounded-xl ${card.bg} ${card.color} flex-shrink-0`}>
                <card.icon className="w-7 h-7" />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-medium">{card.title}</p>
                <p className="text-3xl font-black text-slate-900 mt-1 tracking-tight">{card.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Revenue Chart */}
        <div
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <h2 className="text-xl font-bold text-slate-900 mb-6">Revenue & Commission Breakdown</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyRevenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 14 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 14 }} tickFormatter={(v) => `$${v/1000}k`} />
                <RechartsTooltip
                  contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value, name) => [`$${value.toLocaleString()}`, name === 'revenue' ? 'Revenue' : 'Commission']}
                />
                <Legend wrapperStyle={{ paddingTop: '1rem' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#ba0036" radius={[6, 6, 0, 0]} />
                <Bar dataKey="commission" name="Commission" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transactions Table */}
        <div
          className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-xl font-bold text-slate-900">Transaction History</h2>
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by ID or name..."
                  className="w-full pl-9 pr-4 py-2 bg-[#fcf9f8] border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rentify-400/30 focus:border-rentify-400 focus:bg-white transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="relative w-full sm:w-auto text-sm">
                <select
                  className="w-full sm:w-auto appearance-none bg-[#fcf9f8] border border-slate-200 rounded-lg pl-3 pr-8 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rentify-400/30 focus:border-rentify-400 cursor-pointer"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">All Types</option>
                  <option value="booking_payment">Booking Payments</option>
                  <option value="platform_commission">Commissions</option>
                  <option value="owner_payout">Owner Payouts</option>
                </select>
                <Filter className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
              <div className="relative w-full sm:w-auto text-sm">
                <select
                  className="w-full sm:w-auto appearance-none bg-[#fcf9f8] border border-slate-200 rounded-lg pl-3 pr-8 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-rentify-400/30 focus:border-rentify-400 cursor-pointer"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="success">Success</option>
                  <option value="processing">Processing</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#fcf9f8] text-slate-500 text-xs font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 whitespace-nowrap">TXN ID</th>
                  <th className="px-6 py-4 whitespace-nowrap">Type</th>
                  <th className="px-6 py-4 whitespace-nowrap">Recipient</th>
                  <th className="px-6 py-4 whitespace-nowrap">Amount</th>
                  <th className="px-6 py-4 whitespace-nowrap text-center">Method</th>
                  <th className="px-6 py-4 whitespace-nowrap">Date</th>
                  <th className="px-6 py-4 whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((txn) => (
                    <tr key={txn.id} className="hover:bg-[#fcf9f8] transition-colors">
                      <td className="px-6 py-4 font-mono text-sm text-slate-600 whitespace-nowrap">
                        TXN-{String(txn.id).padStart(5, '0')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-xs font-semibold px-2 py-1 rounded-md ${
                          txn.type === 'booking_payment' ? 'bg-rentify-50 text-rentify-700' :
                          txn.type === 'platform_commission' ? 'bg-purple-50 text-purple-700' :
                          'bg-emerald-50 text-emerald-700'
                        }`}>
                          {getTypeLabel(txn.type)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                            {txn.recipient_name?.split(' ').map(w => w[0]).join('').slice(0, 2)}
                          </div>
                          <span className="font-semibold text-slate-800">{txn.recipient_name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-900 font-bold">
                        ${parseFloat(txn.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center" title={txn.payment_method}>
                          {getMethodIcon(txn.payment_method)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {formatDate(txn.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(txn.status)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <Search className="w-8 h-8 mb-3 text-slate-300" />
                        <p className="text-base font-medium">No transactions found</p>
                        <p className="text-sm mt-1 text-slate-400">Try adjusting your search or filters.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
