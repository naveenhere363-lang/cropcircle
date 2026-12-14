import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  BadgeCheck,
  BellPlus,
  Bookmark,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  Globe2,
  Image as ImageIcon,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  SlidersHorizontal,
  Trash2,
  Truck,
  Users,
  X,
  ZoomIn,
} from 'lucide-react';
import { WASTE_CATEGORIES } from '../data/categories';
import {
  INDIA_STATES,
  INDIA_STATE_BY_ID,
  getDistrictsForState,
  getStateIdForDistrict,
} from '../data/indiaStates';
import {
  AvailabilityWindow,
  BuyerRequirement,
  CombinedWasteGroup,
  ListingAlertRule,
  MarketplaceFilters,
  PricingLabel,
  QuantityBandFilter,
  QuoteThread,
  SortOption,
  TransportArrangement,
  UserAccount,
  WasteCategoryId,
  WasteListing,
} from '../types/marketplace';
import {
  computeGroupCombinedQuantity,
  filterAndSortListings,
  filterCombinedGroups,
  formatAvailabilityLabel,
  formatTonnesDisplay,
  formatTransportLabel,
  validateBuyerRequirementInput,
  validateQuoteInquiryInput,
} from '../utils/marketplaceLogic';
import { BotanicalPlate } from './BrandVisuals';
import { KarnatakaSupplyMap } from './KarnatakaSupplyMap';
import { Button, EmptyState, ModalDialog, SearchBar } from './ui/DesignSystem';

interface MarketplaceViewProps {
  listings: WasteListing[];
  combinedGroups: CombinedWasteGroup[];
  buyerRequirements: BuyerRequirement[];
  filters: MarketplaceFilters;
  savedIds: string[];
  alertRules: ListingAlertRule[];
  currentUser: UserAccount | null;
  onUpdateFilters: (next: Partial<MarketplaceFilters>) => void;
  onResetFilters: () => void;
  onToggleSave: (listingId: string) => void;
  onCreateAlertRule: (rule: Omit<ListingAlertRule, 'id' | 'createdAt'>) => void;
  onDeleteAlertRule: (ruleId: string) => void;
  onCreateBuyerRequirement: (
    req: Omit<BuyerRequirement, 'id' | 'createdAt'>
  ) => void;
  onDeleteBuyerRequirement: (reqId: string) => void;
  onCreateQuoteThread: (
    listing: WasteListing,
    payload: {
      buyerName: string;
      organization: string;
      requestedQuantityTons: number;
      preferredInspectionDate: string;
      message: string;
      combinedGroupId?: string;
    }
  ) => QuoteThread;
  onOpenMessages: (threadId?: string) => void;
  onOpenBuyerDashboard: () => void;
  onGoToSell: () => void;
}

const QUANTITY_BANDS: { id: QuantityBandFilter; label: string }[] = [
  { id: 'all', label: 'All Quantities' },
  { id: 'small', label: 'Small (< 5 tonnes)' },
  { id: 'medium', label: 'Medium (5–20 tonnes)' },
  { id: 'bulk', label: 'Bulk (> 20 tonnes)' },
  { id: 'grouped', label: 'Grouped Agricultural Waste' },
];

