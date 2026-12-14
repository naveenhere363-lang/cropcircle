import { getDistrictsForState } from '../data/indiaStates';
import {
  AvailabilityWindow,
  BuyerMatchResult,
  BuyerRequirement,
  CombinedWasteGroup,
  ListingAlertRule,
  MarketplaceFilters,
  PlatformImpactMetrics,
  QuantityInputUnit,
  QuoteThread,
  TransportArrangement,
  UserAccount,
  WasteCategoryId,
  WasteListing,
} from '../types/marketplace';

export const MIN_LISTING_TONS = 0.5;
export const SMALL_QUANTITY_THRESHOLD_TONS = 5;
export const BULK_QUANTITY_THRESHOLD_TONS = 20;

export function convertToTonnes(
  rawValue: number,
  unit: QuantityInputUnit
): number {
  if (!Number.isFinite(rawValue)) return NaN;
  const tonnes = unit === 'kg' ? rawValue / 1000 : rawValue;
  return Math.round(tonnes * 1000) / 1000;
}

export function formatTonnesDisplay(tonnes: number): string {
  const rounded = Math.round(tonnes * 100) / 100;
  return `${rounded} ${rounded === 1 ? 'tonne' : 'tonnes'}`;
}

export function formatTransportLabel(arrangement: TransportArrangement): string {
  switch (arrangement) {
    case 'buyer_arranges':
      return 'Buyer arranges pickup';
    case 'farmer_arranges':
      return 'Farmer arranges local delivery';
    case 'shared_negotiable':
    default:
      return 'Shared / negotiable transport';
  }
}

export function computeGroupCombinedQuantity(group: CombinedWasteGroup): number {
  const total = group.members.reduce((sum, m) => sum + m.quantityTons, 0);
  return Math.round(total * 100) / 100;
}

export function canListingJoinGroup(
  listing: WasteListing,
  group: CombinedWasteGroup
): { allowed: boolean; reason?: string } {
  if (listing.status === 'completed') {
    return { allowed: false, reason: 'Completed listings cannot join a group.' };
  }
  if (!listing.allowCombineAndSell) {
    return {
      allowed: false,
      reason: 'Farmer consent is required before combining this listing.',
    };
  }
  if (listing.combinedGroupId) {
    return {
      allowed: false,
      reason: 'This listing is already part of a Combine & Sell group.',
    };
  }
  if (listing.categoryId !== group.categoryId) {
    return {
      allowed: false,
      reason: 'Only listings of the same agricultural residue category can be combined.',
    };
  }
  if (listing.district !== group.district) {
    return {
      allowed: false,
      reason: 'Only nearby farmers within the same district can combine into this collection.',
    };
  }
  if (group.members.some((m) => m.listingId === listing.id)) {
    return { allowed: false, reason: 'This listing is already in the group.' };
  }
  return { allowed: true };
}

