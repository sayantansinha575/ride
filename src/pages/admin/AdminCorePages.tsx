import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  Plus,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/layout/PortalLayouts';
import {
  GenericStatusBadge,
  MiniBarChart,
  Modal,
  StatusLabel,
} from '../../components/ui/Primitives';
import { useTatito } from '../../store/TatitoContext';
import { Booking, Captain, Customer, Vehicle, VehicleCategory } from '../../types/tatito';
import { IMG_SEDAN } from '../../mock/data';

export const AdminOverviewPage: React.FC = () => {
  const { customers, captains, bookings, payouts, tickets } = useTatito();

  const totalRevenue = bookings
    .filter((b) => b.paymentStatus === 'Successful')
    .reduce((s, b) => s + b.fare.total, 0);
  const totalCommission = bookings
    .filter((b) => b.paymentStatus === 'Successful')
    .reduce((s, b) => s + b.fare.commissionAmount, 0);
  const activeRides = bookings.filter((b) =>
    ['confirmed', 'captain_assigned', 'captain_arriving', 'arrived', 'in_progress'].includes(
      b.bookingStatus
    )
  ).length;
  const completedRides = bookings.filter((b) => b.bookingStatus === 'completed').length;
  const cancelledRides = bookings.filter((b) => b.bookingStatus === 'cancelled').length;
  const pendingPayouts = payouts
    .filter((p) => p.status === 'Pending')
    .reduce((s, p) => s + p.netPayable, 0);
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;
  const pendingCaptains = captains.filter((c) => c.verificationStatus === 'Pending');

  const trendData = [
    { label: 'Mon', value: 2450 },
    { label: 'Tue', value: 3120 },
    { label: 'Wed', value: 2890 },
    { label: 'Thu', value: 4100 },
    { label: 'Fri', value: 4820 },
    { label: 'Sat', value: 5340 },
    { label: 'Sun', value: totalRevenue },
  ];

  return (
    <AdminLayout title="Dashboard Overview">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Total Customers', value: customers.length, to: '/admin/customers' },
            { label: 'Total Captains', value: captains.length, to: '/admin/captains' },
            { label: 'Total Bookings', value: bookings.length, to: '/admin/rides' },
            { label: 'Active / Upcoming', value: activeRides, to: '/admin/rides' },
            { label: 'Completed Rides', value: completedRides, to: '/admin/rides' },
            { label: 'Cancelled Rides', value: cancelledRides, to: '/admin/rides' },
            { label: 'Platform Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, to: '/admin/revenue' },
            { label: 'Total Commission', value: `₹${totalCommission.toLocaleString('en-IN')}`, to: '/admin/revenue' },
            { label: 'Pending Payouts', value: `₹${pendingPayouts.toLocaleString('en-IN')}`, to: '/admin/payouts' },
            { label: 'Open Support Tickets', value: openTickets, to: '/admin/support' },
          ].map((kpi) => (
            <Link
              key={kpi.label}
              to={kpi.to}
              className="bg-white border border-slate-200 hover:border-brand-700 rounded-xl p-4 transition-colors"
            >
              <div className="text-xs text-slate-500 font-medium">{kpi.label}</div>
              <div className="text-xl font-extrabold font-mono tabular-nums text-slate-900 mt-1">
                {kpi.value}
              </div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-base font-bold text-slate-900 font-display mb-2">
              Weekly Platform Revenue Trend
            </h2>
            <MiniBarChart data={trendData} barColorClass="bg-brand-800" />
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 font-display">
                Pending Captain Approvals ({pendingCaptains.length})
              </h2>
              <Link to="/admin/captains" className="text-xs font-semibold text-brand-700 hover:underline">
                Review All
              </Link>
            </div>
            {pendingCaptains.length === 0 ? (
              <p className="text-sm text-slate-500">All captain applications have been reviewed.</p>
            ) : (
              <div className="space-y-2.5">
                {pendingCaptains.map((cap) => (
                  <div
                    key={cap.id}
                    className="p-3 rounded-lg border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{cap.name}</div>
                      <div className="text-xs text-slate-500">
                        {cap.vehicleModel} · {cap.city}
                      </div>
                    </div>
                    <Link
                      to="/admin/captains"
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-semibold"
                    >
                      Inspect
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 font-display">Recent Bookings</h2>
            <Link to="/admin/rides" className="text-xs font-semibold text-brand-700 hover:underline">
              Manage Rides
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Booking</th>
                  <th className="py-2 pr-4">Passenger</th>
                  <th className="py-2 pr-4">Route</th>
                  <th className="py-2 pr-4">Fare</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.slice(0, 6).map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-mono font-semibold">{b.bookingCode}</td>
                    <td className="py-3 pr-4">{b.passengerName}</td>
                    <td className="py-3 pr-4 text-slate-600">
                      {b.pickup.address} → {b.destination.address}
                    </td>
                    <td className="py-3 pr-4 font-mono font-bold">₹{b.fare.total}</td>
                    <td className="py-3">
                      <StatusLabel status={b.bookingStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export const AdminCustomersPage: React.FC = () => {
  const { customers, bookings, transactions, tickets, toggleCustomerAccountStatus } = useTatito();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Customer | null>(null);
  const pageSize = 5;

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [customers, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <AdminLayout title="Customer Management" searchQuery={search} onSearchChange={(v) => { setSearch(v); setPage(1); }}>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(['All', 'Active', 'Inactive'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => { setStatusFilter(st); setPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  statusFilter === st ? 'bg-brand-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="relative sm:hidden w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 text-xs"
            />
          </div>
          <span className="text-xs text-slate-500 font-mono">
            {filtered.length} customer record(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Contact</th>
                <th className="py-2.5 pr-4">City</th>
                <th className="py-2.5 pr-4">Wallet</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 pr-4 font-semibold text-slate-900">{c.name}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600">
                    <div>{c.email}</div>
                    <div className="font-mono">{c.phone}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-600">{c.city}</td>
                  <td className="py-3 pr-4 font-mono font-bold">₹{c.walletBalance}</td>
                  <td className="py-3 pr-4">
                    <GenericStatusBadge
                      label={c.status}
                      tone={c.status === 'Active' ? 'green' : 'red'}
                    />
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelected(c)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCustomerAccountStatus(c.id)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                        c.status === 'Active'
                          ? 'border-rose-200 text-rose-600'
                          : 'border-emerald-200 text-emerald-700'
                      }`}
                    >
                      {c.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
          <span className="text-slate-500">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded border border-slate-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={`${selected?.email || ''} · ${selected?.phone || ''}`}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <div className="text-xs text-slate-500">Bookings</div>
                <div className="font-mono font-bold">
                  {bookings.filter((b) => b.customerId === selected.id).length}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Wallet</div>
                <div className="font-mono font-bold">₹{selected.walletBalance}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Support Tickets</div>
                <div className="font-mono font-bold">
                  {tickets.filter((t) => t.userId === selected.id).length}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase text-slate-500 mb-2">
                Recent Customer Bookings
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {bookings
                  .filter((b) => b.customerId === selected.id)
                  .map((b) => (
                    <div key={b.id} className="p-2.5 rounded-lg border border-slate-200 flex justify-between">
                      <div>
                        <span className="font-mono font-bold text-xs">{b.bookingCode}</span>
                        <div className="text-xs text-slate-600">{b.pickup.address} → {b.destination.address}</div>
                      </div>
                      <StatusLabel status={b.bookingStatus} />
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase text-slate-500 mb-2">
                Wallet Ledger Entries ({transactions.filter((t) => t.customerId === selected.id).length})
              </div>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
};

export const AdminCaptainsPage: React.FC = () => {
  const { captains, updateCaptainStatusAdmin, reviewCaptainDocumentAdmin } = useTatito();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedCaptain = captains.find((c) => c.id === selectedId) || null;

  const filtered = captains.filter((c) => {
    if (statusFilter !== 'All' && c.verificationStatus !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.vehicleNumber.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout title="Captain Management" searchQuery={search} onSearchChange={setSearch}>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-1.5">
            {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  statusFilter === st ? 'bg-brand-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <span className="text-xs font-mono text-slate-500">{filtered.length} captain(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Captain</th>
                <th className="py-2.5 pr-4">Vehicle</th>
                <th className="py-2.5 pr-4">Rides / Rating</th>
                <th className="py-2.5 pr-4">Verification</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((cap) => (
                <tr key={cap.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900">{cap.name}</div>
                    <div className="text-xs text-slate-500">{cap.city} · {cap.phone}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    <div className="font-medium text-slate-800">{cap.vehicleModel}</div>
                    <div className="font-mono text-slate-500">{cap.vehicleNumber}</div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs">
                    {cap.totalRides} rides · {cap.rating}★
                  </td>
                  <td className="py-3 pr-4">
                    <GenericStatusBadge
                      label={cap.verificationStatus}
                      tone={
                        cap.verificationStatus === 'Approved'
                          ? 'green'
                          : cap.verificationStatus === 'Rejected'
                          ? 'red'
                          : 'amber'
                      }
                    />
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedId(cap.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect Docs
                    </button>
                    {cap.verificationStatus !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => updateCaptainStatusAdmin(cap.id, 'Approved', 'Active')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        Approve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(selectedCaptain)}
        onClose={() => setSelectedId(null)}
        title={`Captain Review · ${selectedCaptain?.name || ''}`}
        subtitle={`${selectedCaptain?.vehicleModel || ''} (${selectedCaptain?.vehicleNumber || ''})`}
      >
        {selectedCaptain && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateCaptainStatusAdmin(selectedCaptain.id, 'Approved', 'Active')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
              >
                <CheckCircle2 className="w-4 h-4" /> Approve Captain
              </button>
              <button
                type="button"
                onClick={() => updateCaptainStatusAdmin(selectedCaptain.id, 'Rejected')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold"
              >
                <XCircle className="w-4 h-4" /> Reject Captain
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase text-slate-500">
                Compliance Documents ({selectedCaptain.documents.length})
              </div>
              {selectedCaptain.documents.map((doc) => (
                <div key={doc.id} className="p-3 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">{doc.type}</span>
                    <GenericStatusBadge
                      label={doc.status}
                      tone={doc.status === 'Approved' ? 'green' : doc.status === 'Rejected' ? 'red' : 'amber'}
                    />
                  </div>
                  <div className="text-xs font-mono text-slate-500">
                    {doc.documentNumber} · {doc.fileName}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => reviewCaptainDocumentAdmin(selectedCaptain.id, doc.id, 'Approved')}
                      className="px-2.5 py-1 rounded border border-emerald-200 text-emerald-700 text-xs font-semibold"
                    >
                      Approve Doc
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        reviewCaptainDocumentAdmin(
                          selectedCaptain.id,
                          doc.id,
                          'Rejected',
                          'Document scan illegible or expired.'
                        )
                      }
                      className="px-2.5 py-1 rounded border border-rose-200 text-rose-600 text-xs font-semibold"
                    >
                      Reject Doc
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
};

export const AdminRidesPage: React.FC = () => {
  const { bookings, captains, vehicles, updateBookingStatus, cancelBooking, pushToast } = useTatito();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'all' | 'upcoming' | 'active' | 'completed' | 'cancelled'>('all');
  const [selected, setSelected] = useState<Booking | null>(null);

  const filtered = bookings.filter((b) => {
    if (tab === 'upcoming' && !['confirmed', 'captain_assigned'].includes(b.bookingStatus)) return false;
    if (tab === 'active' && !['captain_arriving', 'arrived', 'in_progress'].includes(b.bookingStatus)) return false;
    if (tab === 'completed' && b.bookingStatus !== 'completed') return false;
    if (tab === 'cancelled' && b.bookingStatus !== 'cancelled') return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.bookingCode.toLowerCase().includes(q) ||
      b.passengerName.toLowerCase().includes(q) ||
      b.pickup.address.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout title="Ride Management" searchQuery={search} onSearchChange={setSearch}>
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'upcoming', 'active', 'completed', 'cancelled'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                tab === t ? 'bg-brand-900 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Booking ID</th>
                <th className="py-2.5 pr-4">Customer / Captain</th>
                <th className="py-2.5 pr-4">Service &amp; Route</th>
                <th className="py-2.5 pr-4">Fare</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => {
                const cap = captains.find((c) => c.id === b.captainId);
                return (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-mono font-bold text-slate-900">{b.bookingCode}</td>
                    <td className="py-3 pr-4 text-xs">
                      <div className="font-semibold text-slate-800">{b.passengerName}</div>
                      <div className="text-slate-500">{cap ? cap.name : 'Unassigned'}</div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      <div className="uppercase font-semibold text-brand-700">{b.serviceType}</div>
                      <div>{b.pickup.address} → {b.destination.address}</div>
                    </td>
                    <td className="py-3 pr-4 font-mono font-bold">₹{b.fare.total}</td>
                    <td className="py-3 pr-4">
                      <StatusLabel status={b.bookingStatus} />
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(b)}
                        className="px-3 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Ride Control · ${selected?.bookingCode || ''}`}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <div><strong>Vehicle:</strong> {vehicles.find((v) => v.id === selected.vehicleId)?.name}</div>
              <div><strong>Total Fare:</strong> ₹{selected.fare.total} (Commission ₹{selected.fare.commissionAmount})</div>
              <div><strong>Payment:</strong> {selected.paymentMethod} · {selected.paymentStatus}</div>
              {selected.cancellationReason && (
                <div className="text-rose-700"><strong>Cancellation Reason:</strong> {selected.cancellationReason}</div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-slate-500">Permitted Admin Actions</div>
              <div className="flex flex-wrap gap-2">
                {selected.bookingStatus === 'confirmed' && (
                  <button
                    type="button"
                    onClick={() => {
                      const r = updateBookingStatus(selected.id, 'captain_assigned');
                      if (!r.ok) pushToast({ type: 'error', title: 'Error', description: r.error });
                      setSelected(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-brand-900 text-white text-xs font-semibold"
                  >
                    Assign Captain
                  </button>
                )}
                {selected.bookingStatus !== 'completed' && selected.bookingStatus !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => {
                      const r = cancelBooking(selected.id, 'Cancelled by Admin Operations');
                      if (!r.ok) pushToast({ type: 'error', title: 'Blocked', description: r.error });
                      setSelected(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                  >
                    Cancel &amp; Refund
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </AdminLayout>
  );
};

export const AdminServicesPage: React.FC = () => {
  const { services, upsertServiceAdmin } = useTatito();

  return (
    <AdminLayout title="Service Categories">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {services.map((svc) => (
          <div key={svc.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 font-display">{svc.name}</h2>
              <button
                type="button"
                onClick={() => upsertServiceAdmin({ ...svc, isActive: !svc.isActive })}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                  svc.isActive
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-slate-100 border-slate-200 text-slate-600'
                }`}
              >
                {svc.isActive ? 'Enabled' : 'Disabled'}
              </button>
            </div>
            <p className="text-sm text-slate-600">{svc.description}</p>
            <div className="text-xs text-slate-500">
              Categories: {svc.availableVehicleCategories.join(', ')}
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};

export const AdminVehiclesPage: React.FC = () => {
  const { vehicles, upsertVehicleAdmin } = useTatito();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<VehicleCategory>('Sedan');
  const [seats, setSeats] = useState(4);
  const [extraKmRate, setExtraKmRate] = useState(16);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const veh: Vehicle = {
      id: `veh_${Date.now()}`,
      name: name.trim(),
      category,
      serviceTypes: ['local', 'airport', 'outstation', 'rental'],
      seats,
      luggage: 3,
      ac: true,
      transmission: 'Automatic',
      fuelType: 'Petrol',
      rating: 4.8,
      reviewCount: 1,
      etaMinutes: 5,
      includedKm: 15,
      extraKmRate,
      imageUrl: IMG_SEDAN,
      features: ['Air Conditioned', 'Verified Captain'],
      cancellationPolicy: 'Free cancellation up to 60 minutes before pickup.',
      terms: ['Standard highway & toll policy applies.'],
      isAvailable: true,
      isActive: true,
    };
    upsertVehicleAdmin(veh);
    setName('');
    setShowAdd(false);
  };

  return (
    <AdminLayout title="Vehicle Fleet Management">
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-900 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Add Fleet Vehicle
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 px-4">Vehicle</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Capacity</th>
                <th className="py-3 px-4">Extra /km</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Toggle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="py-3 px-4 font-semibold text-slate-900">{v.name}</td>
                  <td className="py-3 px-4 text-slate-600">{v.category}</td>
                  <td className="py-3 px-4 text-xs text-slate-500">
                    {v.seats} seats · {v.luggage} bags · {v.ac ? 'AC' : 'Non-AC'}
                  </td>
                  <td className="py-3 px-4 font-mono">₹{v.extraKmRate}</td>
                  <td className="py-3 px-4">
                    <GenericStatusBadge
                      label={v.isActive ? (v.isAvailable ? 'Active' : 'Busy') : 'Inactive'}
                      tone={v.isActive && v.isAvailable ? 'green' : 'amber'}
                    />
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => upsertVehicleAdmin({ ...v, isAvailable: !v.isAvailable })}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold"
                    >
                      {v.isAvailable ? 'Set Busy' : 'Set Available'}
                    </button>
                    <button
                      type="button"
                      onClick={() => upsertVehicleAdmin({ ...v, isActive: !v.isActive })}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-semibold"
                    >
                      {v.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Vehicle Model" maxWidth="max-w-md">
        <form onSubmit={handleAdd} className="space-y-3">
          <input required placeholder="Model Name (e.g. Tatito Ertiga XL)" value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm" />
          <select value={category} onChange={(e) => setCategory(e.target.value as VehicleCategory)} className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm">
            {(['Bike', 'Auto', 'Hatchback', 'Sedan', 'SUV', 'Executive'] as VehicleCategory[]).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min={1} max={8} value={seats} onChange={(e) => setSeats(Number(e.target.value))} placeholder="Seats" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono" />
            <input type="number" min={5} value={extraKmRate} onChange={(e) => setExtraKmRate(Number(e.target.value))} placeholder="Extra /km" className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-brand-900 text-white text-sm font-semibold">
            Save Vehicle
          </button>
        </form>
      </Modal>
    </AdminLayout>
  );
};
