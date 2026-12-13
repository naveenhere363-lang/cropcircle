import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  MessageSquare,
  Scale,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import { CombinedWasteGroup } from '../types/marketplace';
import {
  calculateEnvironmentalEstimate,
  EnvironmentalImpactSummary,
  RESIDUE_REUSE_APPLICATIONS,
} from '../utils/impactAnalytics';
import { computeGroupCombinedQuantity, formatTonnesDisplay } from '../utils/marketplaceLogic';
import { Button, ModalDialog } from './ui/DesignSystem';

interface ImpactDashboardViewProps {
  impact: EnvironmentalImpactSummary;
  combinedGroups: CombinedWasteGroup[];
  onGoToMarketplace: () => void;
  onGoToSell: () => void;
  onGoToMessages: () => void;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'No verified database records yet';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'No verified database records yet';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ImpactDashboardView({
  impact,
  combinedGroups,
  onGoToMarketplace,
  onGoToSell,
  onGoToMessages,
}: ImpactDashboardViewProps) {
  const [calculatorMode, setCalculatorMode] = useState<'verified' | 'scenario'>(
    'verified'
  );
  const [scenarioTons, setScenarioTons] = useState<string>('10');
  const [burnBaselinePercent, setBurnBaselinePercent] = useState<number>(35);
  const [moisturePercent, setMoisturePercent] = useState<number>(15);
  const [methodologyOpen, setMethodologyOpen] = useState<boolean>(false);

  const activeCalculatorTons =
    calculatorMode === 'verified'
      ? impact.totalDeliveredTons
      : Math.max(0, Number(scenarioTons) || 0);

  const estimate = useMemo(
    () =>
      calculateEnvironmentalEstimate({
        reusedResidueTons: activeCalculatorTons,
        assumedBurnBaselinePercent: burnBaselinePercent,
        assumedMoisturePercent: moisturePercent,
      }),
    [activeCalculatorTons, burnBaselinePercent, moisturePercent]
  );

  const consentedActiveGroups = useMemo(
    () =>
      combinedGroups
        .filter((g) => g.status !== 'completed')
        .map((g) => ({
          ...g,
          members: g.members.filter((m) => Boolean(m.consentedAt)),
        }))
        .filter((g) => g.members.length > 0),
    [combinedGroups]
  );

  const maxMonthlyTons = useMemo(() => {
    const vals = impact.monthlyTrends.flatMap((m) => [
      m.listedTons,
      m.soldTons,
      m.deliveredTons,
    ]);
    return Math.max(1, ...vals);
  }, [impact.monthlyTrends]);

  const maxDistrictTons = useMemo(() => {
    const vals = impact.districtParticipation.flatMap((d) => [
      d.listedTons,
      d.soldTons,
      d.deliveredTons,
    ]);
    return Math.max(1, ...vals);
  }, [impact.districtParticipation]);

  const maxCategoryTons = useMemo(() => {
    const vals = impact.categoriesTraded.flatMap((c) => [
      c.listedTons,
      c.soldTons,
      c.deliveredTons,
    ]);
    return Math.max(1, ...vals);
  }, [impact.categoriesTraded]);

  return (
    <section
      data-testid="impact-dashboard-page"
      className="bg-[#F8FAF6] min-h-[80vh] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* TOP HEADER */}
        <header className="border-b border-[#E2E9E2] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A]">
              Our Impact · Real-Time Verified Ledger
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#174D35] leading-[1.12]">
              Environmental Impact &amp; Trust Dashboard
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#68766D]">
              Every metric on this dashboard is computed directly from real stored CropCircle
              database records. Listed supply, verified sales, confirmed deliveries, and
              conservative environmental estimates are always reported separately.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#68766D]">
              <span
                data-testid="impact-last-updated"
                className="inline-flex items-center gap-1.5 font-semibold text-[#174D35]"
              >
                <Clock className="h-3.5 w-3.5 text-[#36865A]" aria-hidden="true" />
                Last Data Updated: {formatDateTime(impact.lastUpdatedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#36865A]" aria-hidden="true" />
                Zero demo data counted in impact totals
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMethodologyOpen(true)}
              data-testid="open-methodology-modal-btn"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Calculation Methodology</span>
            </Button>
            <Button variant="primary" size="sm" onClick={onGoToMessages}>
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Confirm Deliveries in Messages</span>
            </Button>
          </div>
        </header>

        {/* STRICTLY SEPARATED CORE METRICS ROW */}
        <div>
          <div className="mb-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
              Strictly Separated Volume &amp; Participation Metrics
            </h2>
            <p className="text-xs sm:text-sm text-[#68766D] mt-1">
              Listed, sold, and confirmed delivered quantities are tracked independently and never
              combined into a single figure.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div
              data-testid="dashboard-metric-listed"
              className="cc-card p-6 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#36865A] border-b border-[#36865A]/30 pb-1">
                  Stage 1 · Listed Supply
                </span>
                <p className="mt-3 text-sm font-semibold text-[#174D35]">
                  Total Agricultural Residue Listed
                </p>
                {impact.totalListedTons > 0 ? (
                  <p className="mt-2 font-[family-name:var(--font-mono)] text-3xl font-bold text-[#174D35] tabular-nums">
                    {impact.totalListedTons} MT
                  </p>
                ) : (
                  <p className="mt-2 text-sm font-semibold text-[#68766D]">
                    No verified impact data yet
                  </p>
                )}
              </div>
              <p className="mt-4 text-xs text-[#68766D] leading-relaxed border-t border-[#E2E9E2] pt-3">
                Real farmer-posted residue lots only (sample marketplace cards excluded). Does not
                count as sold or reused.
              </p>
            </div>

            <div
              data-testid="dashboard-metric-sold"
              className="cc-card p-6 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#36865A] border-b border-[#36865A]/30 pb-1">
                  Stage 2 · Verified Sales
                </span>
                <p className="mt-3 text-sm font-semibold text-[#174D35]">
                  Total Residue Sold (Recovered)
                </p>
                {impact.totalSoldTons > 0 ? (
                  <p className="mt-2 font-[family-name:var(--font-mono)] text-3xl font-bold text-[#36865A] tabular-nums">
                    {impact.totalSoldTons} MT
                  </p>
                ) : (
                  <p className="mt-2 text-sm font-semibold text-[#68766D]">
                    No verified impact data yet
                  </p>
                )}
              </div>
              <p className="mt-4 text-xs text-[#68766D] leading-relaxed border-t border-[#E2E9E2] pt-3">
                Sum of verified completed transactions ({impact.verifiedCompletedTransactions}{' '}
                verified deals). Excludes open and cancelled enquiries.
              </p>
            </div>

            <div
              data-testid="dashboard-metric-delivered"
              className="bg-[#174D35] text-[#FFFFFF] border border-[#174D35] rounded-[16px] shadow-md p-6 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#D9A441] border-b border-[#D9A441]/40 pb-1">
                  Stage 3 · Confirmed Delivery
                </span>
                <p className="mt-3 text-sm font-semibold text-[#FFFFFF]">
                  Total Residue Delivered (Reused)
                </p>
                {impact.totalDeliveredTons > 0 ? (
                  <p className="mt-2 font-[family-name:var(--font-mono)] text-3xl font-bold text-[#D9A441] tabular-nums">
                    {impact.totalDeliveredTons} MT
                  </p>
                ) : (
                  <p className="mt-2 text-sm font-semibold text-[#E9F3E9]">
                    No verified impact data yet
                  </p>
                )}
              </div>
              <p className="mt-4 text-xs text-[#CFE0D6] leading-relaxed border-t border-[#FFFFFF]/15 pt-3">
                Counted strictly when physical delivery for productive reuse is confirmed (
                {impact.confirmedDeliveryCount} confirmed deliveries).
              </p>
            </div>

            <div
              data-testid="dashboard-metric-participants"
              className="cc-card p-6 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#36865A] border-b border-[#36865A]/30 pb-1">
                  Network Participation
                </span>
                <p className="mt-3 text-sm font-semibold text-[#174D35]">
                  Participating Farmers &amp; Buyers
                </p>
                {impact.participatingFarmers > 0 || impact.participatingBuyers > 0 ? (
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <div>
                      <p className="font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums">
                        {impact.participatingFarmers}
                      </p>
                      <p className="text-[11px] text-[#68766D]">Farmers</p>
                    </div>
                    <div>
                      <p className="font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums">
                        {impact.participatingBuyers}
                      </p>
                      <p className="text-[11px] text-[#68766D]">Buyers</p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-sm font-semibold text-[#68766D]">
                    No verified impact data yet
                  </p>
                )}
              </div>
              <p className="mt-4 text-xs text-[#68766D] leading-relaxed border-t border-[#E2E9E2] pt-3">
                Verified in completed deals: {impact.farmersEmpowered} farmers ·{' '}
                {impact.verifiedParticipatingBuyers} buyers.
              </p>
            </div>
          </div>
        </div>

        {/* CHARTS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 cc-card p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E9E2] pb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36865A]">
                  Time Series · Database Records
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                  Monthly Residue Flow Trends
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#68766D]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#A7CBB5]" />
                  Listed (MT)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#36865A]" />
                  Sold (MT)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#D9A441]" />
                  Delivered (MT)
                </span>
              </div>
            </div>

            {impact.monthlyTrends.length === 0 ? (
              <div
                data-testid="monthly-chart-empty"
                className="py-12 text-center bg-[#F8FAF6] border border-dashed border-[#E2E9E2] rounded-[14px] mt-5 px-4"
              >
                <BarChart3 className="h-8 w-8 text-[#36865A] mx-auto" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-[#174D35]">
                  No verified impact data yet
                </p>
                <p className="mt-1 text-xs text-[#68766D] max-w-md mx-auto">
                  Monthly listed, sold, and confirmed delivered residue volumes appear automatically
                  once real farmer listings and verified transactions are recorded.
                </p>
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto" data-testid="monthly-trends-chart">
                <svg
                  role="img"
                  aria-label="Monthly agricultural residue listed, sold, and delivered tonnes chart"
                  viewBox={`0 0 ${Math.max(520, impact.monthlyTrends.length * 120 + 60)} 230`}
                  className="w-full min-w-[440px] h-auto"
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = 185 - ratio * 150;
                    const val = Math.round(maxMonthlyTons * ratio * 10) / 10;
                    return (
                      <g key={ratio}>
                        <line
                          x1="46"
                          y1={y}
                          x2={Math.max(500, impact.monthlyTrends.length * 120 + 44)}
                          y2={y}
                          stroke="#E2E9E2"
                          strokeWidth="1"
                        />
                        <text x="40" y={y + 4} textAnchor="end" fontSize="10" fill="#68766D">
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {impact.monthlyTrends.map((point, idx) => {
                    const groupX = 68 + idx * 120;
                    const listedH = (point.listedTons / maxMonthlyTons) * 150;
                    const soldH = (point.soldTons / maxMonthlyTons) * 150;
                    const deliveredH = (point.deliveredTons / maxMonthlyTons) * 150;
                    return (
                      <g key={point.monthKey}>
                        <rect
                          x={groupX}
                          y={185 - listedH}
                          width="22"
                          height={Math.max(2, listedH)}
                          fill="#A7CBB5"
                          rx="4"
                        />
                        <text x={groupX + 11} y={179 - listedH} textAnchor="middle" fontSize="9" fill="#68766D">
                          {point.listedTons > 0 ? point.listedTons : ''}
                        </text>

                        <rect
                          x={groupX + 26}
                          y={185 - soldH}
                          width="22"
                          height={Math.max(2, soldH)}
                          fill="#36865A"
                          rx="4"
                        />
                        <text x={groupX + 37} y={179 - soldH} textAnchor="middle" fontSize="9" fill="#174D35" fontWeight="600">
                          {point.soldTons > 0 ? point.soldTons : ''}
                        </text>

                        <rect
                          x={groupX + 52}
                          y={185 - deliveredH}
                          width="22"
                          height={Math.max(2, deliveredH)}
                          fill="#D9A441"
                          rx="4"
                        />
                        <text x={groupX + 63} y={179 - deliveredH} textAnchor="middle" fontSize="9" fill="#174D35" fontWeight="600">
                          {point.deliveredTons > 0 ? point.deliveredTons : ''}
                        </text>

                        <text x={groupX + 37} y="206" textAnchor="middle" fontSize="11" fill="#174D35" fontWeight="700">
                          {point.label}
                        </text>
                        <text x={groupX + 37} y="221" textAnchor="middle" fontSize="9" fill="#68766D">
                          {point.verifiedTransactions} verified tx
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 cc-card p-6">
            <div className="border-b border-[#E2E9E2] pb-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36865A]">
                Regional Footprint · Karnataka
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                District-wise Participation
              </h2>
            </div>

            {impact.districtParticipation.length === 0 ? (
              <div
                data-testid="district-chart-empty"
                className="py-12 text-center bg-[#F8FAF6] border border-dashed border-[#E2E9E2] rounded-[14px] mt-5 px-4"
              >
                <MapPin className="h-8 w-8 text-[#36865A] mx-auto" aria-hidden="true" />
                <p className="mt-3 text-sm font-semibold text-[#174D35]">
                  No verified impact data yet
                </p>
                <p className="mt-1 text-xs text-[#68766D]">
                  District-level supply, sales, and farmer/buyer participation across Karnataka will
                  populate here from real records.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4" data-testid="district-participation-chart">
                {impact.districtParticipation.slice(0, 6).map((row) => {
                  const listedPct = Math.round((row.listedTons / maxDistrictTons) * 100);
                  const soldPct = Math.round((row.soldTons / maxDistrictTons) * 100);
                  const deliveredPct = Math.round((row.deliveredTons / maxDistrictTons) * 100);
                  return (
                    <div
                      key={row.district}
                      className="rounded-[12px] bg-[#F8FAF6] border border-[#E2E9E2] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#174D35]">{row.district}</span>
                        <span className="text-[#68766D]">
                          {row.participatingFarmers} farmer
                          {row.participatingFarmers === 1 ? '' : 's'} ·{' '}
                          {row.participatingBuyers} buyer
                          {row.participatingBuyers === 1 ? '' : 's'}
                        </span>
                      </div>
                      <div className="mt-2.5 space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="w-16 text-[#68766D]">Listed</span>
                          <div className="flex-1 h-2 bg-[#E9F3E9] rounded-full overflow-hidden">
                            <div className="h-full bg-[#A7CBB5]" style={{ width: `${listedPct}%` }} />
                          </div>
                          <span className="w-14 text-right font-[family-name:var(--font-mono)] text-[#174D35] tabular-nums">
                            {row.listedTons} MT
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="w-16 text-[#68766D]">Sold</span>
                          <div className="flex-1 h-2 bg-[#E9F3E9] rounded-full overflow-hidden">
                            <div className="h-full bg-[#36865A]" style={{ width: `${soldPct}%` }} />
                          </div>
                          <span className="w-14 text-right font-[family-name:var(--font-mono)] text-[#174D35] tabular-nums">
                            {row.soldTons} MT
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="w-16 text-[#68766D]">Delivered</span>
                          <div className="flex-1 h-2 bg-[#E9F3E9] rounded-full overflow-hidden">
                            <div className="h-full bg-[#D9A441]" style={{ width: `${deliveredPct}%` }} />
                          </div>
                          <span className="w-14 text-right font-[family-name:var(--font-mono)] text-[#174D35] tabular-nums">
                            {row.deliveredTons} MT
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* WASTE CATEGORIES TRADED BREAKDOWN */}
        <div className="cc-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E2E9E2] pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36865A]">
                Residue Mix · All 16 Agricultural Categories Supported
              </p>
              <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                Waste Categories Listed &amp; Traded
              </h2>
            </div>
            <button
              type="button"
              onClick={onGoToMarketplace}
              className="text-xs font-semibold text-[#36865A] hover:text-[#174D35] hover:underline underline-offset-4 cursor-pointer"
            >
              Explore all 16 categories in Marketplace →
            </button>
          </div>

          {impact.categoriesTraded.length === 0 ? (
            <div className="py-10 text-center bg-[#F8FAF6] border border-dashed border-[#E2E9E2] rounded-[14px] mt-5 px-4">
              <Sprout className="h-7 w-7 text-[#36865A] mx-auto" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-semibold text-[#174D35]">
                No verified impact data yet
              </p>
              <p className="mt-1 text-xs text-[#68766D] max-w-lg mx-auto">
                As farmers list real residue lots and complete verified trades, each agricultural
                waste category and its appropriate reuse pathways will be tracked here.
              </p>
            </div>
          ) : (
            <div
              data-testid="categories-traded-list"
              className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {impact.categoriesTraded.map((cat) => (
                <div
                  key={cat.categoryId}
                  className="rounded-[14px] bg-[#F8FAF6] border border-[#E2E9E2] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#174D35]">{cat.categoryName}</h3>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#36865A]">
                      {cat.verifiedTransactions} verified tx
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-[#FFFFFF] border border-[#E2E9E2] rounded-[10px] p-2.5">
                      <p className="text-[10px] text-[#68766D] uppercase">Listed</p>
                      <p className="font-[family-name:var(--font-mono)] font-bold text-[#174D35] tabular-nums">
                        {cat.listedTons} MT
                      </p>
                    </div>
                    <div className="bg-[#FFFFFF] border border-[#E2E9E2] rounded-[10px] p-2.5">
                      <p className="text-[10px] text-[#68766D] uppercase">Sold</p>
                      <p className="font-[family-name:var(--font-mono)] font-bold text-[#36865A] tabular-nums">
                        {cat.soldTons} MT
                      </p>
                    </div>
                    <div className="bg-[#FFFFFF] border border-[#E2E9E2] rounded-[10px] p-2.5">
                      <p className="text-[10px] text-[#68766D] uppercase">Delivered</p>
                      <p className="font-[family-name:var(--font-mono)] font-bold text-[#174D35] tabular-nums">
                        {cat.deliveredTons} MT
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 h-2 w-full bg-[#E9F3E9] rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-[#D9A441]"
                      style={{
                        width: `${Math.min(100, (cat.deliveredTons / maxCategoryTons) * 100)}%`,
                      }}
                    />
                    <div
                      className="h-full bg-[#36865A]"
                      style={{
                        width: `${Math.min(
                          100,
                          (Math.max(0, cat.soldTons - cat.deliveredTons) / maxCategoryTons) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] text-[#68766D]">
                    <strong className="text-[#174D35]">Appropriate reuse:</strong>{' '}
                    {RESIDUE_REUSE_APPLICATIONS[cat.categoryId].join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SMALL FARMER IMPACT SECTION */}
        <div
          data-testid="small-farmer-impact-section"
          className="bg-[#174D35] text-[#FFFFFF] rounded-[16px] shadow-lg p-7 sm:p-9"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D9A441]">
                Smallholder Inclusion
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
                Small Quantities. Meaningful Impact.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#E9F3E9]/90">
                Farmers with small quantities of agricultural residue—starting at 0.5 tonnes and
                commonly 1–4 tonnes per harvest—are essential to eliminating rural residue waste.
                Through explicit consent-based <strong>Combine &amp; Sell</strong> pooling, nearby
                farmers can reach industrial pickup minimums while preserving every farmer&apos;s
                individual quantity and ownership.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="bg-[#103B29] border border-[#FFFFFF]/15 rounded-[14px] p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#D9A441] font-semibold">
                    Small-Lot Listings (&lt;5 MT)
                  </p>
                  <p className="mt-1.5 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#FFFFFF] tabular-nums">
                    {impact.smallFarmerListingsCount}
                  </p>
                </div>
                <div className="bg-[#103B29] border border-[#FFFFFF]/15 rounded-[14px] p-4">
                  <p className="text-[11px] uppercase tracking-wider text-[#D9A441] font-semibold">
                    Consented Combined Qty
                  </p>
                  <p className="mt-1.5 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#FFFFFF] tabular-nums">
                    {impact.consentedCombinedTons > 0
                      ? `${impact.consentedCombinedTons} MT`
                      : '0 MT'}
                  </p>
                  <p className="mt-1 text-[11px] text-[#CFE0D6]">
                    {impact.consentedCombinedGroupsCount} pool
                    {impact.consentedCombinedGroupsCount === 1 ? '' : 's'} ·{' '}
                    {impact.consentedCombinedFarmersCount} consented farmer
                    {impact.consentedCombinedFarmersCount === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <Button variant="accent" size="md" onClick={onGoToSell}>
                  <span>List Small Quantity (0.5+ MT)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#103B29] border border-[#FFFFFF]/15 rounded-[14px] p-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#D9A441] inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4" aria-hidden="true" />
                  Consented Combine &amp; Sell Pools
                </p>
                <span className="text-[11px] text-[#CFE0D6]">Farmer consent required</span>
              </div>

              {consentedActiveGroups.length === 0 ? (
                <div className="mt-4 rounded-[12px] bg-[#174D35] border border-[#FFFFFF]/15 p-5 text-xs text-[#E9F3E9] leading-relaxed">
                  No active consented Combine &amp; Sell pools yet. Combined quantities are
                  displayed here only when farmers explicitly opt in to pool their small lots in
                  the Farmer Dashboard.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {consentedActiveGroups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-[12px] bg-[#174D35] border border-[#FFFFFF]/15 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-[#FFFFFF]">{group.title}</p>
                        <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#D9A441] tabular-nums">
                          {formatTonnesDisplay(computeGroupCombinedQuantity(group))}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#CFE0D6]">
                        {group.district}, Karnataka · {group.members.length} consented farmer
                        {group.members.length === 1 ? '' : 's'}
                      </p>
                      <ul className="mt-2.5 space-y-1 text-xs text-[#E9F3E9] border-t border-[#FFFFFF]/10 pt-2">
                        {group.members.map((m) => (
                          <li key={m.listingId} className="flex items-center justify-between gap-2">
                            <span>
                              {m.farmerName} ({m.talukOrVillage})
                            </span>
                            <span className="font-[family-name:var(--font-mono)] text-[#D9A441]">
                              {formatTonnesDisplay(m.quantityTons)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* TRANSPARENT ENVIRONMENTAL IMPACT CALCULATOR */}
        <div
          data-testid="environmental-impact-calculator"
          className="cc-card p-6 sm:p-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2E9E2] pb-5">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A] inline-flex items-center gap-1.5">
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                Transparent Environmental Impact Calculator
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                Conservative Avoided Burning &amp; Non-CO₂ Emission Estimator
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#68766D] leading-relaxed">
                Estimates potential environmental benefits strictly as a transparent scientific
                range—never claiming that 100% of traded residue would have been burned or
                asserting a single fixed carbon credit per tonne.
              </p>
            </div>

            <div className="inline-flex rounded-[12px] border border-[#E2E9E2] bg-[#F8FAF6] p-1 shrink-0">
              <button
                type="button"
                onClick={() => setCalculatorMode('verified')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-[10px] transition-colors cursor-pointer ${
                  calculatorMode === 'verified'
                    ? 'bg-[#174D35] text-[#FFFFFF]'
                    : 'text-[#68766D] hover:text-[#174D35]'
                }`}
              >
                Verified Delivered ({impact.totalDeliveredTons} MT)
              </button>
              <button
                type="button"
                onClick={() => setCalculatorMode('scenario')}
                data-testid="calculator-scenario-mode-btn"
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-[10px] transition-colors cursor-pointer ${
                  calculatorMode === 'scenario'
                    ? 'bg-[#174D35] text-[#FFFFFF]'
                    : 'text-[#68766D] hover:text-[#174D35]'
                }`}
              >
                Explore Scenario
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-5">
              {calculatorMode === 'scenario' ? (
                <div className="rounded-[14px] bg-[#F8FAF6] border border-[#D9A441]/60 p-4">
                  <label
                    htmlFor="scenario-tons-input"
                    className="block text-xs font-semibold text-[#174D35]"
                  >
                    Hypothetical Reused Residue Quantity (Tonnes)
                  </label>
                  <input
                    id="scenario-tons-input"
                    type="number"
                    min="0"
                    step="0.5"
                    value={scenarioTons}
                    onChange={(e) => setScenarioTons(e.target.value)}
                    className="mt-2 cc-input px-3 py-2 font-[family-name:var(--font-mono)]"
                  />
                  <p className="mt-1.5 text-[11px] text-[#68766D]">
                    Scenario explorer only — never added to CropCircle&apos;s verified platform
                    totals.
                  </p>
                </div>
              ) : (
                <div className="rounded-[14px] bg-[#E9F3E9] border border-[#36865A]/30 p-4">
                  <p className="text-xs font-semibold text-[#174D35]">
                    Input: Verified Confirmed Deliveries Only
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums">
                    {impact.totalDeliveredTons} MT
                  </p>
                  <p className="mt-1 text-[11px] text-[#68766D]">
                    {impact.totalDeliveredTons === 0
                      ? 'No confirmed deliveries recorded yet. Switch to "Explore Scenario" to inspect how the IPCC formula behaves.'
                      : 'Pulled live from confirmed delivered transactions in the database.'}
                  </p>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="burn-baseline-slider"
                    className="font-semibold text-[#174D35]"
                  >
                    Assumed Share Previously Burned in Open Fields
                  </label>
                  <span className="font-[family-name:var(--font-mono)] font-bold text-[#36865A]">
                    {burnBaselinePercent}%
                  </span>
                </div>
                <input
                  id="burn-baseline-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={burnBaselinePercent}
                  onChange={(e) => setBurnBaselinePercent(Number(e.target.value))}
                  className="mt-2 w-full accent-[#174D35]"
                />
                <p className="mt-1 text-[11px] text-[#68766D]">
                  Defaults conservatively to 35% because significant residue in Karnataka is
                  already used for livestock fodder, mulching, or composting.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="moisture-slider" className="font-semibold text-[#174D35]">
                    Assumed Field Residue Moisture Content
                  </label>
                  <span className="font-[family-name:var(--font-mono)] font-bold text-[#36865A]">
                    {moisturePercent}%
                  </span>
                </div>
                <input
                  id="moisture-slider"
                  type="range"
                  min={5}
                  max={40}
                  step={1}
                  value={moisturePercent}
                  onChange={(e) => setMoisturePercent(Number(e.target.value))}
                  className="mt-2 w-full accent-[#174D35]"
                />
                <p className="mt-1 text-[11px] text-[#68766D]">
                  Converts field-weight tonnes to dry-matter (DM) tonnes before applying IPCC
                  dry-matter emission factors.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-[14px] bg-[#F8FAF6] border border-[#E2E9E2] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36865A]">
                    Residue Reused
                  </p>
                  <p
                    data-testid="calc-reused-tons"
                    className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums"
                  >
                    {estimate.residueReusedTons} MT
                  </p>
                  <p className="mt-1 text-[11px] text-[#68766D]">
                    {estimate.dryMatterReusedTons} MT dry matter
                  </p>
                </div>

                <div className="rounded-[14px] bg-[#F8FAF6] border border-[#E2E9E2] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#36865A]">
                    Est. Avoided Open Burning
                  </p>
                  <p
                    data-testid="calc-avoided-burning"
                    className="mt-2 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums"
                  >
                    {estimate.estimatedAvoidedOpenBurningTons} MT
                  </p>
                  <p className="mt-1 text-[11px] text-[#68766D]">
                    At {burnBaselinePercent}% assumed burn share
                  </p>
                </div>

                <div className="rounded-[14px] bg-[#174D35] text-[#FFFFFF] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D9A441]">
                    Est. Avoided Non-CO₂ GHG
                  </p>
                  <p
                    data-testid="calc-ghg-range"
                    className="mt-2 font-[family-name:var(--font-mono)] text-xl sm:text-2xl font-bold text-[#FFFFFF] tabular-nums"
                  >
                    {estimate.estimatedAvoidedNonCo2GhgLowTco2e}–
                    {estimate.estimatedAvoidedNonCo2GhgHighTco2e} tCO₂e
                  </p>
                  <p className="mt-1 text-[11px] text-[#CFE0D6]">CH₄ + N₂O conservative range</p>
                </div>
              </div>

              <div className="rounded-[14px] bg-[#F8FAF6] border border-[#E2E9E2] p-4 text-xs text-[#68766D] space-y-2 leading-relaxed">
                <p className="font-semibold text-[#174D35] flex items-center gap-1.5">
                  <Info className="h-4 w-4 text-[#36865A] shrink-0" aria-hidden="true" />
                  Methodology, Assumptions &amp; Data Sources
                </p>
                <p>
                  <strong>Formula:</strong> Avoided Dry Matter Burned = Reused Tonnes × Burn
                  Baseline Share × (1 − Moisture Share). Non-CO₂ open-burning factors follow{' '}
                  <strong>
                    IPCC 2006 / 2019 Refinement Guidelines (Vol. 4, Ch. 2, Table 2.5)
                  </strong>
                  : EF<sub>CH₄</sub> = 2.7 g/kg DM and EF<sub>N₂O</sub> = 0.07 g/kg DM, converted
                  with <strong>IPCC AR6 GWP₁₀₀</strong> (CH₄ non-fossil = 27.2, N₂O = 273) across a
                  combustion factor uncertainty range of 0.65–0.90.
                </p>
                <p>
                  <strong>Limitations:</strong> Biogenic CO₂ from annual crop residue is excluded
                  as short-cycle carbon; transport and industrial conversion emissions are not
                  deducted here. These figures are educational estimates and are not certified
                  carbon credits.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* TRUST & TRANSPARENCY SECTION */}
        <div
          data-testid="trust-transparency-section"
          className="cc-card p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E9E2] pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                Trust &amp; Transparency Ledger
              </p>
              <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                Verified Audit Summary &amp; Metric Definitions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setMethodologyOpen(true)}
              className="text-xs font-semibold text-[#174D35] hover:text-[#36865A] underline underline-offset-4 cursor-pointer"
            >
              Read full inclusion &amp; exclusion rules
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Verified Completed Transactions',
                val: `${impact.verifiedCompletedTransactions}`,
                sub: 'Excluding cancelled & open threads',
              },
              {
                label: 'Verified Participating Farmers',
                val: `${impact.farmersEmpowered}`,
                sub: 'Unique farmers with >= 1 verified deal',
              },
              {
                label: 'Verified Participating Buyers',
                val: `${impact.verifiedParticipatingBuyers}`,
                sub: 'Unique buyers with >= 1 verified deal',
              },
              {
                label: 'Confirmed Delivery Quantity',
                val: `${impact.totalDeliveredTons} MT`,
                sub: `${impact.confirmedDeliveryCount} confirmed deliveries`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[12px] bg-[#F8FAF6] border border-[#E2E9E2] p-4"
              >
                <p className="text-xs font-semibold text-[#68766D]">{item.label}</p>
                <p className="mt-1.5 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums">
                  {item.val}
                </p>
                <p className="mt-1 text-[11px] text-[#68766D]">{item.sub}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-[12px] bg-[#E9F3E9] border border-[#36865A]/30 px-4 py-3 text-xs text-[#174D35] flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 text-[#36865A] shrink-0" aria-hidden="true" />
              Active Integrity Filters: {impact.excludedCancelledCount} cancelled enquir
              {impact.excludedCancelledCount === 1 ? 'y' : 'ies'} excluded ·{' '}
              {impact.excludedUnverifiedDeliveryCount} sold deal
              {impact.excludedUnverifiedDeliveryCount === 1 ? '' : 's'} awaiting delivery
              confirmation excluded from Waste Reused.
            </span>
            <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#36865A]">
              Updated: {formatDateTime(impact.lastUpdatedAt)}
            </span>
          </div>

          <div className="mt-7">
            <h3 className="text-sm font-bold text-[#174D35] flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
              How CropCircle Keeps Four Distinct Metrics Separate
            </h3>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              {[
                {
                  title: '1. Listed Quantity',
                  body: 'Available residue posted by real farmers on CropCircle. Indicates market supply only—not yet traded or reused.',
                },
                {
                  title: '2. Sold Quantity',
                  body: 'Residue volume agreed in verified completed farmer–buyer transactions. Cancelled and duplicate enquiries are excluded.',
                },
                {
                  title: '3. Delivered Quantity',
                  body: 'Residue volume with confirmed physical delivery to a buyer for an appropriate productive reuse application.',
                },
                {
                  title: '4. Estimated Environmental Benefit',
                  body: 'Scientific low–high range derived strictly from delivered residue using transparent IPCC assumptions—never reported as a guaranteed carbon offset.',
                },
              ].map((col) => (
                <div
                  key={col.title}
                  className="rounded-[12px] border border-[#E2E9E2] bg-[#FFFFFF] p-4"
                >
                  <p className="font-bold text-[#174D35]">{col.title}</p>
                  <p className="mt-1.5 text-[#68766D] leading-relaxed">{col.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CALCULATION METHODOLOGY MODAL */}
      <ModalDialog
        isOpen={methodologyOpen}
        onClose={() => setMethodologyOpen(false)}
        eyebrow="CropCircle Impact Standard"
        title="Impact Calculation Methodology"
        maxWidthClass="max-w-2xl"
        closeLabel="Close methodology modal"
      >
        <div
          data-testid="methodology-modal"
          className="space-y-4 text-xs sm:text-sm text-[#68766D] leading-relaxed"
        >
          <div>
            <h3 className="font-bold text-[#174D35]">1. Inclusion &amp; Deduplication Rules</h3>
            <ul className="mt-1.5 list-disc pl-5 space-y-1">
              <li>All records are deduplicated by unique database ID before aggregation.</li>
              <li>
                Reference sample marketplace cards (<code>isRealUserRecord: false</code>) are
                completely excluded from listed, sold, delivered, and participant totals.
              </li>
              <li>
                Cancelled enquiries (<code>status: &quot;cancelled&quot;</code>) are excluded from
                all impact totals and participant verification counts.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#174D35]">2. Core Metric Formulas</h3>
            <ul className="mt-1.5 list-disc pl-5 space-y-1">
              <li>
                <strong>Agricultural Waste Recovered (Sold):</strong> Sum of traded tonnes across
                verified completed transactions.
              </li>
              <li>
                <strong>Waste Reused (Delivered):</strong> Sum of confirmed delivered tonnes
                strictly where <code>deliveryConfirmed === true</code> and status is{' '}
                <code>delivered_verified</code>.
              </li>
              <li>
                <strong>Farmers Empowered:</strong> Count of unique farmers with at least one
                verified completed transaction.
              </li>
              <li>
                <strong>Combine &amp; Sell Pools:</strong> Counted only for members with an
                explicit consent timestamp (<code>consentedAt</code>), preserving individual farmer
                quantities.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-[#174D35]">3. Conservative Environmental Estimation</h3>
            <p className="mt-1.5">
              Avoided open-burning non-CO₂ emissions (CH₄ and N₂O) are estimated using IPCC 2006 /
              2019 Refinement Volume 4, Chapter 2, Table 2.5 emission factors and IPCC AR6 GWP₁₀₀
              values, with a user-adjustable assumed baseline burn share (defaulting to 35%, never
              100%) and combustion factor uncertainty range (0.65–0.90).
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#E2E9E2] flex justify-end">
          <Button variant="primary" size="sm" onClick={() => setMethodologyOpen(false)}>
            Close Methodology
          </Button>
        </div>
      </ModalDialog>
    </section>
  );
}