export function filterAndSortListings(
  listings: WasteListing[],
  filters: MarketplaceFilters
): WasteListing[] {
  const query = filters.search.trim().toLowerCase();
  const stateDistrictSet =
    filters.state && filters.state !== 'all'
      ? new Set(getDistrictsForState(filters.state))
      : null;

  const filtered = listings.filter((item) => {
    if (item.status === 'completed') {
      return false;
    }
    if (filters.categoryId !== 'all' && item.categoryId !== filters.categoryId) {
      return false;
    }
    if (stateDistrictSet && !stateDistrictSet.has(item.district)) {
      return false;
    }
    if (filters.district !== 'all' && item.district !== filters.district) {
      return false;
    }
    if (filters.minQuantityTons > 0 && item.quantityTons < filters.minQuantityTons) {
      return false;
    }

    // Small / Medium / Bulk / Grouped quantity band filter
    if (filters.quantityBand === 'small' && item.quantityTons >= SMALL_QUANTITY_THRESHOLD_TONS) {
      return false;
    }
    if (
      filters.quantityBand === 'medium' &&
      (item.quantityTons < SMALL_QUANTITY_THRESHOLD_TONS ||
        item.quantityTons > BULK_QUANTITY_THRESHOLD_TONS)
    ) {
      return false;
    }
    if (filters.quantityBand === 'bulk' && item.quantityTons <= BULK_QUANTITY_THRESHOLD_TONS) {
      return false;
    }
    if (filters.quantityBand === 'grouped' && !item.combinedGroupId) {
      return false;
    }

    if (
      filters.availability !== 'all' &&
      item.availabilityWindow !== filters.availability
    ) {
      return false;
    }
    if (query.length > 0) {
      const haystack = [
        item.title,
        item.customResidueName || '',
        item.farmerName,
        item.district,
        item.talukOrVillage,
        item.pickupLocation,
        item.description,
        item.moistureNote,
        item.categoryId.replace(/-/g, ' '),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sortBy) {
      case 'quantity_desc':
        return b.quantityTons - a.quantityTons;
      case 'quantity_asc':
        return a.quantityTons - b.quantityTons;
      case 'available_soon':
        return (
          new Date(a.availableFromDate).getTime() - new Date(b.availableFromDate).getTime()
        );
      case 'newest':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return sorted;
}

export function filterCombinedGroups(
  groups: CombinedWasteGroup[],
  filters: MarketplaceFilters
): CombinedWasteGroup[] {
  const query = filters.search.trim().toLowerCase();
  const stateDistrictSet =
    filters.state && filters.state !== 'all'
      ? new Set(getDistrictsForState(filters.state))
      : null;

  return groups.filter((group) => {
    if (group.status === 'completed' || group.members.length === 0) {
      return false;
    }
    if (filters.categoryId !== 'all' && group.categoryId !== filters.categoryId) {
      return false;
    }
    if (stateDistrictSet && !stateDistrictSet.has(group.district)) {
      return false;
    }
    if (filters.district !== 'all' && group.district !== filters.district) {
      return false;
    }
    const combinedTons = computeGroupCombinedQuantity(group);
    if (filters.minQuantityTons > 0 && combinedTons < filters.minQuantityTons) {
      return false;
    }
    if (query.length > 0) {
      const haystack = [
        group.title,
        group.customResidueName || '',
        group.district,
        group.collectionHub,
        group.categoryId.replace(/-/g, ' '),
        ...group.members.map((m) => `${m.farmerName} ${m.talukOrVillage}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function matchNearbyBuyers(
  source: {
    categoryId: WasteCategoryId;
    district: string;
    quantityTons: number;
    isCombinedGroup?: boolean;
  },
  requirements: BuyerRequirement[],
  districtBeltMap: Record<string, string>
): BuyerMatchResult[] {
  const sourceBelt = districtBeltMap[source.district];
  const results: BuyerMatchResult[] = [];

  for (const req of requirements) {
    if (req.categoryId !== source.categoryId) {
      continue;
    }

    let proximity: BuyerMatchResult['proximity'] = 'statewide';
    let score = 40;
    if (req.district === source.district) {
      proximity = 'same_district';
      score += 40;
    } else if (sourceBelt && districtBeltMap[req.district] === sourceBelt) {
      proximity = 'same_belt';
      score += 25;
    } else {
      score += 10;
    }

    let quantityFit: BuyerMatchResult['quantityFit'] = 'direct';
    if (source.quantityTons >= req.minQuantityTons) {
      quantityFit = source.isCombinedGroup ? 'group_ready' : 'direct';
      score += 20;
    } else if (req.acceptsGroupedFarmers) {
      quantityFit = 'needs_combine';
      score += 10;
    } else {
      // Buyer requires more tonnage and does not accept grouped lots
      continue;
    }

    const transportSummary =
      req.transportArrangement === 'buyer_arranges'
        ? `Buyer arranges pickup${req.estimatedTransportCostNote ? ` (${req.estimatedTransportCostNote})` : ''}`
        : req.transportArrangement === 'farmer_arranges'
          ? `Farmer delivers to ${req.talukOrCity}, ${req.district}`
          : `Shared / negotiable transport to ${req.district}`;

    results.push({
      requirement: req,
      proximity,
      quantityFit,
      transportSummary,
      matchScore: Math.min(100, score),
    });
  }

  return results.sort((a, b) => b.matchScore - a.matchScore);
}

export function matchesAlertRule(listing: WasteListing, rule: ListingAlertRule): boolean {
  if (rule.categoryId !== 'all' && rule.categoryId !== listing.categoryId) {
    return false;
  }
  if (rule.district !== 'all' && rule.district !== listing.district) {
    return false;
  }
  if (rule.minQuantityTons > 0 && listing.quantityTons < rule.minQuantityTons) {
    return false;
  }
  return true;
}

export interface ListingInput {
  categoryId: WasteCategoryId | '';
  customResidueName: string;
  title: string;
  farmerName: string;
  district: string;
  talukOrVillage: string;
  quantityValue: string;
  quantityUnit: QuantityInputUnit;
  moistureNote: string;
  availabilityWindow: AvailabilityWindow;
  availableFromDate: string;
  pricingLabel: 'Contact for pricing' | 'Negotiable';
  transportArrangement: TransportArrangement;
  estimatedTransportCostNote: string;
  pickupLocation: string;
  description: string;
}

export function validateListingInput(input: ListingInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!input.categoryId) {
    errors.categoryId = 'Select an agricultural residue type.';
  }
  if (input.categoryId === 'other-crop-residues' && input.customResidueName.trim().length < 2) {
    errors.customResidueName = 'Specify the crop residue type (e.g., Banana stem, Coffee husk).';
  }
  if (input.title.trim().length < 5) {
    errors.title = 'Enter a clear listing title (at least 5 characters).';
  }
  if (input.farmerName.trim().length < 2) {
    errors.farmerName = 'Enter the farmer or FPO name.';
  }
  if (!input.district.trim()) {
    errors.district = 'Select a district in Karnataka.';
  }
  if (input.talukOrVillage.trim().length < 2) {
    errors.talukOrVillage = 'Enter your taluk or village.';
  }

  const rawNum = Number(input.quantityValue);
  const tonnes = convertToTonnes(rawNum, input.quantityUnit);
  if (!Number.isFinite(tonnes) || tonnes < MIN_LISTING_TONS || tonnes > 10000) {
    errors.quantityValue =
      input.quantityUnit === 'kg'
        ? 'Minimum quantity is 500 kg (0.5 tonnes).'
        : 'Enter an available quantity starting from 0.5 tonnes (up to 10,000 tonnes).';
  }

  if (input.pickupLocation.trim().length < 3) {
    errors.pickupLocation = 'Enter the pickup location or farm loading point.';
  }

  if (!input.availableFromDate.trim()) {
    errors.availableFromDate = 'Select an availability date.';
  }

  if (input.description.trim().length < 10) {
    errors.description = 'Add a short note on residue condition, storage, or loading access (min 10 characters).';
  }

  return errors;
}

export interface BuyerRequirementInput {
  buyerName: string;
  organization: string;
  categoryId: WasteCategoryId | '';
  district: string;
  talukOrCity: string;
  minQuantityTons: string;
  transportArrangement: TransportArrangement;
  estimatedTransportCostNote: string;
  notes: string;
}

export function validateBuyerRequirementInput(
  input: BuyerRequirementInput
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (input.buyerName.trim().length < 2) {
    errors.buyerName = 'Enter your full name.';
  }
  if (input.organization.trim().length < 2) {
    errors.organization = 'Enter your plant, mill, or buyer organization.';
  }
  if (!input.categoryId) {
    errors.categoryId = 'Select the agricultural residue category you are sourcing.';
  }
  if (!input.district.trim()) {
    errors.district = 'Select your Karnataka district.';
  }
  if (input.talukOrCity.trim().length < 2) {
    errors.talukOrCity = 'Enter your plant town, taluk, or city.';
  }
  const minQty = Number(input.minQuantityTons);
  if (!Number.isFinite(minQty) || minQty < MIN_LISTING_TONS || minQty > 10000) {
    errors.minQuantityTons = 'Minimum buyer quantity must be at least 0.5 tonnes.';
  }
  if (input.notes.trim().length < 8) {
    errors.notes = 'Add brief quality or pickup details (min 8 characters).';
  }

  return errors;
}

export interface QuoteInquiryInput {
  buyerName: string;
  organization: string;
  requestedQuantityTons: string;
  preferredInspectionDate: string;
  message: string;
}

export function validateQuoteInquiryInput(
  input: QuoteInquiryInput,
  maxAvailableTons: number
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (input.buyerName.trim().length < 2) {
    errors.buyerName = 'Enter your full name.';
  }
  if (input.organization.trim().length < 2) {
    errors.organization = 'Enter your company, mill, or buyer organization.';
  }

  const qty = Number(input.requestedQuantityTons);
  if (!Number.isFinite(qty) || qty <= 0) {
    errors.requestedQuantityTons = 'Enter a valid quantity in metric tons.';
  } else if (qty > maxAvailableTons) {
    errors.requestedQuantityTons = `Requested quantity cannot exceed the listed ${maxAvailableTons} MT.`;
  }

  if (!input.preferredInspectionDate.trim()) {
    errors.preferredInspectionDate = 'Select a preferred inspection or pickup date.';
  }

  if (input.message.trim().length < 8) {
    errors.message = 'Include a brief message requesting pricing or proposing inspection details.';
  }

  return errors;
}

export interface AuthInput {
  mode: 'login' | 'register';
  fullName: string;
  phone: string;
  otp: string;
  expectedOtp?: string;
  otpSent?: boolean;
  district: string;
  organization: string;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

export const ADMIN_PHONE = '9481966406';
export const COMMISSION_RATE = 0.08;
export const GST_ON_COMMISSION_RATE = 0.18;

export function isAdminUser(user: UserAccount | null | undefined): boolean {
  if (!user?.phone) return false;
  return normalizeIndianPhone(user.phone) === ADMIN_PHONE;
}

export interface RevenueBreakdown {
  saleRevenue: number;
  grossProfitCommission: number;
  gstOnCommission: number;
  netProfit: number;
}

export function computeAdminRevenueBreakdown(
  saleRevenue: number
): RevenueBreakdown {
  const safeSale = Number.isFinite(saleRevenue) && saleRevenue > 0 ? saleRevenue : 0;
  const grossProfitCommission = Math.round(safeSale * COMMISSION_RATE * 100) / 100;
  const gstOnCommission =
    Math.round(grossProfitCommission * GST_ON_COMMISSION_RATE * 100) / 100;
  const netProfit =
    Math.round((grossProfitCommission - gstOnCommission) * 100) / 100;
  return {
    saleRevenue: Math.round(safeSale * 100) / 100,
    grossProfitCommission,
    gstOnCommission,
    netProfit,
  };
}

export function validateAuthInput(input: AuthInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const phoneDigits = normalizeIndianPhone(input.phone);

  if (!/^\d{10}$/.test(phoneDigits)) {
    errors.phone = 'Enter a valid 10-digit mobile number.';
  }

  if (input.otpSent) {
    const otpDigits = input.otp.trim();
    if (!/^\d{6}$/.test(otpDigits)) {
      errors.otp = 'Enter the 6-digit OTP.';
    } else if (input.expectedOtp && otpDigits !== input.expectedOtp) {
      errors.otp = 'Incorrect OTP. Please check and try again.';
    }
  } else {
    errors.otp = 'Click Send OTP to verify your phone number.';
  }

  if (input.mode === 'register') {
    if (input.fullName.trim().length < 2) {
      errors.fullName = 'Enter your full name.';
    }
    if (!input.district.trim()) {
      errors.district = 'Select your state and district.';
    }
  }

  return errors;
}

export function validateContactInput(input: {
  name: string;
  contact: string;
  message: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2) {
    errors.name = 'Enter your name.';
  }
  if (input.contact.trim().length < 5) {
    errors.contact = 'Enter your email or preferred reply contact.';
  }
  if (input.message.trim().length < 10) {
    errors.message = 'Write a brief message (at least 10 characters).';
  }
  return errors;
}

export function computeImpactMetrics(
  users: UserAccount[],
  listings: WasteListing[],
  threads: QuoteThread[]
): PlatformImpactMetrics {
  const registeredFarmers = users.filter((u) => u.role === 'farmer').length;
  const realListings = listings.filter((l) => l.isRealUserRecord);
  const activeWasteListings = realListings.filter((l) => l.status !== 'completed').length;
  const buyerInquiries = threads.length;

  const tradedTons = threads
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + t.requestedQuantityTons, 0);

  const activeCatalog = listings.filter((l) => l.status !== 'completed');
  const totalCatalogTons = Math.round(
    activeCatalog.reduce((sum, l) => sum + l.quantityTons, 0) * 10
  ) / 10;

  const hasRealData =
    registeredFarmers > 0 || activeWasteListings > 0 || buyerInquiries > 0 || tradedTons > 0;

  return {
    hasRealData,
    registeredFarmers,
    activeWasteListings,
    buyerInquiries,
    tradedTons: Math.round(tradedTons * 10) / 10,
    totalCatalogTons,
    totalCatalogListings: activeCatalog.length,
  };
}

export function formatAvailabilityLabel(window: AvailabilityWindow): string {
  switch (window) {
    case 'immediate':
      return 'Ready now';
    case 'this_week':
      return 'Available this week';
    case 'scheduled':
    default:
      return 'Scheduled harvest';
  }
}