export function MarketplaceView({
  listings,
  combinedGroups,
  buyerRequirements,
  filters,
  savedIds,
  alertRules,
  currentUser,
  onUpdateFilters,
  onResetFilters,
  onToggleSave,
  onCreateAlertRule,
  onDeleteAlertRule,
  onCreateBuyerRequirement,
  onDeleteBuyerRequirement,
  onCreateQuoteThread,
  onOpenMessages,
  onOpenBuyerDashboard,
  onGoToSell,
}: MarketplaceViewProps) {
  const [viewMode, setViewMode] = useState<'all' | 'saved'>('all');
  const [pricingTermsFilter, setPricingTermsFilter] = useState<'all' | PricingLabel>('all');
  const [showMap, setShowMap] = useState(false);
  const [showStatePanel, setShowStatePanel] = useState(false);
  const [stateSearch, setStateSearch] = useState('');
  const [showAlertsPanel, setShowAlertsPanel] = useState(false);
  const [showBuyerReqPanel, setShowBuyerReqPanel] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareTable, setShowCompareTable] = useState(false);
  const [detailListing, setDetailListing] = useState<WasteListing | null>(null);

  // Alert rule form state
  const [alertCategory, setAlertCategory] = useState<WasteCategoryId | 'all'>('all');
  const [alertState, setAlertState] = useState<string>('');
  const [alertDistrict, setAlertDistrict] = useState<string>('all');
  const [alertMinTons, setAlertMinTons] = useState<string>('1');
  const [alertSavedNotice, setAlertSavedNotice] = useState('');

  // Buyer sourcing requirement form state
  const [reqBuyerName, setReqBuyerName] = useState(currentUser?.fullName || '');
  const [reqOrg, setReqOrg] = useState(currentUser?.organization || '');
  const [reqCategory, setReqCategory] = useState<WasteCategoryId>('paddy-straw');
  const [reqState, setReqState] = useState<string>(() =>
    getStateIdForDistrict(currentUser?.district)
  );
  const [reqDistrict, setReqDistrict] = useState(currentUser?.district || '');
  const [reqTaluk, setReqTaluk] = useState('');
  const [reqMinQty, setReqMinQty] = useState('5');
  const [reqTransport, setReqTransport] =
    useState<TransportArrangement>('buyer_arranges');
  const [reqTransportCost, setReqTransportCost] = useState('');
  const [reqAcceptsGrouped, setReqAcceptsGrouped] = useState(true);
  const [reqNotes, setReqNotes] = useState('');
  const [reqErrors, setReqErrors] = useState<Record<string, string>>({});
  const [reqBanner, setReqBanner] = useState('');

  // Photo gallery lightbox state
  const [galleryState, setGalleryState] = useState<{
    title: string;
    photos: string[];
    index: number;
  } | null>(null);

  // Quote inquiry modal state
  const [activeQuoteTarget, setActiveQuoteTarget] = useState<{
    listing: WasteListing;
    combinedGroupId?: string;
  } | null>(null);
  const [buyerName, setBuyerName] = useState(currentUser?.fullName || '');
  const [organization, setOrganization] = useState(currentUser?.organization || '');
  const [requestedQuantityTons, setRequestedQuantityTons] = useState('');
  const [preferredInspectionDate, setPreferredInspectionDate] = useState('');
  const [message, setMessage] = useState('');
  const [quoteErrors, setQuoteErrors] = useState<Record<string, string>>({});
  const [createdThread, setCreatedThread] = useState<QuoteThread | null>(null);

  const filteredListings = useMemo(() => {
    let base = filterAndSortListings(listings, filters);
    if (pricingTermsFilter !== 'all') {
      base = base.filter((item) => item.pricingLabel === pricingTermsFilter);
    }
    if (viewMode === 'saved') {
      return base.filter((item) => savedIds.includes(item.id));
    }
    return base;
  }, [listings, filters, pricingTermsFilter, viewMode, savedIds]);

  const filteredGroups = useMemo(
    () => filterCombinedGroups(combinedGroups, filters),
    [combinedGroups, filters]
  );

  const compareListings = useMemo(
    () => listings.filter((item) => compareIds.includes(item.id)),
    [listings, compareIds]
  );

  const toggleCompare = (listingId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(listingId)) {
        const next = prev.filter((id) => id !== listingId);
        if (next.length === 0) setShowCompareTable(false);
        return next;
      }
      if (prev.length >= 3) return prev;
      return [...prev, listingId];
    });
  };

  const openQuoteModal = (listing: WasteListing, combinedGroupId?: string) => {
    setDetailListing(null);
    setActiveQuoteTarget({ listing, combinedGroupId });
    setBuyerName(currentUser?.fullName || '');
    setOrganization(currentUser?.organization || '');
    setRequestedQuantityTons(String(Math.min(listing.quantityTons, 10)));
    setPreferredInspectionDate(listing.availableFromDate || '2026-12-18');
    setMessage('');
    setQuoteErrors({});
    setCreatedThread(null);
  };

  const openGroupQuoteModal = (group: CombinedWasteGroup) => {
    const combinedQty = computeGroupCombinedQuantity(group);
    const memberNames = group.members.map((m) => m.farmerName).join(', ');
    const virtualListing: WasteListing = {
      id: group.id,
      categoryId: group.categoryId,
      customResidueName: group.customResidueName,
      title: `${group.title} (Combine & Sell Pool)`,
      farmerName: `${group.members.length} farmers (${memberNames})`,
      verifiedFarmer: true,
      district: group.district,
      talukOrVillage: group.collectionHub,
      quantityTons: combinedQty,
      moistureNote: 'Combined smallholder lots — individual ownership preserved',
      availabilityWindow: 'immediate',
      availableFromDate: '2026-12-18',
      pricingLabel: 'Contact for pricing',
      transportArrangement: group.transportArrangement,
      estimatedTransportCostNote: group.estimatedTransportCostNote,
      pickupLocation: `${group.collectionHub}, ${group.district}`,
      allowCombineAndSell: true,
      combinedGroupId: group.id,
      photos: [],
      description: `Combined group of ${group.members.length} consented farmers totaling ${combinedQty} tonnes.`,
      status: group.status,
      createdAt: group.createdAt,
      isRealUserRecord: true,
    };
    openQuoteModal(virtualListing, group.id);
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuoteTarget) return;

    const validation = validateQuoteInquiryInput(
      {
        buyerName,
        organization,
        requestedQuantityTons,
        preferredInspectionDate,
        message,
      },
      activeQuoteTarget.listing.quantityTons
    );
    setQuoteErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const thread = onCreateQuoteThread(activeQuoteTarget.listing, {
      buyerName: buyerName.trim(),
      organization: organization.trim(),
      requestedQuantityTons: Number(requestedQuantityTons),
      preferredInspectionDate,
      message: message.trim(),
      combinedGroupId: activeQuoteTarget.combinedGroupId,
    });
    setCreatedThread(thread);
  };

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateAlertRule({
      categoryId: alertCategory,
      district: alertDistrict,
      minQuantityTons: Math.max(0, Number(alertMinTons) || 0),
    });
    setAlertSavedNotice(
      'Alert created. You will be notified whenever a matching residue lot is posted.'
    );
    setTimeout(() => setAlertSavedNotice(''), 4000);
  };

  const handleBuyerRequirementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBuyerRequirementInput({
      buyerName: reqBuyerName,
      organization: reqOrg,
      categoryId: reqCategory,
      district: reqDistrict,
      talukOrCity: reqTaluk,
      minQuantityTons: reqMinQty,
      transportArrangement: reqTransport,
      estimatedTransportCostNote: reqTransportCost,
      notes: reqNotes,
    });
    setReqErrors(validation);
    if (Object.keys(validation).length > 0) return;

    onCreateBuyerRequirement({
      buyerName: reqBuyerName.trim(),
      organization: reqOrg.trim(),
      buyerId: currentUser?.id,
      categoryId: reqCategory,
      district: reqDistrict,
      talukOrCity: reqTaluk.trim(),
      minQuantityTons: Number(reqMinQty),
      transportArrangement: reqTransport,
      estimatedTransportCostNote: reqTransportCost.trim() || undefined,
      acceptsGroupedFarmers: reqAcceptsGrouped,
      notes: reqNotes.trim(),
    });

    setReqTaluk('');
    setReqTransportCost('');
    setReqNotes('');
    setReqErrors({});
    setReqBanner(
      'Buyer sourcing requirement posted. Nearby small farmers and Combine & Sell groups can now match with your requirement.'
    );
    setTimeout(() => setReqBanner(''), 5000);
  };

  const showGroupedSection =
    viewMode === 'all' &&
    (filters.quantityBand === 'grouped' ||
      (filters.quantityBand === 'all' && filteredGroups.length > 0));

  const toolbarBtnClass = (active: boolean) =>
    `cc-btn min-h-[42px] px-3.5 py-2 text-xs border whitespace-nowrap shrink-0 ${
      active
        ? 'bg-[#174D35] text-[#FFFFFF] border-[#174D35]'
        : 'bg-[#FFFFFF] text-[#174D35] border-[#E2E9E2] hover:border-[#174D35] hover:bg-[#E9F3E9]/50'
    }`;

  return (
    <section className="py-10 sm:py-14 bg-[#F8FAF6] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2E9E2] pb-7">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A]">
              Indian Residue Marketplace · Starting From 0.5 Tonnes
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-[#174D35] tracking-tight">
              Find Agricultural Residue Supply
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#68766D] leading-relaxed">
              Browse small, medium, bulk, and grouped farmer lots across all 16
              residue types. Because market rates fluctuate, contact farmers
              directly through private messages for live quotes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenBuyerDashboard}
              className={toolbarBtnClass(false)}
            >
              <LayoutDashboard className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
              Buyer Dashboard
            </button>

            <button
              type="button"
              onClick={() => setShowBuyerReqPanel((prev) => !prev)}
              aria-pressed={showBuyerReqPanel}
              className={toolbarBtnClass(showBuyerReqPanel)}
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Buyer Demand ({buyerRequirements.length})
            </button>

            <button
              type="button"
              onClick={() => setShowStatePanel((prev) => !prev)}
              aria-pressed={showStatePanel || (filters.state !== undefined && filters.state !== 'all')}
              className={toolbarBtnClass(
                showStatePanel || (filters.state !== undefined && filters.state !== 'all')
              )}
            >
              <Globe2 className="h-4 w-4" aria-hidden="true" />
              {filters.state && filters.state !== 'all'
                ? `State: ${INDIA_STATE_BY_ID[filters.state]?.name ?? filters.state}`
                : 'State'}
            </button>

            <button
              type="button"
              onClick={() => setShowMap((prev) => !prev)}
              aria-pressed={showMap}
              className={toolbarBtnClass(showMap)}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" />
              {showMap ? 'Hide Map' : 'State & District Map'}
            </button>

            <button
              type="button"
              onClick={() => setShowAlertsPanel((prev) => !prev)}
              aria-pressed={showAlertsPanel}
              className={toolbarBtnClass(showAlertsPanel)}
            >
              <BellPlus className="h-4 w-4" aria-hidden="true" />
              Alerts ({alertRules.length})
            </button>

            <button
              type="button"
              onClick={() =>
                setViewMode((prev) => (prev === 'saved' ? 'all' : 'saved'))
              }
              aria-pressed={viewMode === 'saved'}
              className={`cc-btn min-h-[42px] px-3.5 py-2 text-xs border whitespace-nowrap shrink-0 ${
                viewMode === 'saved'
                  ? 'bg-[#D9A441] text-[#103B29] border-[#D9A441]'
                  : 'bg-[#FFFFFF] text-[#174D35] border-[#E2E9E2] hover:border-[#174D35]'
              }`}
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              Saved ({savedIds.length})
            </button>

            <Button variant="primary" size="sm" onClick={onGoToSell}>
              List Agricultural Waste
            </Button>
          </div>
        </div>

        {/* Real Buyer Sourcing Requirement Panel */}
        {showBuyerReqPanel && (
          <div
            data-testid="buyer-requirement-panel"
            className="mt-6 cc-card p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E9E2] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                  Real Buyer Sourcing Demand · Nearby Farmer Matching
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                  Post a Buyer Residue Requirement
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#68766D]">
                  Tell small and medium farmers what agricultural waste your
                  plant or mill needs, your minimum tonnage, and how
                  transportation is handled.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBuyerReqPanel(false)}
                aria-label="Close buyer requirement panel"
                className="rounded-[10px] p-1.5 text-[#68766D] hover:bg-[#E9F3E9] hover:text-[#174D35] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reqBanner && (
              <p
                role="status"
                className="mt-4 bg-[#E9F3E9] border border-[#36865A]/30 rounded-[12px] px-4 py-2.5 text-xs font-semibold text-[#174D35]"
              >
                {reqBanner}
              </p>
            )}

            <form
              onSubmit={handleBuyerRequirementSubmit}
              noValidate
              className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5"
            >
              <div className="lg:col-span-3">
                <label
                  htmlFor="req-buyer-name"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Buyer Contact Name
                </label>
                <input
                  id="req-buyer-name"
                  type="text"
                  value={reqBuyerName}
                  onChange={(e) => setReqBuyerName(e.target.value)}
                  placeholder="Your full name"
                  className="cc-input !min-h-[40px] px-3 py-2"
                />
                {reqErrors.buyerName && (
                  <p className="mt-1 text-xs text-red-700">{reqErrors.buyerName}</p>
                )}
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="req-org"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Plant / Mill / Company
                </label>
                <input
                  id="req-org"
                  type="text"
                  value={reqOrg}
                  onChange={(e) => setReqOrg(e.target.value)}
                  placeholder="e.g., Cauvery Biomass Pellets"
                  className="cc-input !min-h-[40px] px-3 py-2"
                />
                {reqErrors.organization && (
                  <p className="mt-1 text-xs text-red-700">{reqErrors.organization}</p>
                )}
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="req-category"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Residue Needed
                </label>
                <select
                  id="req-category"
                  value={reqCategory}
                  onChange={(e) =>
                    setReqCategory(e.target.value as WasteCategoryId)
                  }
                  className="cc-input !min-h-[40px] px-3 py-2"
                >
                  {WASTE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="req-min-qty"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Min Quantity Requirement (MT)
                </label>
                <input
                  id="req-min-qty"
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={reqMinQty}
                  onChange={(e) => setReqMinQty(e.target.value)}
                  className="cc-input !min-h-[40px] px-3 py-2"
                />
                {reqErrors.minQuantityTons && (
                  <p className="mt-1 text-xs text-red-700">
                    {reqErrors.minQuantityTons}
                  </p>
                )}
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="req-state"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Buyer State
                </label>
                <select
                  id="req-state"
                  value={reqState}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setReqState(nextState);
                    const districts = nextState ? getDistrictsForState(nextState) : [];
                    setReqDistrict(districts[0] ?? '');
                  }}
                  className="cc-input !min-h-[40px] px-3 py-2"
                >
                  <option value="">Select State</option>
                  {INDIA_STATES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {reqState && (
                <div className="lg:col-span-3">
                  <label
                    htmlFor="req-district"
                    className="block text-xs font-semibold text-[#202B24] mb-1"
                  >
                    Buyer District
                  </label>
                  <select
                    id="req-district"
                    value={reqDistrict}
                    onChange={(e) => setReqDistrict(e.target.value)}
                    className="cc-input !min-h-[40px] px-3 py-2"
                  >
                    {getDistrictsForState(reqState).map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="lg:col-span-3">
                <label
                  htmlFor="req-taluk"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Plant Town / Taluk
                </label>
                <input
                  id="req-taluk"
                  type="text"
                  value={reqTaluk}
                  onChange={(e) => setReqTaluk(e.target.value)}
                  placeholder="e.g., Maddur Industrial Area"
                  className="cc-input !min-h-[40px] px-3 py-2"
                />
                {reqErrors.talukOrCity && (
                  <p className="mt-1 text-xs text-red-700">{reqErrors.talukOrCity}</p>
                )}
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="req-transport"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Transportation Arrangement
                </label>
                <select
                  id="req-transport"
                  value={reqTransport}
                  onChange={(e) =>
                    setReqTransport(e.target.value as TransportArrangement)
                  }
                  className="cc-input !min-h-[40px] px-3 py-2"
                >
                  <option value="buyer_arranges">Buyer arranges pickup</option>
                  <option value="farmer_arranges">
                    Farmer arranges local delivery
                  </option>
                  <option value="shared_negotiable">
                    Shared / negotiable transport
                  </option>
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="req-transport-cost"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Est. Transport Note (Optional)
                </label>
                <input
                  id="req-transport-cost"
                  type="text"
                  value={reqTransportCost}
                  onChange={(e) => setReqTransportCost(e.target.value)}
                  placeholder="e.g., Pickup within 40 km, cost split"
                  className="cc-input !min-h-[40px] px-3 py-2"
                />
              </div>

              <div className="lg:col-span-6">
                <label
                  htmlFor="req-notes"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Quality &amp; Pickup Requirements
                </label>
                <input
                  id="req-notes"
                  type="text"
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Moisture preference, baling requirement, or pickup schedule..."
                  className="cc-input !min-h-[40px] px-3 py-2"
                />
                {reqErrors.notes && (
                  <p className="mt-1 text-xs text-red-700">{reqErrors.notes}</p>
                )}
              </div>

              <div className="lg:col-span-3 flex items-end pb-2">
                <label className="inline-flex items-start gap-2 text-xs text-[#202B24] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reqAcceptsGrouped}
                    onChange={(e) => setReqAcceptsGrouped(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#174D35]"
                  />
                  <span>Accept Combine &amp; Sell grouped small farmers</span>
                </label>
              </div>

              <div className="lg:col-span-3 flex items-end">
                <Button type="submit" variant="primary" size="sm" fullWidth>
                  Publish Buyer Requirement
                </Button>
              </div>
            </form>

            {buyerRequirements.length > 0 && (
              <div className="mt-5 pt-4 border-t border-[#E2E9E2]">
                <p className="text-xs font-semibold text-[#68766D] mb-2">
                  Active Real Buyer Requirements ({buyerRequirements.length})
                </p>
                <ul className="divide-y divide-[#E2E9E2]">
                  {buyerRequirements.map((req) => (
                    <li
                      key={req.id}
                      className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                    >
                      <div className="text-[#202B24]">
                        <span className="font-semibold text-[#174D35]">
                          {req.organization}
                        </span>{' '}
                        ({req.buyerName}) · Seeking{' '}
                        <strong>
                          {WASTE_CATEGORIES.find((c) => c.id === req.categoryId)
                            ?.name ?? req.categoryId}
                        </strong>{' '}
                        · Min {req.minQuantityTons} MT · {req.talukOrCity},{' '}
                        {req.district} · {formatTransportLabel(req.transportArrangement)}
                        {req.estimatedTransportCostNote
                          ? ` (${req.estimatedTransportCostNote})`
                          : ''}
                        {req.acceptsGroupedFarmers
                          ? ' · Accepts Combine & Sell'
                          : ''}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteBuyerRequirement(req.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#68766D] hover:text-red-700 cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* State & Respective Districts Panel */}
        {showStatePanel && (
          <div
            data-testid="state-district-panel"
            className="mt-6 cc-card p-5 sm:p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E9E2] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                  India State &amp; District Explorer
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                  Select a State to View Respective Districts
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={stateSearch}
                  onChange={(e) => setStateSearch(e.target.value)}
                  placeholder="Search state..."
                  aria-label="Search Indian states"
                  className="cc-input !min-h-[38px] !w-44 px-3 py-1.5 text-xs"
                />
                {filters.state && filters.state !== 'all' && (
                  <button
                    type="button"
                    onClick={() => onUpdateFilters({ state: 'all', district: 'all' })}
                    className="text-xs font-semibold text-[#174D35] hover:text-[#36865A] underline underline-offset-4 whitespace-nowrap cursor-pointer"
                  >
                    All India
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowStatePanel(false)}
                  aria-label="Close state selector"
                  className="rounded-[10px] p-1.5 text-[#68766D] hover:bg-[#E9F3E9] hover:text-[#174D35] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* State Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onUpdateFilters({ state: 'all', district: 'all' })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  !filters.state || filters.state === 'all'
                    ? 'bg-[#174D35] text-[#FFFFFF] border-[#174D35]'
                    : 'bg-[#F8FAF6] text-[#174D35] border-[#E2E9E2] hover:border-[#174D35]'
                }`}
              >
                All India
              </button>
              {INDIA_STATES.filter((s) =>
                stateSearch.trim()
                  ? s.name.toLowerCase().includes(stateSearch.trim().toLowerCase())
                  : true
              ).map((stateInfo) => {
                const isActive = filters.state === stateInfo.id;
                return (
                  <button
                    key={stateInfo.id}
                    type="button"
                    onClick={() =>
                      onUpdateFilters({
                        state: isActive ? 'all' : stateInfo.id,
                        district: 'all',
                      })
                    }
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#174D35] text-[#FFFFFF] border-[#174D35]'
                        : 'bg-[#FFFFFF] text-[#202B24] border-[#E2E9E2] hover:border-[#36865A] hover:bg-[#E9F3E9]/60'
                    }`}
                  >
                    {stateInfo.name}
                    {stateInfo.id === 'ka' ? ' (Live)' : ''}
                  </button>
                );
              })}
            </div>

            {/* Respective Districts of Selected State */}
            {filters.state && filters.state !== 'all' && INDIA_STATE_BY_ID[filters.state] && (
              <div className="mt-5 pt-4 border-t border-[#E2E9E2]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#174D35]">
                      Districts in {INDIA_STATE_BY_ID[filters.state].name} (
                      {INDIA_STATE_BY_ID[filters.state].districts.length})
                    </h3>
                    <p className="text-xs text-[#68766D] mt-0.5">
                      {INDIA_STATE_BY_ID[filters.state].residueProfile}
                    </p>
                  </div>
                  {filters.district !== 'all' && (
                    <button
                      type="button"
                      onClick={() => onUpdateFilters({ district: 'all' })}
                      className="text-xs font-semibold text-[#36865A] hover:text-[#174D35] underline underline-offset-4 cursor-pointer"
                    >
                      All {INDIA_STATE_BY_ID[filters.state].name} Districts
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {INDIA_STATE_BY_ID[filters.state].districts.map((dist) => {
                    const isSelected = filters.district === dist;
                    return (
                      <button
                        key={dist}
                        type="button"
                        onClick={() =>
                          onUpdateFilters({
                            state: filters.state,
                            district: isSelected ? 'all' : dist,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#D9A441] text-[#103B29] border-[#174D35]'
                            : 'bg-[#F8FAF6] text-[#202B24] border-[#E2E9E2] hover:border-[#174D35] hover:bg-[#E9F3E9]'
                        }`}
                      >
                        <MapPin className="h-3 w-3 text-[#36865A]" aria-hidden="true" />
                        {dist}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Interactive State & District Map */}
        {showMap && (
          <div className="mt-6">
            <KarnatakaSupplyMap
              listings={listings}
              selectedDistrict={filters.district}
              onSelectDistrict={(district) => onUpdateFilters({ district })}
              selectedState={filters.state ?? 'all'}
              onSelectState={(stateId) =>
                onUpdateFilters({ state: stateId, district: 'all' })
              }
            />
          </div>
        )}

        {/* Matching Listing Alerts Creator */}
        {showAlertsPanel && (
          <div
            data-testid="listing-alerts-panel"
            className="mt-6 cc-card p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E9E2] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                  New Supply Notifications
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                  Create a Matching Residue Alert
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAlertsPanel(false)}
                aria-label="Close alerts panel"
                className="rounded-[10px] p-1.5 text-[#68766D] hover:bg-[#E9F3E9] hover:text-[#174D35] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleAlertSubmit}
              className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
            >
              <div className="lg:col-span-4">
                <label
                  htmlFor="alert-category"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Residue Type
                </label>
                <select
                  id="alert-category"
                  value={alertCategory}
                  onChange={(e) =>
                    setAlertCategory(e.target.value as WasteCategoryId | 'all')
                  }
                  className="cc-input !min-h-[42px] px-3 py-2"
                >
                  <option value="all">Any Residue Type</option>
                  {WASTE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-3">
                <label
                  htmlFor="alert-state"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  State
                </label>
                <select
                  id="alert-state"
                  value={alertState}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setAlertState(nextState);
                    setAlertDistrict('all');
                  }}
                  className="cc-input !min-h-[42px] px-3 py-2"
                >
                  <option value="">All States</option>
                  {INDIA_STATES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {alertState && (
                <div className="lg:col-span-3">
                  <label
                    htmlFor="alert-district"
                    className="block text-xs font-semibold text-[#202B24] mb-1"
                  >
                    District
                  </label>
                  <select
                    id="alert-district"
                    value={alertDistrict}
                    onChange={(e) => setAlertDistrict(e.target.value)}
                    className="cc-input !min-h-[42px] px-3 py-2"
                  >
                    <option value="all">
                      Any {INDIA_STATE_BY_ID[alertState]?.name ?? ''} District
                    </option>
                    {getDistrictsForState(alertState).map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="lg:col-span-2">
                <label
                  htmlFor="alert-min-tons"
                  className="block text-xs font-semibold text-[#202B24] mb-1"
                >
                  Min Quantity (MT)
                </label>
                <input
                  id="alert-min-tons"
                  type="number"
                  min="0"
                  step="0.5"
                  value={alertMinTons}
                  onChange={(e) => setAlertMinTons(e.target.value)}
                  className="cc-input !min-h-[42px] px-3 py-2"
                />
              </div>

              <div className="lg:col-span-3">
                <Button type="submit" variant="primary" size="md" fullWidth>
                  Save Listing Alert
                </Button>
              </div>
            </form>

            {alertSavedNotice && (
              <p className="mt-3 text-xs font-semibold text-[#36865A]">
                {alertSavedNotice}
              </p>
            )}

            {alertRules.length > 0 && (
              <div className="mt-5 pt-4 border-t border-[#E2E9E2]">
                <p className="text-xs font-semibold text-[#68766D] mb-2">
                  Active Alerts ({alertRules.length})
                </p>
                <ul className="divide-y divide-[#E2E9E2]">
                  {alertRules.map((rule) => {
                    const catLabel =
                      rule.categoryId === 'all'
                        ? 'All residue types'
                        : WASTE_CATEGORIES.find((c) => c.id === rule.categoryId)
                            ?.name ?? rule.categoryId;
                    return (
                      <li
                        key={rule.id}
                        className="py-2 flex items-center justify-between gap-4 text-xs sm:text-sm"
                      >
                        <span className="text-[#202B24]">
                          <strong className="font-semibold text-[#174D35]">
                            {catLabel}
                          </strong>{' '}
                          · {rule.district === 'all' ? 'All Karnataka' : rule.district}{' '}
                          · {rule.minQuantityTons > 0 ? `${rule.minQuantityTons}+ MT` : 'Any volume'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteAlertRule(rule.id)}
                          aria-label={`Remove alert for ${catLabel}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#68766D] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="mt-6 cc-card p-4 sm:p-6">
          {/* Quantity Band Quick Filters */}
          <div
            role="group"
            aria-label="Filter by quantity scale or grouped agricultural waste"
            className="flex flex-wrap items-center gap-2 pb-4 mb-4 border-b border-[#E2E9E2]"
          >
            {QUANTITY_BANDS.map((band) => {
              const isSelected = filters.quantityBand === band.id;
              return (
                <button
                  key={band.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onUpdateFilters({ quantityBand: band.id })}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-[10px] border transition-colors whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#174D35] text-[#FFFFFF] border-[#174D35]'
                      : 'bg-[#F8FAF6] text-[#202B24] border-[#E2E9E2] hover:border-[#174D35] hover:bg-[#E9F3E9]/60'
                  }`}
                >
                  {band.label}
                  {band.id === 'grouped' ? ` (${combinedGroups.length})` : ''}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5">
            {/* Real-time Search */}
            <div className="lg:col-span-3">
              <SearchBar
                id="market-search"
                value={filters.search}
                onChange={(search) => onUpdateFilters({ search })}
                placeholder="Search residue, crop, taluk, or farmer..."
                ariaLabel="Search residue listings"
              />
            </div>

            {/* Category */}
            <div className="lg:col-span-2">
              <label htmlFor="market-category" className="sr-only">
                Filter by residue type
              </label>
              <select
                id="market-category"
                value={filters.categoryId}
                onChange={(e) =>
                  onUpdateFilters({
                    categoryId: e.target.value as WasteCategoryId | 'all',
                  })
                }
                className="cc-input px-3 py-2"
              >
                <option value="all">All 16 Residue Types</option>
                {WASTE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* State */}
            <div className="lg:col-span-2">
              <label htmlFor="market-state" className="sr-only">
                Filter by state
              </label>
              <select
                id="market-state"
                value={filters.state ?? 'all'}
                onChange={(e) =>
                  onUpdateFilters({
                    state: e.target.value,
                    district: 'all',
                  })
                }
                className="cc-input px-3 py-2"
              >
                <option value="all">All States</option>
                {INDIA_STATES.map((stateInfo) => (
                  <option key={stateInfo.id} value={stateInfo.id}>
                    {stateInfo.name}
                  </option>
                ))}
              </select>
            </div>

            {/* District (visible after selecting a State) */}
            {((filters.state && filters.state !== 'all') || filters.district !== 'all') && (
              <div className="lg:col-span-2">
                <label htmlFor="market-district" className="sr-only">
                  Filter by district
                </label>
                <select
                  id="market-district"
                  value={filters.district}
                  onChange={(e) => onUpdateFilters({ district: e.target.value })}
                  className="cc-input px-3 py-2"
                >
                  <option value="all">
                    {filters.state && filters.state !== 'all' && INDIA_STATE_BY_ID[filters.state]
                      ? `All ${INDIA_STATE_BY_ID[filters.state].name} Districts`
                      : 'All Districts'}
                  </option>
                  {getDistrictsForState(filters.state).map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Minimum Quantity & Availability */}
            <div className="lg:col-span-3 grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="market-min-qty" className="sr-only">
                  Minimum quantity
                </label>
                <select
                  id="market-min-qty"
                  value={String(filters.minQuantityTons)}
                  onChange={(e) =>
                    onUpdateFilters({ minQuantityTons: Number(e.target.value) })
                  }
                  className="cc-input px-2.5 py-2"
                >
                  <option value="0">Any Qty</option>
                  <option value="0.5">0.5+ MT</option>
                  <option value="2">2+ MT</option>
                  <option value="5">5+ MT</option>
                  <option value="10">10+ MT</option>
                  <option value="20">20+ MT</option>
                </select>
              </div>

              <div>
                <label htmlFor="market-availability" className="sr-only">
                  Availability window
                </label>
                <select
                  id="market-availability"
                  value={filters.availability}
                  onChange={(e) =>
                    onUpdateFilters({
                      availability: e.target.value as AvailabilityWindow | 'all',
                    })
                  }
                  className="cc-input px-2.5 py-2"
                >
                  <option value="all">Any Time</option>
                  <option value="immediate">Ready Now</option>
                  <option value="this_week">This Week</option>
                  <option value="scheduled">Scheduled</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Summary, Pricing Terms Filter & Sort Row */}
          <div className="mt-4 pt-4 border-t border-[#E2E9E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#68766D]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#174D35]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#36865A]" aria-hidden="true" />
                {filters.quantityBand === 'grouped'
                  ? `Showing ${filteredGroups.length} Combine & Sell ${
                      filteredGroups.length === 1 ? 'pool' : 'pools'
                    }`
                  : `Showing ${filteredListings.length} ${
                      filteredListings.length === 1 ? 'listing' : 'listings'
                    }${
                      filteredGroups.length > 0 && filters.quantityBand === 'all'
                        ? ` · ${filteredGroups.length} Combine & Sell ${
                            filteredGroups.length === 1 ? 'pool' : 'pools'
                          }`
                        : ''
                    }${viewMode === 'saved' ? ' in Saved Favorites' : ''}`}
              </span>

              {(filters.search ||
                filters.categoryId !== 'all' ||
                (filters.state && filters.state !== 'all') ||
                filters.district !== 'all' ||
                filters.minQuantityTons > 0 ||
                filters.quantityBand !== 'all' ||
                filters.availability !== 'all' ||
                pricingTermsFilter !== 'all' ||
                viewMode === 'saved') && (
                <button
                  type="button"
                  onClick={() => {
                    setViewMode('all');
                    setPricingTermsFilter('all');
                    setStateSearch('');
                    onResetFilters();
                  }}
                  className="font-semibold text-[#36865A] hover:text-[#174D35] underline underline-offset-4 cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {compareIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowCompareTable((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174D35] border border-[#174D35] bg-[#E9F3E9] px-3 py-1.5 rounded-[10px] cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                  {showCompareTable
                    ? 'Hide Comparison'
                    : `Compare Selected (${compareIds.length}/3)`}
                </button>
              )}

              <div className="flex items-center gap-2">
                <label htmlFor="market-terms" className="text-xs text-[#68766D]">
                  Pricing Terms:
                </label>
                <select
                  id="market-terms"
                  value={pricingTermsFilter}
                  onChange={(e) =>
                    setPricingTermsFilter(e.target.value as 'all' | PricingLabel)
                  }
                  className="cc-input !w-auto !min-h-[36px] px-2.5 py-1 text-xs font-medium"
                >
                  <option value="all">All Terms</option>
                  <option value="Contact for pricing">Contact for pricing</option>
                  <option value="Negotiable">Negotiable</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="market-sort" className="text-xs text-[#68766D]">
                  Sort:
                </label>
                <select
                  id="market-sort"
                  value={filters.sortBy}
                  onChange={(e) =>
                    onUpdateFilters({ sortBy: e.target.value as SortOption })
                  }
                  className="cc-input !w-auto !min-h-[36px] px-2.5 py-1 text-xs font-medium"
                >
                  <option value="newest">Newest First</option>
                  <option value="quantity_desc">Largest Quantity</option>
                  <option value="quantity_asc">Smallest Quantity</option>
                  <option value="available_soon">Available Soonest</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Combine & Sell Grouped Opportunities Section */}
        {showGroupedSection && (
          <div data-testid="combined-groups-section" className="mt-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                  Combine &amp; Sell · Farmer Collection Pools
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                  Grouped Agricultural Waste Opportunities
                </h2>
              </div>
              <p className="text-xs text-[#68766D]">
                Each farmer&apos;s individual quantity and ownership remain preserved.
              </p>
            </div>

            {filteredGroups.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No grouped Combine & Sell lots yet"
                description="When nearby farmers opt in with consent to pool small quantities of the same residue type, their combined availability appears here for buyers to discover."
                action={
                  <Button variant="primary" size="sm" onClick={onGoToSell}>
                    List &amp; Combine Your Waste
                  </Button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredGroups.map((group) => {
                  const combinedTons = computeGroupCombinedQuantity(group);
                  const categoryName =
                    group.customResidueName ||
                    WASTE_CATEGORIES.find((c) => c.id === group.categoryId)?.name ||
                    group.categoryId;

                  return (
                    <article
                      key={group.id}
                      data-testid="combined-group-card"
                      className="cc-card-interactive p-6 flex flex-col"
                    >
                      <div className="flex items-start justify-between gap-4 border-b border-[#E2E9E2] pb-4">
                        <div>
                          <p className="text-xs font-semibold text-[#36865A]">
                            Combine &amp; Sell · {categoryName} · {group.members.length}{' '}
                            {group.members.length === 1 ? 'Farmer' : 'Farmers'}
                          </p>
                          <h3 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                            {group.title}
                          </h3>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-[family-name:var(--font-mono)] text-xl font-bold text-[#174D35] tabular-nums">
                            {formatTonnesDisplay(combinedTons)}
                          </p>
                          <p className="text-[11px] font-semibold text-[#36865A]">
                            Combined availability
                          </p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <p className="text-xs font-semibold text-[#68766D] mb-2">
                          Participating Farmers (Individual Ownership Preserved)
                        </p>
                        <ul className="space-y-1.5">
                          {group.members.map((member) => (
                            <li
                              key={member.listingId}
                              className="flex items-center justify-between gap-3 rounded-[10px] bg-[#F8FAF6] border border-[#E2E9E2] px-3 py-2 text-xs"
                            >
                              <span className="text-[#202B24]">
                                <strong className="font-semibold text-[#174D35]">
                                  {member.farmerName}
                                </strong>{' '}
                                · {member.talukOrVillage}
                              </span>
                              <span className="font-[family-name:var(--font-mono)] font-semibold text-[#174D35] shrink-0 tabular-nums">
                                {formatTonnesDisplay(member.quantityTons)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-[#E2E9E2] space-y-1.5 text-xs text-[#68766D]">
                        <p className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#36865A] shrink-0" aria-hidden="true" />
                          <span>
                            Pickup Hub: {group.collectionHub}, {group.district}
                          </span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <Truck className="h-3.5 w-3.5 text-[#36865A] shrink-0" aria-hidden="true" />
                          <span>
                            Transport: {formatTransportLabel(group.transportArrangement)}
                            {group.estimatedTransportCostNote
                              ? ` · Est.: ${group.estimatedTransportCostNote}`
                              : ''}
                          </span>
                        </p>
                      </div>

                      <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#174D35]">
                          Contact for pricing · Negotiable
                        </span>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => openGroupQuoteModal(group)}
                        >
                          <MessageSquare className="h-4 w-4" aria-hidden="true" />
                          <span>Request Quote on Combined Lot</span>
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Side-by-Side Comparison View (Zero Fixed Prices) */}
        {showCompareTable && compareListings.length > 0 && (
          <div
            data-testid="comparison-panel"
            className="mt-6 cc-card border-[#174D35] p-5 overflow-x-auto"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#E2E9E2] pb-3 mb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                  Side-by-Side Comparison
                </p>
                <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                  Compare Residue Lots ({compareListings.length})
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCompareIds([]);
                    setShowCompareTable(false);
                  }}
                  className="text-xs font-semibold text-[#68766D] hover:text-red-700 cursor-pointer"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setShowCompareTable(false)}
                  aria-label="Close comparison table"
                  className="rounded-md p-1 text-[#68766D] hover:bg-[#E9F3E9] hover:text-[#174D35] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E9E2]">
                  <th className="py-2 pr-4 text-xs font-semibold text-[#68766D] w-36">
                    Specification
                  </th>
                  {compareListings.map((item) => (
                    <th
                      key={item.id}
                      className="py-2 px-3 font-semibold text-[#174D35] min-w-[200px]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span>{item.title}</span>
                        <button
                          type="button"
                          onClick={() => toggleCompare(item.id)}
                          aria-label={`Remove ${item.title} from comparison`}
                          className="text-[#68766D] hover:text-red-700 cursor-pointer shrink-0"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E9E2] text-xs sm:text-sm text-[#68766D]">
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#202B24]">
                    Residue Type
                  </td>
                  {compareListings.map((item) => (
                    <td key={item.id} className="py-2.5 px-3">
                      {item.customResidueName ||
                        WASTE_CATEGORIES.find((c) => c.id === item.categoryId)?.name}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#202B24]">
                    Quantity
                  </td>
                  {compareListings.map((item) => (
                    <td
                      key={item.id}
                      className="py-2.5 px-3 font-[family-name:var(--font-mono)] font-semibold text-[#174D35] tabular-nums"
                    >
                      {formatTonnesDisplay(item.quantityTons)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#202B24]">
                    Pickup &amp; Transport
                  </td>
                  {compareListings.map((item) => (
                    <td key={item.id} className="py-2.5 px-3">
                      {item.pickupLocation} · {formatTransportLabel(item.transportArrangement)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#202B24]">
                    Availability
                  </td>
                  {compareListings.map((item) => (
                    <td key={item.id} className="py-2.5 px-3">
                      {formatAvailabilityLabel(item.availabilityWindow)} ({item.availableFromDate})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#202B24]">
                    Condition
                  </td>
                  {compareListings.map((item) => (
                    <td key={item.id} className="py-2.5 px-3">
                      {item.moistureNote}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-semibold text-[#202B24]">
                    Pricing
                  </td>
                  {compareListings.map((item) => (
                    <td
                      key={item.id}
                      className="py-2.5 px-3 font-semibold text-[#36865A]"
                    >
                      {item.pricingLabel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#202B24]">
                    Action
                  </td>
                  {compareListings.map((item) => (
                    <td key={item.id} className="py-3 px-3">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => openQuoteModal(item)}
                      >
                        Request Quote
                      </Button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Individual Listings Grid */}
        {filters.quantityBand !== 'grouped' && (
          <>
            {filteredListings.length === 0 ? (
              <div className="mt-8 max-w-xl mx-auto">
                <EmptyState
                  title={
                    viewMode === 'saved'
                      ? 'No saved residue listings yet'
                      : 'No matching residue lots found'
                  }
                  description={
                    viewMode === 'saved'
                      ? 'Click the bookmark icon on any residue card to save it for side-by-side review.'
                      : 'Try broadening your district, residue type, or quantity filter, or create an alert for upcoming supply.'
                  }
                  action={
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          setViewMode('all');
                          setPricingTermsFilter('all');
                          onResetFilters();
                        }}
                      >
                        Show All Listings
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowAlertsPanel(true)}
                      >
                        Set Supply Alert
                      </Button>
                    </>
                  }
                />
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredListings.map((listing) => {
                  const category = WASTE_CATEGORIES.find(
                    (c) => c.id === listing.categoryId
                  );
                  const isSaved = savedIds.includes(listing.id);
                  const isCompared = compareIds.includes(listing.id);
                  const hasPhotos = listing.photos.length > 0;
                  const isSmallQty = listing.quantityTons < 5;

                  return (
                    <article
                      key={listing.id}
                      data-testid="listing-card"
                      className="cc-card-interactive group flex flex-col overflow-hidden"
                    >
                      {/* Media Header */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9F3E9]">
                        {hasPhotos ? (
                          <>
                            <img
                              src={listing.photos[0]}
                              alt={`${listing.title} in ${listing.district}`}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setGalleryState({
                                  title: listing.title,
                                  photos: listing.photos,
                                  index: 0,
                                })
                              }
                              aria-label={`Open photo gallery for ${listing.title}`}
                              className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 bg-[#103B29]/85 hover:bg-[#103B29] text-[#FFFFFF] px-2.5 py-1.5 text-[11px] font-semibold rounded-[8px] transition-colors cursor-pointer"
                            >
                              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                              {listing.photos.length > 1
                                ? `${listing.photos.length} Photos`
                                : 'Zoom Photo'}
                            </button>
                          </>
                        ) : (
                          <div className="h-full w-full transition-transform duration-500 group-hover:scale-105">
                            <BotanicalPlate
                              variant={category?.botanicalVariant ?? 'other'}
                              title={
                                listing.customResidueName ||
                                category?.name ||
                                'Agricultural Residue'
                              }
                              regions={`${listing.talukOrVillage}, ${listing.district}`}
                            />
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => onToggleSave(listing.id)}
                          aria-pressed={isSaved}
                          aria-label={
                            isSaved
                              ? `Remove ${listing.title} from saved favorites`
                              : `Save ${listing.title} to favorites`
                          }
                          className={`absolute top-2.5 right-2.5 inline-flex h-9 w-9 items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${
                            isSaved
                              ? 'bg-[#D9A441] text-[#103B29] border-[#D9A441]'
                              : 'bg-[#FFFFFF]/92 text-[#174D35] border-[#E2E9E2] hover:border-[#174D35]'
                          }`}
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill={isSaved ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#36865A] truncate">
                            {listing.customResidueName || category?.name}
                            {isSmallQty ? ' · Small Lot' : ''}
                          </span>
                          <span className="font-[family-name:var(--font-mono)] font-bold text-[#174D35] shrink-0 tabular-nums">
                            {listing.quantityTons} MT
                          </span>
                        </div>

                        <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35] leading-snug">
                          {listing.title}
                        </h2>

                        <div className="mt-2.5 space-y-1.5 text-xs text-[#68766D]">
                          <p className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-[#36865A] shrink-0" aria-hidden="true" />
                            <span>Pickup: {listing.pickupLocation}</span>
                          </p>
                          <p className="inline-flex items-center gap-1.5">
                            <Truck className="h-3.5 w-3.5 text-[#36865A] shrink-0" aria-hidden="true" />
                            <span>
                              {formatTransportLabel(listing.transportArrangement)}
                              {listing.estimatedTransportCostNote
                                ? ` · ${listing.estimatedTransportCostNote}`
                                : ''}
                            </span>
                          </p>
                          <p className="flex items-center gap-1.5 flex-wrap">
                            <span>Farmer: {listing.farmerName}</span>
                            {listing.verifiedFarmer && (
                              <span className="inline-flex items-center gap-1 font-semibold text-[#36865A]">
                                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                Verified
                              </span>
                            )}
                            {listing.allowCombineAndSell && (
                              <span className="font-semibold text-[#B9872A]">
                                · Open to Combine &amp; Sell
                              </span>
                            )}
                          </p>
                          <p className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-[#36865A] shrink-0" aria-hidden="true" />
                            <span>
                              {formatAvailabilityLabel(listing.availabilityWindow)} ·{' '}
                              {listing.availableFromDate}
                            </span>
                          </p>
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-[#68766D] line-clamp-2">
                          {listing.description}
                        </p>

                        {/* Footer */}
                        <div className="mt-auto pt-4">
                          <div className="border-t border-[#E2E9E2] pt-3.5 flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#174D35]">
                              {listing.pricingLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleCompare(listing.id)}
                              aria-pressed={isCompared}
                              disabled={!isCompared && compareIds.length >= 3}
                              className={`inline-flex items-center gap-1 font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                isCompared
                                  ? 'text-[#36865A] underline underline-offset-4'
                                  : 'text-[#68766D] hover:text-[#174D35]'
                              }`}
                            >
                              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                              {isCompared ? 'Comparing' : 'Compare'}
                            </button>
                          </div>

                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setDetailListing(listing)}
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View Details</span>
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => openQuoteModal(listing)}
                            >
                              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Contact Seller</span>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Listing Details Modal */}
      <ModalDialog
        isOpen={Boolean(detailListing)}
        onClose={() => setDetailListing(null)}
        eyebrow="Agricultural Waste Lot Details"
        title={detailListing?.title ?? ''}
        maxWidthClass="max-w-xl"
        closeLabel="Close listing details"
      >
        {detailListing && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 rounded-[12px] bg-[#F8FAF6] border border-[#E2E9E2] p-4 text-xs sm:text-sm">
              <div>
                <p className="text-[#68766D]">Residue Type</p>
                <p className="mt-0.5 font-semibold text-[#174D35]">
                  {detailListing.customResidueName ||
                    WASTE_CATEGORIES.find((c) => c.id === detailListing.categoryId)?.name}
                </p>
              </div>
              <div>
                <p className="text-[#68766D]">Available Quantity</p>
                <p className="mt-0.5 font-[family-name:var(--font-mono)] font-bold text-[#174D35] tabular-nums">
                  {formatTonnesDisplay(detailListing.quantityTons)}
                </p>
              </div>
              <div>
                <p className="text-[#68766D]">Pickup Location</p>
                <p className="mt-0.5 font-semibold text-[#202B24]">
                  {detailListing.pickupLocation}
                </p>
              </div>
              <div>
                <p className="text-[#68766D]">Pricing Terms</p>
                <p className="mt-0.5 font-semibold text-[#36865A]">
                  {detailListing.pricingLabel}
                </p>
              </div>
              <div>
                <p className="text-[#68766D]">Transportation</p>
                <p className="mt-0.5 font-medium text-[#202B24]">
                  {formatTransportLabel(detailListing.transportArrangement)}
                  {detailListing.estimatedTransportCostNote
                    ? ` · ${detailListing.estimatedTransportCostNote}`
                    : ''}
                </p>
              </div>
              <div>
                <p className="text-[#68766D]">Availability</p>
                <p className="mt-0.5 font-medium text-[#202B24]">
                  {formatAvailabilityLabel(detailListing.availabilityWindow)} (
                  {detailListing.availableFromDate})
                </p>
              </div>
            </div>

            <div className="text-sm text-[#202B24] space-y-2">
              <p>
                <strong className="text-[#174D35]">Moisture &amp; Storage:</strong>{' '}
                <span className="text-[#68766D]">{detailListing.moistureNote}</span>
              </p>
              <p>
                <strong className="text-[#174D35]">Farmer:</strong>{' '}
                <span className="text-[#68766D]">{detailListing.farmerName}</span>
              </p>
              <p className="leading-relaxed text-[#68766D]">{detailListing.description}</p>
            </div>

            <div className="pt-4 border-t border-[#E2E9E2] flex flex-wrap justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => setDetailListing(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => openQuoteModal(detailListing)}
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                <span>Request Quote &amp; Message</span>
              </Button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Photo Gallery Lightbox Modal */}
      {galleryState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo gallery: ${galleryState.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#103B29]/85 p-4"
        >
          <div className="cc-modal-enter w-full max-w-3xl bg-[#FFFFFF] border border-[#E2E9E2] rounded-[16px] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E2E9E2]">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon className="h-4 w-4 text-[#36865A] shrink-0" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-[#174D35] truncate">
                  {galleryState.title} ({galleryState.index + 1}/
                  {galleryState.photos.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGalleryState(null)}
                aria-label="Close photo gallery"
                className="rounded-md p-1 text-[#68766D] hover:bg-[#E9F3E9] hover:text-[#174D35] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative bg-[#103B29] aspect-[16/10] flex items-center justify-center">
              <img
                src={galleryState.photos[galleryState.index]}
                alt={`${galleryState.title} photo ${galleryState.index + 1}`}
                className="max-h-[65vh] w-full object-contain"
              />
              {galleryState.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryState((prev) =>
                        prev
                          ? {
                              ...prev,
                              index:
                                (prev.index - 1 + prev.photos.length) %
                                prev.photos.length,
                            }
                          : null
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#FFFFFF]/90 text-[#174D35] flex items-center justify-center hover:bg-[#FFFFFF] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGalleryState((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index + 1) % prev.photos.length,
                            }
                          : null
                      )
                    }
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#FFFFFF]/90 text-[#174D35] flex items-center justify-center hover:bg-[#FFFFFF] cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {galleryState.photos.length > 1 && (
              <div className="p-3 bg-[#F8FAF6] flex items-center gap-2 overflow-x-auto">
                {galleryState.photos.map((photo, idx) => (
                  <button
                    key={`${photo.slice(0, 32)}-${idx}`}
                    type="button"
                    onClick={() =>
                      setGalleryState((prev) =>
                        prev ? { ...prev, index: idx } : null
                      )
                    }
                    className={`h-14 w-20 rounded-[8px] overflow-hidden border-2 shrink-0 cursor-pointer ${
                      idx === galleryState.index
                        ? 'border-[#174D35]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Quote Request & Direct Messaging Modal */}
      <ModalDialog
        isOpen={Boolean(activeQuoteTarget)}
        onClose={() => setActiveQuoteTarget(null)}
        eyebrow="Direct Quote Request · No Public Phone Numbers"
        title={activeQuoteTarget?.listing.title ?? ''}
        maxWidthClass="max-w-lg"
        closeLabel="Close quote modal"
      >
        {activeQuoteTarget && (
          <>
            <p className="-mt-2 mb-4 text-xs text-[#68766D]">
              {activeQuoteTarget.listing.farmerName} ·{' '}
              {activeQuoteTarget.listing.pickupLocation} ·{' '}
              {formatTonnesDisplay(activeQuoteTarget.listing.quantityTons)} (
              {formatTransportLabel(activeQuoteTarget.listing.transportArrangement)})
            </p>

            {createdThread ? (
              <div className="space-y-4">
                <div className="bg-[#E9F3E9] border border-[#36865A]/30 rounded-[12px] p-4 text-sm text-[#174D35]">
                  <p className="font-semibold inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
                    Quote request sent
                  </p>
                  <p className="mt-1.5 text-xs text-[#202B24] leading-relaxed">
                    Your private conversation is now active in Messages. Discuss live market
                    rates, moisture quality, and loading logistics directly.
                  </p>
                </div>

                <div className="flex flex-wrap justify-end gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveQuoteTarget(null)}
                  >
                    Continue Browsing
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const id = createdThread.id;
                      setActiveQuoteTarget(null);
                      onOpenMessages(id);
                    }}
                  >
                    Open Conversation in Messages
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="quote-buyer-name"
                      className="block text-sm font-medium text-[#202B24] mb-1"
                    >
                      Your Full Name
                    </label>
                    <input
                      id="quote-buyer-name"
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="e.g., Arjun Deshpande"
                      className="cc-input px-3 py-2"
                    />
                    {quoteErrors.buyerName && (
                      <p className="mt-1 text-xs text-red-700">{quoteErrors.buyerName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-org"
                      className="block text-sm font-medium text-[#202B24] mb-1"
                    >
                      Company / Mill / Unit
                    </label>
                    <input
                      id="quote-org"
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="e.g., Malnad Bio-Pellets"
                      className="cc-input px-3 py-2"
                    />
                    {quoteErrors.organization && (
                      <p className="mt-1 text-xs text-red-700">
                        {quoteErrors.organization}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="quote-qty"
                      className="block text-sm font-medium text-[#202B24] mb-1"
                    >
                      Required Quantity (MT)
                    </label>
                    <input
                      id="quote-qty"
                      type="number"
                      min="0.5"
                      max={activeQuoteTarget.listing.quantityTons}
                      step="0.5"
                      value={requestedQuantityTons}
                      onChange={(e) => setRequestedQuantityTons(e.target.value)}
                      className="cc-input px-3 py-2"
                    />
                    {quoteErrors.requestedQuantityTons && (
                      <p className="mt-1 text-xs text-red-700">
                        {quoteErrors.requestedQuantityTons}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-date"
                      className="block text-sm font-medium text-[#202B24] mb-1"
                    >
                      Preferred Inspection Date
                    </label>
                    <input
                      id="quote-date"
                      type="date"
                      value={preferredInspectionDate}
                      onChange={(e) => setPreferredInspectionDate(e.target.value)}
                      className="cc-input px-3 py-2"
                    />
                    {quoteErrors.preferredInspectionDate && (
                      <p className="mt-1 text-xs text-red-700">
                        {quoteErrors.preferredInspectionDate}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-message"
                    className="block text-sm font-medium text-[#202B24] mb-1"
                  >
                    Message &amp; Quote Inquiry
                  </label>
                  <textarea
                    id="quote-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask for current market quote, loading logistics, or baling requirements..."
                    className="cc-input !min-h-[88px] px-3 py-2"
                  />
                  {quoteErrors.message && (
                    <p className="mt-1 text-xs text-red-700">{quoteErrors.message}</p>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveQuoteTarget(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm">
                    Send Quote Request
                  </Button>
                </div>
              </form>
            )}
          </>
        )}
      </ModalDialog>
    </section>
  );
}
