import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { WASTE_CATEGORIES } from '../data/categories';
import {
  BuyerRequirement,
  QuoteThread,
  UserAccount,
  WasteCategoryId,
  WasteListing,
} from '../types/marketplace';
import {
  formatAvailabilityLabel,
  formatTonnesDisplay,
  formatTransportLabel,
} from '../utils/marketplaceLogic';
import {
  Button,
  Card,
  DashboardSidebar,
  EmptyState,
  SearchBar,
  SidebarNavItem,
  StatCard,
} from './ui/DesignSystem';

type BuyerTab = 'overview' | 'browse' | 'saved' | 'enquiries' | 'requirements';

interface BuyerDashboardViewProps {
  currentUser: UserAccount | null;
  listings: WasteListing[];
  savedIds: string[];
  threads: QuoteThread[];
  buyerRequirements: BuyerRequirement[];
  onToggleSave: (listingId: string) => void;
  onDeleteBuyerRequirement: (reqId: string) => void;
  onOpenMarketplace: (categoryId?: WasteCategoryId) => void;
  onOpenMessages: (threadId?: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

const STATUS_LABELS: Record<QuoteThread['status'], string> = {
  open: 'Open Quote',
  inspection_scheduled: 'Inspection Scheduled',
  completed: 'Verified Sale',
  delivered_verified: 'Confirmed Delivery',
  cancelled: 'Cancelled',
};

export function BuyerDashboardView({
  currentUser,
  listings,
  savedIds,
  threads,
  buyerRequirements,
  onToggleSave,
  onDeleteBuyerRequirement,
  onOpenMarketplace,
  onOpenMessages,
  onOpenAuth,
}: BuyerDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<BuyerTab>('overview');
  const [quickSearch, setQuickSearch] = useState('');

  const savedListings = useMemo(
    () => listings.filter((item) => savedIds.includes(item.id)),
    [listings, savedIds]
  );

  const activeThreads = useMemo(
    () => threads.filter((t) => t.status !== 'cancelled'),
    [threads]
  );

  const completedThreads = useMemo(
    () =>
      threads.filter(
        (t) => t.status === 'completed' || t.status === 'delivered_verified'
      ),
    [threads]
  );

  const quickBrowseListings = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    const available = listings.filter((l) => l.status !== 'completed');
    if (!q) return available.slice(0, 6);
    return available
      .filter((l) => {
        const catName =
          l.customResidueName ||
          WASTE_CATEGORIES.find((c) => c.id === l.categoryId)?.name ||
          '';
        return (
          l.title.toLowerCase().includes(q) ||
          l.district.toLowerCase().includes(q) ||
          catName.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [listings, quickSearch]);

  const activityBreakdown = useMemo(() => {
    const open = threads.filter((t) => t.status === 'open').length;
    const scheduled = threads.filter((t) => t.status === 'inspection_scheduled').length;
    const sold = threads.filter((t) => t.status === 'completed').length;
    const delivered = threads.filter((t) => t.status === 'delivered_verified').length;
    const maxCount = Math.max(open, scheduled, sold, delivered, 1);
    return [
      { label: 'Open Enquiries', count: open, color: '#36865A', pct: (open / maxCount) * 100 },
      {
        label: 'Inspection Scheduled',
        count: scheduled,
        color: '#D9A441',
        pct: (scheduled / maxCount) * 100,
      },
      { label: 'Verified Sales', count: sold, color: '#174D35', pct: (sold / maxCount) * 100 },
      {
        label: 'Confirmed Deliveries',
        count: delivered,
        color: '#103B29',
        pct: (delivered / maxCount) * 100,
      },
    ];
  }, [threads]);

  const sidebarItems: SidebarNavItem[] = [
    {
      id: 'overview',
      label: 'Purchase Activity',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'browse',
      label: 'Browse Waste',
      icon: <Search className="h-4 w-4" />,
      count: listings.filter((l) => l.status !== 'completed').length,
    },
    {
      id: 'saved',
      label: 'Saved Listings',
      icon: <Bookmark className="h-4 w-4" />,
      count: savedListings.length,
    },
    {
      id: 'enquiries',
      label: 'My Enquiries',
      icon: <MessageSquare className="h-4 w-4" />,
      count: activeThreads.length,
    },
    {
      id: 'requirements',
      label: 'Buying Demand',
      icon: <ClipboardList className="h-4 w-4" />,
      count: buyerRequirements.length,
    },
  ];

  return (
    <section
      data-testid="buyer-dashboard-view"
      className="py-10 sm:py-14 bg-[#F8FAF6] min-h-[78vh]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2E9E2] pb-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A]">
              Buyer Sourcing Workspace · Karnataka Biomass Exchange
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-[#174D35] tracking-tight">
              {currentUser
                ? `Welcome, ${currentUser.fullName}`
                : 'Buyer Dashboard'}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#68766D] max-w-2xl">
              {currentUser?.organization
                ? `${currentUser.organization} · ${currentUser.district} — Manage saved residue lots, direct farmer enquiries, and sourcing demand.`
                : 'Track saved agricultural waste listings, active farmer enquiries, and verified biomass sourcing activity in one workspace.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {!currentUser && (
              <Button variant="outline" size="sm" onClick={() => onOpenAuth('register')}>
                Register as Buyer
              </Button>
            )}
            <Button variant="primary" size="md" onClick={() => onOpenMarketplace()}>
              <span>Explore Full Marketplace</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        {/* Compact KPI Stat Cards */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard
            label="Saved Listings"
            value={savedListings.length}
            helper="Bookmarked lots ready for comparison"
            icon={<Bookmark className="h-4 w-4" />}
            accent="gold"
          />
          <StatCard
            label="Active Enquiries"
            value={activeThreads.length}
            helper="Direct quote conversations with farmers"
            icon={<MessageSquare className="h-4 w-4" />}
            accent="secondary"
          />
          <StatCard
            label="Verified Purchases"
            value={completedThreads.length}
            helper="Completed or delivery-confirmed trades"
            icon={<CheckCircle2 className="h-4 w-4" />}
            accent="forest"
          />
          <StatCard
            label="Buying Demand Posts"
            value={buyerRequirements.length}
            helper="Active sourcing requirements visible to farmers"
            icon={<ShoppingBag className="h-4 w-4" />}
            accent="secondary"
          />
        </div>

        {/* Dashboard Body: Sidebar + Main Workspace */}
        <div className="mt-8 flex flex-col lg:flex-row gap-6 items-start">
          <DashboardSidebar
            title="Buyer Workspace"
            subtitle={currentUser?.organization || 'Direct Biomass Sourcing'}
            items={sidebarItems}
            activeId={activeTab}
            onSelect={(id) => setActiveTab(id as BuyerTab)}
            footer={
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => onOpenMarketplace()}
              >
                Open Full Marketplace
              </Button>
            }
          />

          <div className="flex-1 min-w-0 w-full space-y-6">
            {/* OVERVIEW & PURCHASE ACTIVITY */}
            {activeTab === 'overview' && (
              <>
                <Card>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E9E2] pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                        Purchase Activity Overview
                      </p>
                      <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                        Enquiry &amp; Procurement Pipeline
                      </h2>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenMessages()}
                    >
                      Open Messages
                    </Button>
                  </div>

                  {threads.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-sm font-semibold text-[#174D35]">
                        No purchase activity recorded yet
                      </p>
                      <p className="mt-1.5 text-xs text-[#68766D] max-w-md mx-auto">
                        Send a quote request on any agricultural waste lot in the Marketplace to
                        track inspections, agreed deals, and verified deliveries here.
                      </p>
                      <div className="mt-5">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => onOpenMarketplace()}
                        >
                          Browse Agricultural Waste
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {activityBreakdown.map((stage) => (
                        <div key={stage.label}>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-semibold text-[#202B24]">{stage.label}</span>
                            <span className="font-[family-name:var(--font-mono)] font-bold text-[#174D35] tabular-nums">
                              {stage.count}
                            </span>
                          </div>
                          <div className="h-2.5 w-full rounded-full bg-[#E9F3E9] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${stage.count > 0 ? Math.max(stage.pct, 8) : 0}%`,
                                backgroundColor: stage.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <div className="flex items-center justify-between gap-2 border-b border-[#E2E9E2] pb-3">
                      <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                        Recent Enquiries
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('enquiries')}
                        className="text-xs font-semibold text-[#36865A] hover:text-[#174D35] cursor-pointer"
                      >
                        View all →
                      </button>
                    </div>
                    {activeThreads.length === 0 ? (
                      <p className="mt-4 text-xs text-[#68766D]">
                        You have not sent any purchase enquiries yet.
                      </p>
                    ) : (
                      <ul className="mt-3 divide-y divide-[#E2E9E2]">
                        {activeThreads.slice(0, 4).map((thread) => (
                          <li
                            key={thread.id}
                            className="py-3 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#174D35] truncate">
                                {thread.listingTitle}
                              </p>
                              <p className="mt-0.5 text-[#68766D]">
                                {thread.farmerName} · {thread.requestedQuantityTons} MT ·{' '}
                                {STATUS_LABELS[thread.status]}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenMessages(thread.id)}
                              className="font-semibold text-[#36865A] hover:text-[#174D35] whitespace-nowrap cursor-pointer"
                            >
                              Open
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>

                  <Card>
                    <div className="flex items-center justify-between gap-2 border-b border-[#E2E9E2] pb-3">
                      <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                        Saved Lots
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('saved')}
                        className="text-xs font-semibold text-[#36865A] hover:text-[#174D35] cursor-pointer"
                      >
                        View all →
                      </button>
                    </div>
                    {savedListings.length === 0 ? (
                      <p className="mt-4 text-xs text-[#68766D]">
                        Bookmark promising residue lots in the Marketplace to keep them pinned here.
                      </p>
                    ) : (
                      <ul className="mt-3 divide-y divide-[#E2E9E2]">
                        {savedListings.slice(0, 4).map((lot) => (
                          <li
                            key={lot.id}
                            className="py-3 flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#174D35] truncate">
                                {lot.title}
                              </p>
                              <p className="mt-0.5 text-[#68766D]">
                                {lot.district} · {formatTonnesDisplay(lot.quantityTons)} ·{' '}
                                {lot.pricingLabel}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onOpenMarketplace(lot.categoryId)}
                              className="font-semibold text-[#36865A] hover:text-[#174D35] whitespace-nowrap cursor-pointer"
                            >
                              Inspect
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </div>
              </>
            )}

            {/* BROWSE AGRICULTURAL WASTE */}
            {activeTab === 'browse' && (
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E9E2] pb-4">
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                      Quick Browse Agricultural Waste
                    </h2>
                    <p className="mt-1 text-xs text-[#68766D]">
                      Search active Karnataka supply or open the full Marketplace for map &amp;
                      comparison tools.
                    </p>
                  </div>
                  <SearchBar
                    value={quickSearch}
                    onChange={setQuickSearch}
                    placeholder="Filter by crop or district..."
                    ariaLabel="Quick browse agricultural waste"
                    className="sm:w-64"
                  />
                </div>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quickBrowseListings.map((lot) => {
                    const isSaved = savedIds.includes(lot.id);
                    return (
                      <div
                        key={lot.id}
                        className="rounded-[14px] border border-[#E2E9E2] bg-[#F8FAF6] p-4 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#36865A]">
                              {lot.customResidueName ||
                                WASTE_CATEGORIES.find((c) => c.id === lot.categoryId)?.name}
                            </span>
                            <span className="font-[family-name:var(--font-mono)] font-bold text-[#174D35] tabular-nums">
                              {formatTonnesDisplay(lot.quantityTons)}
                            </span>
                          </div>
                          <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold text-[#174D35]">
                            {lot.title}
                          </h3>
                          <p className="mt-1.5 text-xs text-[#68766D] inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#36865A]" aria-hidden="true" />
                            {lot.pickupLocation}
                          </p>
                          <p className="mt-1 text-xs text-[#68766D] inline-flex items-center gap-1.5">
                            <Truck className="h-3.5 w-3.5 text-[#36865A]" aria-hidden="true" />
                            {formatTransportLabel(lot.transportArrangement)} ·{' '}
                            {formatAvailabilityLabel(lot.availabilityWindow)}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#E2E9E2] flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#174D35]">
                            {lot.pricingLabel}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onToggleSave(lot.id)}
                              className={`rounded-[8px] border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                                isSaved
                                  ? 'bg-[#D9A441] text-[#103B29] border-[#D9A441]'
                                  : 'bg-[#FFFFFF] text-[#174D35] border-[#E2E9E2]'
                              }`}
                            >
                              {isSaved ? 'Saved' : 'Save'}
                            </button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => onOpenMarketplace(lot.categoryId)}
                            >
                              Request Quote
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            {/* SAVED LISTINGS */}
            {activeTab === 'saved' && (
              <>
                {savedListings.length === 0 ? (
                  <EmptyState
                    icon={<Bookmark className="h-6 w-6" />}
                    title="No saved listings yet"
                    description="Bookmark agricultural waste lots in the Marketplace to review and contact farmers later."
                    action={
                      <Button variant="primary" size="sm" onClick={() => onOpenMarketplace()}>
                        Browse Marketplace
                      </Button>
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {savedListings.map((lot) => (
                      <Card key={lot.id} interactive>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-[#36865A]">
                              {lot.customResidueName ||
                                WASTE_CATEGORIES.find((c) => c.id === lot.categoryId)?.name}
                            </p>
                            <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                              {lot.title}
                            </h3>
                          </div>
                          <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-[#174D35] tabular-nums shrink-0">
                            {formatTonnesDisplay(lot.quantityTons)}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-[#68766D]">
                          {lot.pickupLocation} · {lot.farmerName} · {lot.pricingLabel}
                        </p>
                        <div className="mt-4 pt-3 border-t border-[#E2E9E2] flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleSave(lot.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#68766D] hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove
                          </button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onOpenMarketplace(lot.categoryId)}
                          >
                            Open in Marketplace
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* MY ENQUIRIES */}
            {activeTab === 'enquiries' && (
              <>
                {threads.length === 0 ? (
                  <EmptyState
                    icon={<MessageSquare className="h-6 w-6" />}
                    title="No active purchase enquiries"
                    description="Contact a farmer or Combine & Sell pool in the Marketplace to start negotiating live pricing and pickup details."
                    action={
                      <Button variant="primary" size="sm" onClick={() => onOpenMarketplace()}>
                        Find Agricultural Waste
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    {threads.map((thread) => (
                      <Card key={thread.id}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold text-[#36865A]">
                              {STATUS_LABELS[thread.status]} · {thread.district}
                            </p>
                            <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                              {thread.listingTitle}
                            </h3>
                            <p className="mt-1 text-xs text-[#68766D]">
                              Farmer: {thread.farmerName} · Requested:{' '}
                              <strong className="text-[#174D35]">
                                {thread.requestedQuantityTons} MT
                              </strong>{' '}
                              · Preferred inspection: {thread.preferredInspectionDate}
                            </p>
                          </div>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onOpenMessages(thread.id)}
                          >
                            <MessageSquare className="h-4 w-4" aria-hidden="true" />
                            <span>Open Messages</span>
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* BUYING DEMAND REQUIREMENTS */}
            {activeTab === 'requirements' && (
              <>
                {buyerRequirements.length === 0 ? (
                  <EmptyState
                    icon={<ClipboardList className="h-6 w-6" />}
                    title="No buying requirements published yet"
                    description="Publish your plant's residue sourcing demand in the Marketplace so nearby small farmers and Combine & Sell groups can match with you."
                    action={
                      <Button variant="primary" size="sm" onClick={() => onOpenMarketplace()}>
                        Post Requirement in Marketplace
                      </Button>
                    }
                  />
                ) : (
                  <div className="space-y-4">
                    {buyerRequirements.map((req) => (
                      <Card key={req.id}>
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div>
                            <p className="text-xs font-semibold text-[#36865A]">
                              Seeking{' '}
                              {WASTE_CATEGORIES.find((c) => c.id === req.categoryId)?.name ??
                                req.categoryId}{' '}
                              · Min {req.minQuantityTons} MT
                            </p>
                            <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                              {req.organization}
                            </h3>
                            <p className="mt-1 text-xs text-[#68766D]">
                              {req.talukOrCity}, {req.district} ·{' '}
                              {formatTransportLabel(req.transportArrangement)}
                              {req.acceptsGroupedFarmers ? ' · Accepts Combine & Sell pools' : ''}
                            </p>
                            <p className="mt-2 text-xs text-[#202B24]">{req.notes}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteBuyerRequirement(req.id)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#68766D] hover:text-red-700 cursor-pointer shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
