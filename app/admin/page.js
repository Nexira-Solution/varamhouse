'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatINR } from '@/lib/utils';
import { IndianRupee, ShoppingCart, Package, AlertTriangle, ArrowRight } from 'lucide-react';

function StatCard({ icon: Icon, label, value, sub, highlight = false }) {
  return (
    <div
      className={`p-6 rounded-[4px] border transition-shadow hover:shadow-soft ${
        highlight
          ? 'bg-[#211B1B] text-[#FFF8F1] border-[#211B1B]'
          : 'bg-[#FBE9DF]/55 text-[#261E1C] border-[#E8D6CB]'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <p className={`text-[10.5px] uppercase tracking-[0.2em] ${highlight ? 'text-[#EFC0AB]' : 'text-[#79665D]'}`}>
          {label}
        </p>
        <span
          className={`w-8 h-8 rounded-full flex items-center justify-center ${
            highlight ? 'bg-[#EFC0AB]/15 text-[#EFC0AB]' : 'bg-[#FFF8F1] text-[#A77B68] border border-[#E8D6CB]'
          }`}
        >
          <Icon size={15} strokeWidth={1.6} />
        </span>
      </div>
      <p className="font-display text-3xl sm:text-4xl font-medium leading-none">{value}</p>
      {sub && (
        <p className={`text-xs mt-2.5 ${highlight ? 'text-[#FFF8F1]/65' : 'text-[#79665D]'}`}>{sub}</p>
      )}
    </div>
  );
}

function Panel({ title, icon: Icon, actionHref, actionLabel, children }) {
  return (
    <section className="p-6 bg-white border border-[#E8D6CB] rounded-[4px]">
      <div className="flex items-center justify-between mb-5">
        <h2 className="flex items-center gap-2 font-display text-2xl text-[#211B1B]">
          {Icon && <Icon size={17} strokeWidth={1.6} className="text-[#A77B68]" />}
          {title}
        </h2>
        {actionHref && (
          <Link
            href={actionHref}
            className="inline-flex items-center gap-1 text-[10.5px] uppercase tracking-[0.18em] text-[#A77B68] hover:text-[#211B1B] transition-colors"
          >
            {actionLabel} <ArrowRight size={12} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/dashboard')
      .then(async (r) => {
        if (!r.ok) {
          const body = await r.json().catch(() => ({}));
          throw new Error(body.error || `Request failed with status ${r.status}`);
        }
        return r.json();
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load dashboard');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-56 bg-[#FBE9DF] rounded-[2px]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-[#FBE9DF] rounded-[4px]" />
          ))}
        </div>
        <div className="h-72 bg-[#FBE9DF] rounded-[4px]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-[#FBEAE6] border border-[#E0B0A4] rounded-[4px]">
        <p className="text-sm font-medium text-[#9C3F2D]">Failed to load dashboard</p>
        <p className="text-xs text-[#261E1C] mt-1">{error}</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="vh-eyebrow text-[10px]">Overview</p>
          <h1 className="font-display text-4xl text-[#211B1B] mt-1">Welcome Back</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/products/new" className="vh-btn-primary py-2.5 px-5 text-[10.5px]">
            + Add Product
          </Link>
          <Link href="/admin/orders" className="vh-btn-outline py-2.5 px-5 text-[10.5px]">
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          highlight
          icon={IndianRupee}
          label="Today's Sales"
          value={formatINR(data.today?.sales ?? 0)}
          sub={`${data.today?.orders ?? 0} orders today`}
        />
        <StatCard
          icon={IndianRupee}
          label="Weekly Sales"
          value={formatINR(data.week?.sales ?? 0)}
          sub={`${data.week?.orders ?? 0} orders`}
        />
        <StatCard
          icon={IndianRupee}
          label="Monthly Sales"
          value={formatINR(data.month?.sales ?? 0)}
          sub={`${data.month?.orders ?? 0} orders`}
        />
        <StatCard
          icon={ShoppingCart}
          label="Pending Orders"
          value={data.pendingOrders ?? 0}
          sub="Awaiting fulfillment"
        />
      </div>

      {/* Sales Chart */}
      <Panel title="Sales Overview (Last 14 Days)" actionHref="/admin/reports" actionLabel="View Reports">
        {data.trend?.length ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.trend} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8D6CB" vertical={false} />
              <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={{ stroke: '#E8D6CB' }} tick={{ fill: '#79665D' }} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} tick={{ fill: '#79665D' }} />
              <Tooltip
                formatter={(v) => formatINR(v)}
                contentStyle={{
                  background: '#211B1B',
                  border: '1px solid #EFC0AB',
                  borderRadius: 2,
                  fontSize: 12,
                  color: '#FFF8F1',
                }}
                labelStyle={{ color: '#EFC0AB' }}
              />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#A77B68"
                strokeWidth={2.2}
                dot={false}
                activeDot={{ r: 5, fill: '#EFC0AB', stroke: '#211B1B', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-[#79665D]">No trend data available yet.</p>
        )}
      </Panel>

      {/* Lists */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Top Selling Pieces" icon={Package} actionHref="/admin/products" actionLabel="All Products">
          {data.topProducts?.length ? (
            <ul className="divide-y divide-[#E8D6CB]">
              {data.topProducts.map((p) => (
                <li key={p._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-[#261E1C] truncate">{p.name}</span>
                  <span className="shrink-0 px-2.5 py-0.5 bg-[#FBE9DF] text-[#A77B68] text-xs font-medium rounded-[2px]">
                    {p.soldCount} sold
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#79665D]">No product sales recorded yet.</p>
          )}
        </Panel>

        <Panel title="Low Stock Alerts" icon={AlertTriangle} actionHref="/admin/inventory" actionLabel="Inventory">
          {!data.lowStock?.length ? (
            <p className="text-sm text-[#79665D]">All inventory levels look healthy.</p>
          ) : (
            <ul className="divide-y divide-[#E8D6CB]">
              {data.lowStock.map((p) => (
                <li key={p._id} className="py-3 text-sm text-[#261E1C] flex items-center justify-between">
                  <span className="truncate">{p.name}</span>
                  <span className="text-[10px] uppercase tracking-[0.16em] text-[#9C3F2D] bg-[#FBEAE6] px-2 py-0.5 rounded-[2px]">
                    Restock
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
