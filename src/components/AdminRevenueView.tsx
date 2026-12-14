import React, { useEffect, useMemo, useState } from 'react';
import {
  IndianRupee,
  Lock,
  Percent,
  PlusCircle,
  Receipt,
  ShieldCheck,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { WASTE_CATEGORIES } from '../data/categories';
import { QuoteThread, UserAccount, WasteCategoryId } from '../types/marketplace';
import {
  ADMIN_PHONE,
  COMMISSION_RATE,
  GST_ON_COMMISSION_RATE,
  computeAdminRevenueBreakdown,
  isAdminUser,
} from '../utils/marketplaceLogic';
import { Button } from './ui/DesignSystem';

interface ManualSaleEntry {
  id: string;
  title: string;
  categoryId: WasteCategoryId;
  quantityTons: number;
  saleAmountInr: number;
  partyNote: string;
  date: string;
}

interface AdminRevenueViewProps {
  currentUser: UserAccount | null;
  threads: QuoteThread[];
  onGoHome: () => void;
}

const DEAL_VALUES_STORAGE_KEY = 'cropcircle_admin_deal_values_v1';
const MANUAL_SALES_STORAGE_KEY = 'cropcircle_admin_manual_sales_v1';
const DELETED_SEEDED_SALES_KEY = 'cropcircle_admin_deleted_seeded_sales_v1';

const SEEDED_ADMIN_SALES: ManualSaleEntry[] = [
  {
    id: 'sale-coconut-husk-9t',
    title: 'Coconut Husk Sale (9 MT @ ₹4,000/MT)',
    categoryId: 'coconut-husk',
    quantityTons: 9,
    saleAmountInr: 36000,
    partyNote: 'Completed Coconut Husk Trade · ₹4,000/tonne',
    date: '2026-12-14',
  },
];

function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

export function AdminRevenueView({
  currentUser,
  threads,
  onGoHome,
}: AdminRevenueViewProps) {
  const isAdmin = isAdminUser(currentUser);

  const [dealSaleValues, setDealSaleValues] = useState<Record<string, number>>(() => {
    try {
      const raw = window.localStorage.getItem(DEAL_VALUES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });

  const [deletedSeededIds, setDeletedSeededIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(DELETED_SEEDED_SALES_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [manualSales, setManualSales] = useState<ManualSaleEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(MANUAL_SALES_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ManualSaleEntry[]) : [];
    } catch {
      return [];
    }
  });

  const allManualSales = useMemo(() => {
    const visibleSeeded = SEEDED_ADMIN_SALES.filter(
      (s) =>
        !deletedSeededIds.includes(s.id) &&
        !manualSales.some((m) => m.id === s.id)
    );
    return [...manualSales, ...visibleSeeded];
  }, [manualSales, deletedSeededIds]);

  const [saleTitle, setSaleTitle] = useState('');
  const [saleCategory, setSaleCategory] = useState<WasteCategoryId>('paddy-straw');
  const [saleQty, setSaleQty] = useState('10');
  const [saleAmount, setSaleAmount] = useState('');
  const [saleParty, setSaleParty] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DEAL_VALUES_STORAGE_KEY,
        JSON.stringify(dealSaleValues)
      );
    } catch {
      // Ignore storage errors
    }
  }, [dealSaleValues]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        MANUAL_SALES_STORAGE_KEY,
        JSON.stringify(manualSales)
      );
    } catch {
      // Ignore storage errors
    }
  }, [manualSales]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        DELETED_SEEDED_SALES_KEY,
        JSON.stringify(deletedSeededIds)
      );
    } catch {
      // Ignore storage errors
    }
  }, [deletedSeededIds]);

  const completedThreads = useMemo(
    () =>
      threads.filter(
        (t) => t.status === 'completed' || t.status === 'delivered_verified'
      ),
    [threads]
  );

  const totalSellRevenue = useMemo(() => {
    const fromThreads = completedThreads.reduce(
      (sum, t) => sum + (dealSaleValues[t.id] ?? 0),
      0
    );
    const fromManual = allManualSales.reduce((sum, s) => sum + s.saleAmountInr, 0);
    return fromThreads + fromManual;
  }, [completedThreads, dealSaleValues, allManualSales]);

  const totals = useMemo(
    () => computeAdminRevenueBreakdown(totalSellRevenue),
    [totalSellRevenue]
  );

  const totalTradedTons = useMemo(() => {
    const threadTons = completedThreads.reduce(
      (sum, t) => sum + (t.deliveredQuantityTons ?? t.requestedQuantityTons),
      0
    );
    const manualTons = allManualSales.reduce((sum, s) => sum + s.quantityTons, 0);
    return Math.round((threadTons + manualTons) * 100) / 100;
  }, [completedThreads, allManualSales]);

  if (!isAdmin) {
    return (
      <section className="py-16 bg-[#F8FAF6] min-h-[72vh]">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <div className="cc-card p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F3E9] text-[#174D35]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
              Admin Access Restricted
            </h1>
            <p className="mt-2 text-sm text-[#68766D]">
              This Revenue &amp; Commission dashboard is restricted to the CropCircle
              Admin account (+91 {ADMIN_PHONE}).
            </p>
            <div className="mt-6">
              <Button variant="primary" onClick={onGoHome}>
                Return to Home
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const handleAddManualSale = (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(saleAmount);
    const qtyNum = Number(saleQty);
    if (!saleTitle.trim()) {
      setFormError('Enter a sale description or lot title.');
      return;
    }
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setFormError('Enter a valid quantity in tonnes.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setFormError('Enter a valid total sale amount in INR.');
      return;
    }

    setFormError('');
    setManualSales((prev) => [
      {
        id: `sale-${Date.now()}`,
        title: saleTitle.trim(),
        categoryId: saleCategory,
        quantityTons: Math.round(qtyNum * 100) / 100,
        saleAmountInr: Math.round(amountNum * 100) / 100,
        partyNote: saleParty.trim() || 'Direct Platform Trade',
        date: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    setSaleTitle('');
    setSaleAmount('');
    setSaleParty('');
  };

  return (
    <section
      data-testid="admin-revenue-view"
      className="py-10 sm:py-14 bg-[#F8FAF6] min-h-[78vh]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E9E2] pb-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Admin Revenue Console · +91 {ADMIN_PHONE}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-[#174D35] tracking-tight">
              Platform Revenue &amp; Commission
            </h1>
            <p className="mt-2 text-sm text-[#68766D]">
              Tracks total sell revenue, gross profit at{' '}
              <strong className="text-[#174D35]">
                {(COMMISSION_RATE * 100).toFixed(0)}% commission
              </strong>
              , and net profit after{' '}
              <strong className="text-[#174D35]">
                {(GST_ON_COMMISSION_RATE * 100).toFixed(0)}% GST
              </strong>{' '}
              on commission.
            </p>
          </div>
          <div className="rounded-[12px] border border-[#E2E9E2] bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#68766D]">
            Total Volume Tracked:{' '}
            <strong className="font-[family-name:var(--font-mono)] text-[#174D35] tabular-nums">
              {totalTradedTons} MT
            </strong>
          </div>
        </div>

        {/* 4 Revenue & Profit KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="cc-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#68766D]">
                Revenue from Sell
              </span>
              <IndianRupee className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums">
              {formatInr(totals.saleRevenue)}
            </p>
            <p className="mt-1 text-xs text-[#68766D]">
              Total gross value of recorded sales
            </p>
          </div>

          <div className="cc-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#68766D]">
                Gross Profit (8% Commission)
              </span>
              <Percent className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums">
              {formatInr(totals.grossProfitCommission)}
            </p>
            <p className="mt-1 text-xs text-[#68766D]">
              8% platform commission on sell revenue
            </p>
          </div>

          <div className="cc-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#68766D]">
                GST (18% on Commission)
              </span>
              <Receipt className="h-4 w-4 text-[#68766D]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#202B24] tabular-nums">
              {formatInr(totals.gstOnCommission)}
            </p>
            <p className="mt-1 text-xs text-[#68766D]">
              18% GST applied on 8% commission
            </p>
          </div>

          <div className="cc-card p-5 bg-[#174D35] text-[#FFFFFF] border-[#174D35]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#D9A441]">
                Net Profit (After 18% GST)
              </span>
              <TrendingUp className="h-4 w-4 text-[#D9A441]" aria-hidden="true" />
            </div>
            <p className="mt-3 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#FFFFFF] tabular-nums">
              {formatInr(totals.netProfit)}
            </p>
            <p className="mt-1 text-xs text-[#E9F3E9]/85">
              Gross commission minus 18% GST
            </p>
          </div>
        </div>

        {/* Completed Platform Deals + Add Sale Record */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Add Sale Record Form */}
          <form
            onSubmit={handleAddManualSale}
            className="lg:col-span-4 cc-card p-5 space-y-4"
          >
            <div className="flex items-center gap-2 text-[#174D35] border-b border-[#E2E9E2] pb-3">
              <PlusCircle className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Record Closed Sale
              </h2>
            </div>

            <div>
              <label
                htmlFor="admin-sale-title"
                className="block text-xs font-semibold text-[#202B24] mb-1"
              >
                Sale / Lot Description
              </label>
              <input
                id="admin-sale-title"
                type="text"
                value={saleTitle}
                onChange={(e) => setSaleTitle(e.target.value)}
                placeholder="e.g., Mandya Bagasse Bulk Lot"
                className="cc-input px-3 py-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="admin-sale-category"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Residue Type
                </label>
                <select
                  id="admin-sale-category"
                  value={saleCategory}
                  onChange={(e) =>
                    setSaleCategory(e.target.value as WasteCategoryId)
                  }
                  className="cc-input px-2.5 py-2"
                >
                  {WASTE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-sale-qty"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Quantity (MT)
                </label>
                <input
                  id="admin-sale-qty"
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={saleQty}
                  onChange={(e) => setSaleQty(e.target.value)}
                  className="cc-input px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-sale-amount"
                className="block text-xs font-semibold text-[#202B24] mb-1"
              >
                Total Sale Value (INR ₹)
              </label>
              <input
                id="admin-sale-amount"
                type="number"
                min="1"
                step="1"
                value={saleAmount}
                onChange={(e) => setSaleAmount(e.target.value)}
                placeholder="e.g., 100000"
                className="cc-input px-3 py-2"
              />
            </div>

            <div>
              <label
                htmlFor="admin-sale-party"
                className="block text-xs font-semibold text-[#202B24] mb-1"
              >
                Buyer / Farmer Note (optional)
              </label>
              <input
                id="admin-sale-party"
                type="text"
                value={saleParty}
                onChange={(e) => setSaleParty(e.target.value)}
                placeholder="e.g., GreenBio Pellets · Mandya"
                className="cc-input px-3 py-2"
              />
            </div>

            {formError && <p className="text-xs text-red-700">{formError}</p>}

            <Button type="submit" variant="primary" size="md" fullWidth>
              Add Sale to Revenue
            </Button>
          </form>

          {/* Breakdown Table */}
          <div className="lg:col-span-8 cc-card p-5 space-y-5">
            <div className="border-b border-[#E2E9E2] pb-3 flex items-center justify-between gap-2">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                Sale-Wise Commission &amp; Net Profit Breakdown
              </h2>
              <span className="text-xs text-[#68766D]">
                {completedThreads.length + allManualSales.length} transactions
              </span>
            </div>

            {completedThreads.length === 0 && allManualSales.length === 0 ? (
              <p className="text-sm text-[#68766D] py-6 text-center">
                No completed platform deals or recorded sales yet. Use{' '}
                <strong>Record Closed Sale</strong> on the left to add a sale and
                view the 8% commission and 18% GST breakdown.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E9E2] text-[11px] uppercase tracking-wider text-[#68766D]">
                      <th className="py-2.5 pr-3">Deal / Lot</th>
                      <th className="py-2.5 px-2">Qty</th>
                      <th className="py-2.5 px-2">Sell Revenue (₹)</th>
                      <th className="py-2.5 px-2">Gross (8%)</th>
                      <th className="py-2.5 px-2">GST (18%)</th>
                      <th className="py-2.5 pl-2 text-right">Net Profit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E9E2]">
                    {completedThreads.map((thread) => {
                      const val = dealSaleValues[thread.id] ?? 0;
                      const row = computeAdminRevenueBreakdown(val);
                      const qty =
                        thread.deliveredQuantityTons ?? thread.requestedQuantityTons;
                      return (
                        <tr key={thread.id}>
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-[#202B24]">
                              {thread.listingTitle}
                            </p>
                            <p className="text-[11px] text-[#68766D]">
                              {thread.district} · {thread.organization}
                            </p>
                          </td>
                          <td className="py-3 px-2 font-[family-name:var(--font-mono)] tabular-nums">
                            {qty} MT
                          </td>
                          <td className="py-3 px-2">
                            <input
                              type="number"
                              min="0"
                              value={val || ''}
                              onChange={(e) =>
                                setDealSaleValues((prev) => ({
                                  ...prev,
                                  [thread.id]: Math.max(0, Number(e.target.value) || 0),
                                }))
                              }
                              placeholder="Enter ₹"
                              aria-label={`Sale value for ${thread.listingTitle}`}
                              className="cc-input !min-h-[34px] !w-28 px-2 py-1 text-xs font-[family-name:var(--font-mono)]"
                            />
                          </td>
                          <td className="py-3 px-2 font-[family-name:var(--font-mono)] tabular-nums">
                            {formatInr(row.grossProfitCommission)}
                          </td>
                          <td className="py-3 px-2 font-[family-name:var(--font-mono)] tabular-nums text-[#68766D]">
                            {formatInr(row.gstOnCommission)}
                          </td>
                          <td className="py-3 pl-2 text-right font-[family-name:var(--font-mono)] font-semibold text-[#174D35] tabular-nums">
                            {formatInr(row.netProfit)}
                          </td>
                        </tr>
                      );
                    })}

                    {allManualSales.map((sale) => {
                      const row = computeAdminRevenueBreakdown(sale.saleAmountInr);
                      return (
                        <tr key={sale.id}>
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-[#202B24]">
                              {sale.title}
                            </p>
                            <p className="text-[11px] text-[#68766D]">
                              {sale.partyNote} · {sale.date}
                            </p>
                          </td>
                          <td className="py-3 px-2 font-[family-name:var(--font-mono)] tabular-nums">
                            {sale.quantityTons} MT
                          </td>
                          <td className="py-3 px-2 font-[family-name:var(--font-mono)] tabular-nums">
                            {formatInr(row.saleRevenue)}
                          </td>
                          <td className="py-3 px-2 font-[family-name:var(--font-mono)] tabular-nums">
                            {formatInr(row.grossProfitCommission)}
                          </td>
                          <td className="py-3 px-2 font-[family-name:var(--font-mono)] tabular-nums text-[#68766D]">
                            {formatInr(row.gstOnCommission)}
                          </td>
                          <td className="py-3 pl-2 text-right">
                            <div className="inline-flex items-center gap-2">
                              <span className="font-[family-name:var(--font-mono)] font-semibold text-[#174D35] tabular-nums">
                                {formatInr(row.netProfit)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setManualSales((prev) =>
                                    prev.filter((item) => item.id !== sale.id)
                                  );
                                  if (SEEDED_ADMIN_SALES.some((s) => s.id === sale.id)) {
                                    setDeletedSeededIds((prev) =>
                                      prev.includes(sale.id) ? prev : [...prev, sale.id]
                                    );
                                  }
                                }}
                                aria-label={`Delete ${sale.title}`}
                                className="text-[#68766D] hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
