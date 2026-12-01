import React, { useState } from 'react';
import { Download, Plus, Send, Trash2 } from 'lucide-react';
import { AdminLayout } from '../../components/layout/PortalLayouts';
import { GenericStatusBadge, MiniBarChart, Modal } from '../../components/ui/Primitives';
import { useTatito } from '../../store/TatitoContext';
import { Coupon, ServiceType } from '../../types/tatito';

export const AdminZonesPage: React.FC = () => {
  const { zones, upsertZoneAdmin } = useTatito();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [areasText, setAreasText] = useState('');
  const [mult, setMult] = useState(1.0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    upsertZoneAdmin({
      id: `zone_${Date.now()}`,
      name: name.trim(),
      city: city.trim(),
      areas: areasText.split(',').map((a) => a.trim()).filter(Boolean),
      pickupAvailable: true,
      dropAvailable: true,
      surchargeMultiplier: mult,
      isActive: true,
    });
    setName('');
    setAreasText('');
    setShowAdd(false);
  };

  return (
    <AdminLayout title="Zone Management">
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Service Zone
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {zones.map((z) => (
            <div key={z.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold uppercase text-brand-700">{z.city}</div>
                  <h2 className="text-base font-bold text-slate-900 font-display">{z.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => upsertZoneAdmin({ ...z, isActive: !z.isActive })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                    z.isActive ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {z.isActive ? 'Active' : 'Inactive'}
                </button>
              </div>
              <div className="text-xs text-slate-600">Areas: {z.areas.join(', ')}</div>
              <div className="text-xs font-mono text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
                <span>Multiplier: {z.surchargeMultiplier}x</span>
                <span>
                  Pickup: {z.pickupAvailable ? 'Yes' : 'No'} · Drop: {z.dropAvailable ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Create Service Zone" maxWidth="max-w-md">
        <form onSubmit={handleAdd} className="space-y-3">
          <input required placeholder="Zone Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          <input required placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          <input required placeholder="Areas (comma separated)" value={areasText} onChange={(e) => setAreasText(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          <input type="number" step="0.05" min="0.8" max="2.5" value={mult} onChange={(e) => setMult(Number(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono" />
          <button type="submit" className="w-full py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold">
            Save Zone
          </button>
        </form>
      </Modal>
    </AdminLayout>
  );
};

export const AdminPricingPage: React.FC = () => {
  const { pricingRules, updatePricingRuleAdmin } = useTatito();

  return (
    <AdminLayout title="Configurable Pricing Rules">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <p className="text-xs text-slate-600">
          Updates here immediately change fare quotes across the Customer Website, Booking Checkout, and Mobile Views.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2 pr-3">Service</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Base (₹)</th>
                <th className="py-2 pr-3">/km (₹)</th>
                <th className="py-2 pr-3">/hr (₹)</th>
                <th className="py-2 pr-3">Min Fare (₹)</th>
                <th className="py-2 pr-3">Tax (%)</th>
                <th className="py-2">Comm (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pricingRules.map((rule) => (
                <tr key={rule.id}>
                  <td className="py-2.5 pr-3 uppercase text-xs font-semibold text-brand-700">
                    {rule.serviceType}
                  </td>
                  <td className="py-2.5 pr-3 font-semibold">{rule.vehicleCategory}</td>
                  {(['baseFare', 'perKmRate', 'perHourRate', 'minimumFare', 'taxPercentage', 'commissionPercentage'] as const).map(
                    (field) => (
                      <td key={field} className="py-2 pr-3">
                        <input
                          type="number"
                          value={rule[field]}
                          onChange={(e) =>
                            updatePricingRuleAdmin({
                              ...rule,
                              [field]: Number(e.target.value),
                            })
                          }
                          className="w-20 h-8 px-2 rounded border border-slate-300 font-mono text-xs"
                        />
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminCouponsPage: React.FC = () => {
  const { coupons, upsertCouponAdmin, deleteCouponAdmin } = useTatito();
  const [showAdd, setShowAdd] = useState(false);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [discountType, setDiscountType] = useState<'fixed' | 'percentage'>('fixed');
  const [discountValue, setDiscountValue] = useState(100);
  const [minBooking, setMinBooking] = useState(300);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const cpn: Coupon = {
      id: `cpn_${Date.now()}`,
      code: code.trim().toUpperCase(),
      title: title.trim() || `Save with ${code.toUpperCase()}`,
      description: 'Created from Admin Coupon Console.',
      discountType,
      discountValue,
      minBookingAmount: minBooking,
      maxDiscount: discountType === 'fixed' ? discountValue : 250,
      validFrom: '2026-01-01',
      validUntil: '2027-12-31',
      usageLimit: 500,
      usedCount: 0,
      eligibleServices: ['local', 'outstation', 'airport', 'rental'] as ServiceType[],
      isActive: true,
    };
    upsertCouponAdmin(cpn);
    setCode('');
    setTitle('');
    setShowAdd(false);
  };

  return (
    <AdminLayout title="Coupons & Offers">
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Create Coupon
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Usage</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{c.code}</td>
                  <td className="py-3 px-4 text-slate-700">{c.title}</td>
                  <td className="py-3 px-4 font-mono text-xs">
                    {c.discountType === 'fixed' ? `₹${c.discountValue}` : `${c.discountValue}%`} (Min ₹{c.minBookingAmount})
                  </td>
                  <td className="py-3 px-4 font-mono text-xs">
                    {c.usedCount}/{c.usageLimit}
                  </td>
                  <td className="py-3 px-4">
                    <GenericStatusBadge label={c.isActive ? 'Active' : 'Inactive'} tone={c.isActive ? 'green' : 'red'} />
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => upsertCouponAdmin({ ...c, isActive: !c.isActive })}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold"
                    >
                      {c.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCouponAdmin(c.id)}
                      className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                      aria-label="Delete coupon"
                    >
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Create New Promo Coupon" maxWidth="max-w-md">
        <form onSubmit={handleSave} className="space-y-3">
          <input required placeholder="Promo Code (e.g. FLY200)" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono uppercase" />
          <input required placeholder="Offer Headline" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <select value={discountType} onChange={(e) => setDiscountType(e.target.value as 'fixed' | 'percentage')} className="h-10 px-3 rounded-lg border border-slate-300 text-sm">
              <option value="fixed">Fixed (₹)</option>
              <option value="percentage">Percentage (%)</option>
            </select>
            <input type="number" min={10} value={discountValue} onChange={(e) => setDiscountValue(Number(e.target.value))} className="h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono" />
          </div>
          <input type="number" min={0} value={minBooking} onChange={(e) => setMinBooking(Number(e.target.value))} placeholder="Minimum Booking Amount" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono" />
          <button type="submit" className="w-full py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold">
            Publish Coupon
          </button>
        </form>
      </Modal>
    </AdminLayout>
  );
};

export const AdminPaymentsPage: React.FC = () => {
  const { payments, customers } = useTatito();
  const [filter, setFilter] = useState('All');
  const filtered = payments.filter((p) => (filter === 'All' ? true : p.status === filter));

  return (
    <AdminLayout title="Simulated Payments Ledger">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Successful', 'Pending', 'Failed', 'Refunded'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                filter === s ? 'bg-brand-900 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Booking</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Method</th>
                <th className="py-2.5 pr-4">Amount</th>
                <th className="py-2.5 pr-4">Reference</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 pr-4 font-mono font-bold">{p.bookingCode}</td>
                  <td className="py-3 pr-4">{customers.find((c) => c.id === p.customerId)?.name || 'Customer'}</td>
                  <td className="py-3 pr-4">{p.method}</td>
                  <td className="py-3 pr-4 font-mono font-bold">₹{p.amount}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-500">{p.transactionRef}</td>
                  <td className="py-3">
                    <GenericStatusBadge
                      label={p.status}
                      tone={p.status === 'Successful' ? 'green' : p.status === 'Failed' ? 'red' : 'amber'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminRevenuePage: React.FC = () => {
  const { bookings, services, vehicles, pushToast } = useTatito();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const paidBookings = bookings.filter((b) => b.paymentStatus === 'Successful');
  const totalRevenue = paidBookings.reduce((s, b) => s + b.fare.total, 0);
  const totalCommission = paidBookings.reduce((s, b) => s + b.fare.commissionAmount, 0);

  const byService = services.map((s) => {
    const items = paidBookings.filter((b) => b.serviceType === s.id);
    return {
      name: s.name,
      rides: items.length,
      revenue: items.reduce((sum, i) => sum + i.fare.total, 0),
    };
  });

  const exportCsv = () => {
    const rows = [
      ['BookingCode', 'Service', 'Date', 'Total', 'Commission', 'CaptainNet', 'PaymentStatus', 'BookingStatus'],
      ...bookings.map((b) => [
        b.bookingCode,
        b.serviceType,
        b.pickupDate,
        String(b.fare.total),
        String(b.fare.commissionAmount),
        String(b.fare.captainNetEarnings),
        b.paymentStatus,
        b.bookingStatus,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tatito-ride-report-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ type: 'success', title: 'CSV report exported locally' });
  };

  const chartSeries =
    period === 'daily'
      ? [
          { label: '08:00', value: 697 },
          { label: '12:00', value: 1315 },
          { label: '16:00', value: 235 },
          { label: '20:00', value: 3950 },
        ]
      : period === 'weekly'
      ? byService.map((s) => ({ label: s.name.split(' ')[0], value: s.revenue }))
      : [
          { label: 'Aug', value: 18400 },
          { label: 'Sep', value: 24200 },
          { label: 'Oct', value: 31900 },
          { label: 'Nov', value: totalRevenue + 22000 },
        ];

  return (
    <AdminLayout title="Revenue & Reports">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            {(['daily', 'weekly', 'monthly'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                  period === p ? 'bg-brand-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> Export CSV Report
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-500">Gross Settled Revenue</div>
            <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              ₹{totalRevenue.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-500">Platform Commission</div>
            <div className="text-2xl font-extrabold font-mono text-brand-800 mt-1">
              ₹{totalCommission.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-500">Active Fleet Models</div>
            <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              {vehicles.filter((v) => v.isActive).length}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-slate-900 font-display mb-2 capitalize">
            {period} Revenue Breakdown
          </h2>
          <MiniBarChart data={chartSeries} />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-base font-bold text-slate-900 font-display mb-3">
            Service-Wise Performance
          </h2>
          <div className="divide-y divide-slate-100 text-sm">
            {byService.map((row) => (
              <div key={row.name} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-slate-900">{row.name}</div>
                  <div className="text-xs text-slate-500">{row.rides} settled booking(s)</div>
                </div>
                <div className="font-mono font-bold text-slate-900">
                  ₹{row.revenue.toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminPayoutsPage: React.FC = () => {
  const { payouts, captains, processPayoutAdmin } = useTatito();

  return (
    <AdminLayout title="Captain Payouts">
      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-3 px-4">Captain</th>
              <th className="py-3 px-4">Period</th>
              <th className="py-3 px-4">Gross / Comm</th>
              <th className="py-3 px-4">Net Payable</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payouts.map((p) => {
              const cap = captains.find((c) => c.id === p.captainId);
              return (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-semibold text-slate-900">{cap?.name || 'Captain'}</td>
                  <td className="py-3 px-4 text-xs text-slate-500">{p.periodLabel}</td>
                  <td className="py-3 px-4 font-mono text-xs">
                    ₹{p.grossEarnings} / -₹{p.commissionDeducted}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold">₹{p.netPayable}</td>
                  <td className="py-3 px-4">
                    <GenericStatusBadge
                      label={p.status}
                      tone={p.status === 'Paid' ? 'green' : p.status === 'Rejected' ? 'red' : 'amber'}
                    />
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    {p.status === 'Pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => processPayoutAdmin(p.id, 'Paid')}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                        >
                          Approve &amp; Pay
                        </button>
                        <button
                          type="button"
                          onClick={() => processPayoutAdmin(p.id, 'Rejected')}
                          className="px-3 py-1 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400">Settled</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export const AdminSupportPage: React.FC = () => {
  const { tickets, replySupportTicket, updateTicketStatus } = useTatito();
  const [selectedId, setSelectedId] = useState(tickets[0]?.id || '');
  const selected = tickets.find((t) => t.id === selectedId) || tickets[0];
  const [reply, setReply] = useState('');

  return (
    <AdminLayout title="Support Tickets Queue">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-2">
          {tickets.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedId(t.id)}
              className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                selected?.id === t.id ? 'border-brand-700 bg-brand-50/50' : 'border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold">{t.ticketCode} · {t.userRole}</span>
                <GenericStatusBadge
                  label={t.status}
                  tone={t.status === 'Resolved' ? 'green' : t.status === 'Open' ? 'amber' : 'blue'}
                />
              </div>
              <div className="text-sm font-semibold text-slate-900 mt-1">{t.subject}</div>
              <div className="text-xs text-slate-500 mt-0.5">{t.userName} · Priority: {t.priority}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          {selected && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    {selected.ticketCode} · {selected.userName}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{selected.subject}</h2>
                </div>
                <select
                  value={selected.status}
                  onChange={(e) => updateTicketStatus(selected.id, e.target.value as 'Open' | 'In Progress' | 'Resolved')}
                  className="h-9 px-3 rounded-lg border border-slate-300 text-xs font-semibold"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto">
                {selected.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-3 rounded-xl text-sm max-w-[85%] ${
                      m.senderRole === 'admin'
                        ? 'bg-brand-900 text-white ml-auto'
                        : 'bg-slate-100 text-slate-900'
                    }`}
                  >
                    <div className="text-[11px] opacity-75 mb-1">{m.senderName}</div>
                    <div>{m.message}</div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reply.trim()) return;
                  replySupportTicket(selected.id, 'admin', 'Tatito Admin Desk', reply);
                  setReply('');
                }}
                className="flex gap-2 pt-3 border-t border-slate-200"
              >
                <input
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write admin response..."
                  className="flex-1 h-10 px-3 rounded-lg border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 h-10 rounded-lg bg-brand-900 text-white text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" /> Reply
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminCmsPage: React.FC = () => {
  const { cms, updateCmsAdmin } = useTatito();
  const [form, setForm] = useState(cms);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCmsAdmin(form);
  };

  return (
    <AdminLayout title="CMS Content Editor">
      <form onSubmit={handleSave} className="max-w-4xl bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Homepage Hero Title</label>
          <input value={form.heroTitle} onChange={(e) => setForm({ ...form, heroTitle: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Homepage Hero Subtitle</label>
          <textarea rows={2} value={form.heroSubtitle} onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })} className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Support Phone</label>
            <input value={form.supportPhone} onChange={(e) => setForm({ ...form, supportPhone: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Support Email</label>
            <input value={form.supportEmail} onChange={(e) => setForm({ ...form, supportEmail: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Cancellation Policy Copy</label>
          <textarea rows={2} value={form.cancellationPolicySummary} onChange={(e) => setForm({ ...form, cancellationPolicySummary: e.target.value })} className="w-full p-3 rounded-lg border border-slate-300 text-sm" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold">
          Publish CMS Changes
        </button>
      </form>
    </AdminLayout>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettingsAdmin } = useTatito();
  const [form, setForm] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettingsAdmin(form);
  };

  return (
    <AdminLayout title="Platform Settings">
      <form onSubmit={handleSave} className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Platform Brand Name</label>
            <input value={form.platformName} onChange={(e) => setForm({ ...form, platformName: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Timezone</label>
            <input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.allowCashBookings} onChange={(e) => setForm({ ...form, allowCashBookings: e.target.checked })} />
            Allow Cash-to-Captain simulated payments at checkout
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.allowWalletCheckout} onChange={(e) => setForm({ ...form, allowWalletCheckout: e.target.checked })} />
            Allow Tatito Wallet checkout
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.autoAssignCaptain} onChange={(e) => setForm({ ...form, autoAssignCaptain: e.target.checked })} />
            Auto-assign online verified captain immediately on new bookings
          </label>
        </div>

        <button type="submit" className="px-5 py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold">
          Save Platform Configuration
        </button>
      </form>
    </AdminLayout>
  );
};
