import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Camera,
  CheckCircle2,
  Compass,
  FilePlus2,
  ListChecks,
  MapPin,
  MessageSquare,
  Package,
  PlusCircle,
  Scale,
  Settings,
  ShieldCheck,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import {
  KARNATAKA_DISTRICT_BELT,
  WASTE_CATEGORIES,
} from '../data/categories';
import {
  INDIA_STATES,
  getDistrictsForState,
  getStateIdForDistrict,
} from '../data/indiaStates';
import {
  AvailabilityWindow,
  BuyerRequirement,
  CombinedWasteGroup,
  ListingStatus,
  QuantityInputUnit,
  QuoteThread,
  ThreadStatus,
  TransportArrangement,
  UserAccount,
  WasteCategoryId,
  WasteListing,
} from '../types/marketplace';
import { EnvironmentalImpactSummary } from '../utils/impactAnalytics';
import {
  canListingJoinGroup,
  computeGroupCombinedQuantity,
  convertToTonnes,
  formatAvailabilityLabel,
  formatTonnesDisplay,
  formatTransportLabel,
  matchNearbyBuyers,
  validateListingInput,
} from '../utils/marketplaceLogic';
import {
  Button,
  Card,
  DashboardSidebar,
  EmptyState,
  SidebarNavItem,
  StatCard,
} from './ui/DesignSystem';

interface SellWasteViewProps {
  currentUser: UserAccount | null;
  userListings: WasteListing[];
  combinedGroups: CombinedWasteGroup[];
  buyerRequirements: BuyerRequirement[];
  threads: QuoteThread[];
  environmentalImpact: EnvironmentalImpactSummary;
  onCreateListing: (
    listing: Omit<WasteListing, 'id' | 'createdAt' | 'status' | 'isRealUserRecord'>
  ) => void;
  onUpdateListingStatus: (id: string, status: ListingStatus) => void;
  onToggleListingConsent: (id: string) => void;
  onDeleteListing: (id: string) => void;
  onCreateCombinedGroup: (listingId: string) => void;
  onJoinCombinedGroup: (listingId: string, groupId: string) => void;
  onLeaveCombinedGroup: (listingId: string, groupId: string) => void;
  onUpdateThreadStatus: (threadId: string, status: ThreadStatus) => void;
  onUpdateProfile: (updates: { fullName: string; district: string }) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenMessages: (threadId?: string) => void;
  onOpenImpactDashboard: () => void;
  onGoToMarketplace: () => void;
}

type FarmerSection =
  | 'create'
  | 'listings'
  | 'enquiries'
  | 'combine'
  | 'impact'
  | 'profile';

const QUICK_QUANTITIES = [
  { label: '0.5 t', value: '0.5' },
  { label: '1 t', value: '1' },
  { label: '2 t', value: '2' },
  { label: '3 t', value: '3' },
  { label: '4 t', value: '4' },
  { label: '5+ t', value: '5' },
] as const;

const STATUS_LABEL: Record<ListingStatus, string> = {
  active: 'Active',
  in_discussion: 'In Discussion',
  completed: 'Completed',
};

function readAndCompressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Empty file'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        try {
          const maxWidth = 900;
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.72));
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function SellWasteView({
  currentUser,
  userListings,
  combinedGroups,
  buyerRequirements,
  threads,
  environmentalImpact,
  onCreateListing,
  onUpdateListingStatus,
  onToggleListingConsent,
  onDeleteListing,
  onCreateCombinedGroup,
  onJoinCombinedGroup,
  onLeaveCombinedGroup,
  onUpdateThreadStatus,
  onUpdateProfile,
  onOpenAuth,
  onOpenMessages,
  onOpenImpactDashboard,
  onGoToMarketplace,
}: SellWasteViewProps) {
  const [activeSection, setActiveSection] = useState<FarmerSection>('create');

  // Listing Form State
  const [categoryId, setCategoryId] = useState<WasteCategoryId | ''>('paddy-straw');
  const [customResidueName, setCustomResidueName] = useState('');
  const [title, setTitle] = useState('');
  const [farmerName, setFarmerName] = useState(currentUser?.fullName || '');
  const [selectedState, setSelectedState] = useState(() =>
    getStateIdForDistrict(currentUser?.district)
  );
  const [district, setDistrict] = useState(currentUser?.district || '');
  const [talukOrVillage, setTalukOrVillage] = useState('');
  const [quantityValue, setQuantityValue] = useState('2');
  const [quantityUnit, setQuantityUnit] = useState<QuantityInputUnit>('tonnes');
  const [moistureNote, setMoistureNote] = useState('Sun-dried, clean storage');
  const [availabilityWindow, setAvailabilityWindow] =
    useState<AvailabilityWindow>('immediate');
  const [availableFromDate, setAvailableFromDate] = useState('2026-12-15');
  const [pricingLabel, setPricingLabel] = useState<
    'Contact for pricing' | 'Negotiable'
  >('Contact for pricing');
  const [transportArrangement, setTransportArrangement] =
    useState<TransportArrangement>('buyer_arranges');
  const [estimatedTransportCostNote, setEstimatedTransportCostNote] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [allowCombineAndSell, setAllowCombineAndSell] = useState(true);
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoStatus, setPhotoStatus] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [publishedBanner, setPublishedBanner] = useState('');

  // Profile Settings State
  const [profileName, setProfileName] = useState(currentUser?.fullName || '');
  const [profileState, setProfileState] = useState(() =>
    getStateIdForDistrict(currentUser?.district)
  );
  const [profileDistrict, setProfileDistrict] = useState(
    currentUser?.district || ''
  );
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  useEffect(() => {
    if (currentUser) {
      setProfileName(currentUser.fullName);
      setProfileState(getStateIdForDistrict(currentUser.district));
      setProfileDistrict(currentUser.district);
      if (!farmerName) setFarmerName(currentUser.fullName);
    }
  }, [currentUser]);

  const convertedTonnes = useMemo(
    () => convertToTonnes(Number(quantityValue), quantityUnit),
    [quantityValue, quantityUnit]
  );

  const activeListingsCount = useMemo(
    () => userListings.filter((l) => l.status !== 'completed').length,
    [userListings]
  );

  const totalAvailableTons = useMemo(() => {
    const sum = userListings
      .filter((l) => l.status !== 'completed')
      .reduce((acc, item) => acc + item.quantityTons, 0);
    return Math.round(sum * 100) / 100;
  }, [userListings]);

  const completedTransactionsCount = useMemo(
    () =>
      threads.filter(
        (t) => t.status === 'completed' || t.status === 'delivered_verified'
      ).length,
    [threads]
  );

  const nearbyMatches = useMemo(() => {
    const entries: {
      sourceId: string;
      sourceTitle: string;
      sourceTons: number;
      isGroup: boolean;
      matches: ReturnType<typeof matchNearbyBuyers>;
    }[] = [];

    for (const group of combinedGroups) {
      if (group.status === 'completed' || group.members.length === 0) continue;
      const groupTons = computeGroupCombinedQuantity(group);
      const matches = matchNearbyBuyers(
        {
          categoryId: group.categoryId,
          district: group.district,
          quantityTons: groupTons,
          isCombinedGroup: true,
        },
        buyerRequirements,
        KARNATAKA_DISTRICT_BELT
      );
      if (matches.length > 0) {
        entries.push({
          sourceId: group.id,
          sourceTitle: `${group.title} (Combine & Sell Pool)`,
          sourceTons: groupTons,
          isGroup: true,
          matches,
        });
      }
    }

    for (const listing of userListings) {
      if (listing.status === 'completed') continue;
      const matches = matchNearbyBuyers(
        {
          categoryId: listing.categoryId,
          district: listing.district,
          quantityTons: listing.quantityTons,
          isCombinedGroup: false,
        },
        buyerRequirements,
        KARNATAKA_DISTRICT_BELT
      );
      if (matches.length > 0) {
        entries.push({
          sourceId: listing.id,
          sourceTitle: listing.title,
          sourceTons: listing.quantityTons,
          isGroup: false,
          matches,
        });
      }
    }

    return entries;
  }, [userListings, combinedGroups, buyerRequirements]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    const remainingSlots = Math.max(0, 4 - photos.length);
    if (remainingSlots === 0) {
      setPhotoStatus('Maximum 4 photos per listing.');
      return;
    }

    const selectedFiles = Array.from(fileList).slice(0, remainingSlots);
    setPhotoStatus('Optimizing photos for fast mobile loading...');
    try {
      const compressed = await Promise.all(
        selectedFiles.map((file) => readAndCompressImage(file))
      );
      setPhotos((prev) => [...prev, ...compressed].slice(0, 4));
      setPhotoStatus('');
    } catch {
      setPhotoStatus('Some photos could not be loaded. Try a JPG or PNG image.');
    }
    e.target.value = '';
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleQuickQuantitySelect = (valueInTonnes: string) => {
    setQuantityUnit('tonnes');
    setQuantityValue(valueInTonnes);
  };

  const handleUnitChange = (nextUnit: QuantityInputUnit) => {
    if (nextUnit === quantityUnit) return;
    const currentNum = Number(quantityValue);
    if (Number.isFinite(currentNum) && currentNum > 0) {
      if (nextUnit === 'kg') {
        setQuantityValue(String(Math.round(currentNum * 1000)));
      } else {
        setQuantityValue(String(Math.round((currentNum / 1000) * 1000) / 1000));
      }
    }
    setQuantityUnit(nextUnit);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedPickup =
      pickupLocation.trim() ||
      (talukOrVillage.trim() ? `${talukOrVillage.trim()}, ${district}` : '');

    const validation = validateListingInput({
      categoryId,
      customResidueName,
      title,
      farmerName,
      district,
      talukOrVillage,
      quantityValue,
      quantityUnit,
      moistureNote,
      availabilityWindow,
      availableFromDate,
      pricingLabel,
      transportArrangement,
      estimatedTransportCostNote,
      pickupLocation: resolvedPickup,
      description,
    });
    setErrors(validation);
    if (Object.keys(validation).length > 0 || !categoryId) return;

    const finalTons = convertToTonnes(Number(quantityValue), quantityUnit);

    onCreateListing({
      categoryId,
      customResidueName:
        categoryId === 'other-crop-residues'
          ? customResidueName.trim()
          : undefined,
      title: title.trim(),
      farmerName: farmerName.trim(),
      farmerId: currentUser?.id,
      verifiedFarmer: Boolean(currentUser),
      district,
      talukOrVillage: talukOrVillage.trim(),
      quantityTons: finalTons,
      moistureNote: moistureNote.trim() || 'Field-dried residue',
      availabilityWindow,
      availableFromDate,
      pricingLabel,
      transportArrangement,
      estimatedTransportCostNote:
        estimatedTransportCostNote.trim() || undefined,
      pickupLocation: resolvedPickup,
      allowCombineAndSell,
      photos,
      description: description.trim(),
    });

    setTitle('');
    setCustomResidueName('');
    setTalukOrVillage('');
    setPickupLocation('');
    setEstimatedTransportCostNote('');
    setDescription('');
    setPhotos([]);
    setErrors({});
    setPublishedBanner(
      `Published ${formatTonnesDisplay(finalTons)} to the marketplace.${
        allowCombineAndSell
          ? ' You can now start or join a Combine & Sell pool in My Listings or Combine & Sell.'
          : ''
      }`
    );
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    onUpdateProfile({
      fullName: profileName.trim(),
      district: profileDistrict,
    });
    setFarmerName(profileName.trim());
    setDistrict(profileDistrict);
    setProfileSavedMsg('Profile settings saved.');
    setTimeout(() => setProfileSavedMsg(''), 3500);
  };

  const sidebarItems: SidebarNavItem[] = [
    {
      id: 'create',
      label: 'Create New Listing',
      icon: <FilePlus2 className="h-4 w-4" />,
    },
    {
      id: 'listings',
      label: 'My Listings',
      icon: <ListChecks className="h-4 w-4" />,
      count: userListings.length,
    },
    {
      id: 'enquiries',
      label: 'Buyer Enquiries',
      icon: <MessageSquare className="h-4 w-4" />,
      count: threads.length,
    },
    {
      id: 'combine',
      label: 'Combine & Sell',
      icon: <Users className="h-4 w-4" />,
      count: combinedGroups.length,
    },
    {
      id: 'impact',
      label: 'Track Your Impact',
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      id: 'profile',
      label: 'Profile Settings',
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <section
      data-testid="farmer-dashboard-view"
      className="py-10 sm:py-14 bg-[#F8FAF6] min-h-[78vh]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2E9E2] pb-7">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A]">
              Farmer Dashboard · Small Quantities Starting From 0.5 Tonnes
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-[#174D35] tracking-tight">
              {currentUser
                ? `Welcome back, ${currentUser.fullName}`
                : 'Sell Agricultural Residue & Grow Your Farm Value'}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#68766D] leading-relaxed">
              List small lots from 0.5 tonnes (500 kg) upwards, pool with nearby farmers through
              Combine &amp; Sell, track real buyer enquiries, and monitor verified reuse impact.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="outline" size="sm" onClick={onGoToMarketplace}>
              View Marketplace
            </Button>
            <Button variant="primary" size="sm" onClick={() => onOpenMessages()}>
              Messages ({threads.length})
            </Button>
          </div>
        </div>

        {/* Compact KPI Stat Cards */}
        <div
          data-testid="farmer-dashboard-summary"
          className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
        >
          <StatCard
            label="Total Active Listings"
            value={activeListingsCount}
            helper={`${userListings.length} total posted on this device`}
            icon={<Package className="h-4 w-4" />}
            accent="forest"
          />
          <StatCard
            label="Total Quantity Listed"
            value={`${totalAvailableTons} MT`}
            helper="Active post-harvest supply available"
            icon={<Scale className="h-4 w-4" />}
            accent="secondary"
          />
          <StatCard
            label="Buyer Enquiries"
            value={threads.length}
            helper="Direct private pricing conversations"
            icon={<MessageSquare className="h-4 w-4" />}
            accent="gold"
          />
          <StatCard
            label="Completed Transactions"
            value={completedTransactionsCount}
            helper="Verified sales & confirmed deliveries"
            icon={<CheckCircle2 className="h-4 w-4" />}
            accent="forest"
          />
        </div>

        {/* Main Responsive Dashboard Shell: Sidebar + Active Workspace */}
        <div className="mt-8 flex flex-col lg:flex-row gap-6 items-start">
          <DashboardSidebar
            title="Farmer Dashboard"
            subtitle={
              currentUser
                ? `${currentUser.district}, Karnataka`
                : 'List from 0.5 MT upwards'
            }
            items={sidebarItems}
            activeId={activeSection}
            onSelect={(id) => setActiveSection(id as FarmerSection)}
            footer={
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={onOpenImpactDashboard}
              >
                Full Impact Dashboard
              </Button>
            }
          />

          <div className="flex-1 min-w-0 w-full space-y-6">
            {/* SECTION 1: CREATE NEW LISTING */}
            {activeSection === 'create' && (
              <Card padding="lg">
                <div className="border-b border-[#E2E9E2] pb-5">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                    Create New Agricultural Waste Listing
                  </h2>
                  <p className="mt-1.5 text-sm text-[#68766D]">
                    Starting from 0.5 tonnes (500 kg). No fixed price required—buyers contact you
                    directly through private messages for current market pricing.
                  </p>
                </div>

                {publishedBanner && (
                  <div
                    role="status"
                    className="mt-5 bg-[#E9F3E9] border border-[#36865A]/30 rounded-[12px] p-4 text-sm text-[#174D35] flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="h-4 w-4 text-[#36865A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-semibold">{publishedBanner}</p>
                        <div className="mt-2 flex flex-wrap gap-4">
                          <button
                            type="button"
                            onClick={() => setActiveSection('listings')}
                            className="text-xs font-semibold text-[#174D35] underline underline-offset-4 cursor-pointer"
                          >
                            Manage in My Listings
                          </button>
                          <button
                            type="button"
                            onClick={onGoToMarketplace}
                            className="text-xs font-semibold text-[#36865A] underline underline-offset-4 cursor-pointer"
                          >
                            View Live in Marketplace
                          </button>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPublishedBanner('')}
                      aria-label="Dismiss confirmation"
                      className="text-[#68766D] hover:text-[#174D35] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="sell-category"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Residue Category
                      </label>
                      <select
                        id="sell-category"
                        value={categoryId}
                        onChange={(e) =>
                          setCategoryId(e.target.value as WasteCategoryId)
                        }
                        className="cc-input px-3 py-2.5"
                      >
                        {WASTE_CATEGORIES.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      {errors.categoryId && (
                        <p className="mt-1 text-xs text-red-700">{errors.categoryId}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="sell-pricing-label"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Pricing Preference
                      </label>
                      <select
                        id="sell-pricing-label"
                        value={pricingLabel}
                        onChange={(e) =>
                          setPricingLabel(
                            e.target.value as 'Contact for pricing' | 'Negotiable'
                          )
                        }
                        className="cc-input px-3 py-2.5"
                      >
                        <option value="Contact for pricing">Contact for pricing</option>
                        <option value="Negotiable">Negotiable</option>
                      </select>
                    </div>
                  </div>

                  {categoryId === 'other-crop-residues' && (
                    <div>
                      <label
                        htmlFor="sell-custom-residue"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Specify Crop Residue Name
                      </label>
                      <input
                        id="sell-custom-residue"
                        type="text"
                        value={customResidueName}
                        onChange={(e) => setCustomResidueName(e.target.value)}
                        placeholder="e.g., Banana Pseudostem, Coffee Husk"
                        className="cc-input px-3.5 py-2.5"
                      />
                      {errors.customResidueName && (
                        <p className="mt-1 text-xs text-red-700">
                          {errors.customResidueName}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Small-Quantity Quick Selector + Custom kg/tonnes Input */}
                  <div className="rounded-[14px] border border-[#E2E9E2] bg-[#F8FAF6] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="sell-quantity"
                        className="text-sm font-semibold text-[#174D35]"
                      >
                        Available Quantity (Min 0.5 tonnes / 500 kg)
                      </label>
                      <div
                        role="group"
                        aria-label="Quantity unit"
                        className="inline-flex rounded-[10px] border border-[#E2E9E2] bg-[#FFFFFF] p-0.5 text-xs font-semibold"
                      >
                        <button
                          type="button"
                          onClick={() => handleUnitChange('tonnes')}
                          aria-pressed={quantityUnit === 'tonnes'}
                          className={`px-2.5 py-1 rounded-[8px] cursor-pointer ${
                            quantityUnit === 'tonnes'
                              ? 'bg-[#174D35] text-[#FFFFFF]'
                              : 'text-[#68766D]'
                          }`}
                        >
                          Tonnes
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUnitChange('kg')}
                          aria-pressed={quantityUnit === 'kg'}
                          className={`px-2.5 py-1 rounded-[8px] cursor-pointer ${
                            quantityUnit === 'kg'
                              ? 'bg-[#174D35] text-[#FFFFFF]'
                              : 'text-[#68766D]'
                          }`}
                        >
                          Kilograms (kg)
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {QUICK_QUANTITIES.map((preset) => {
                        const isSelected =
                          quantityUnit === 'tonnes' && quantityValue === preset.value;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => handleQuickQuantitySelect(preset.value)}
                            className={`min-h-[38px] rounded-[10px] border text-xs font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#174D35] text-[#FFFFFF] border-[#174D35]'
                                : 'bg-[#FFFFFF] text-[#174D35] border-[#E2E9E2] hover:border-[#174D35]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                      <input
                        id="sell-quantity"
                        type="number"
                        min={quantityUnit === 'kg' ? '500' : '0.5'}
                        step={quantityUnit === 'kg' ? '50' : '0.5'}
                        value={quantityValue}
                        onChange={(e) => setQuantityValue(e.target.value)}
                        placeholder={quantityUnit === 'kg' ? 'e.g., 1500' : 'e.g., 2.5'}
                        className="cc-input flex-1 px-3.5 py-2"
                      />
                      {Number.isFinite(convertedTonnes) && convertedTonnes > 0 && (
                        <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#36865A] whitespace-nowrap">
                          = {formatTonnesDisplay(convertedTonnes)}
                          {convertedTonnes < 5 ? ' (Small lot)' : ''}
                        </span>
                      )}
                    </div>

                    {errors.quantityValue && (
                      <p className="text-xs text-red-700">{errors.quantityValue}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="sell-title"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Listing Title
                      </label>
                      <input
                        id="sell-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Dry Paddy Straw — Pandavapura"
                        className="cc-input px-3.5 py-2.5"
                      />
                      {errors.title && (
                        <p className="mt-1 text-xs text-red-700">{errors.title}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="sell-farmer-name"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Farmer or FPO Name
                      </label>
                      <input
                        id="sell-farmer-name"
                        type="text"
                        value={farmerName}
                        onChange={(e) => setFarmerName(e.target.value)}
                        placeholder="Your name or farmer group"
                        className="cc-input px-3.5 py-2.5"
                      />
                      {errors.farmerName && (
                        <p className="mt-1 text-xs text-red-700">{errors.farmerName}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="sell-state"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        State
                      </label>
                      <select
                        id="sell-state"
                        value={selectedState}
                        onChange={(e) => {
                          const nextState = e.target.value;
                          setSelectedState(nextState);
                          const districts = nextState ? getDistrictsForState(nextState) : [];
                          setDistrict(districts[0] ?? '');
                        }}
                        className="cc-input px-3 py-2.5"
                      >
                        <option value="">Select State</option>
                        {INDIA_STATES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedState && (
                      <div>
                        <label
                          htmlFor="sell-district"
                          className="block text-sm font-medium text-[#202B24] mb-1.5"
                        >
                          District
                        </label>
                        <select
                          id="sell-district"
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="cc-input px-3 py-2.5"
                        >
                          {getDistrictsForState(selectedState).map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                        {errors.district && (
                          <p className="mt-1 text-xs text-red-700">{errors.district}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sell-taluk"
                      className="block text-sm font-medium text-[#202B24] mb-1.5"
                    >
                      Taluk or Village
                    </label>
                    <input
                      id="sell-taluk"
                      type="text"
                      value={talukOrVillage}
                      onChange={(e) => setTalukOrVillage(e.target.value)}
                      placeholder="e.g., Pandavapura, Maddur"
                      className="cc-input px-3.5 py-2.5"
                    />
                    {errors.talukOrVillage && (
                      <p className="mt-1 text-xs text-red-700">{errors.talukOrVillage}</p>
                    )}
                  </div>

                  {/* Transparent Transportation */}
                  <div className="rounded-[14px] border border-[#E2E9E2] bg-[#F8FAF6] p-4 space-y-3.5">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#174D35]">
                      <Truck className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
                      <span>Transparent Transportation Details</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label
                          htmlFor="sell-transport"
                          className="block text-xs font-semibold text-[#202B24] mb-1"
                        >
                          Who Arranges Transportation?
                        </label>
                        <select
                          id="sell-transport"
                          value={transportArrangement}
                          onChange={(e) =>
                            setTransportArrangement(
                              e.target.value as TransportArrangement
                            )
                          }
                          className="cc-input !min-h-[42px] px-3 py-2"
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

                      <div>
                        <label
                          htmlFor="sell-pickup-location"
                          className="block text-xs font-semibold text-[#202B24] mb-1"
                        >
                          Pickup Location / Loading Point
                        </label>
                        <input
                          id="sell-pickup-location"
                          type="text"
                          value={pickupLocation}
                          onChange={(e) => setPickupLocation(e.target.value)}
                          placeholder="e.g., Village Main Road / Farm Yard"
                          className="cc-input !min-h-[42px] px-3 py-2"
                        />
                        {errors.pickupLocation && (
                          <p className="mt-1 text-xs text-red-700">
                            {errors.pickupLocation}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="sell-transport-cost"
                        className="block text-xs font-semibold text-[#202B24] mb-1"
                      >
                        Estimated Transport Cost Note (Optional)
                      </label>
                      <input
                        id="sell-transport-cost"
                        type="text"
                        value={estimatedTransportCostNote}
                        onChange={(e) => setEstimatedTransportCostNote(e.target.value)}
                        placeholder="e.g., Local tractor/mini-truck loading available nearby"
                        className="cc-input !min-h-[40px] px-3 py-2"
                      />
                    </div>
                    <p className="text-[11px] text-[#68766D]">
                      Transport terms are agreed directly between farmer and buyer. CropCircle
                      never promises free transportation or guaranteed buyers.
                    </p>
                  </div>

                  {/* Combine & Sell Consent */}
                  <div className="rounded-[14px] border border-[#36865A]/30 bg-[#E9F3E9]/70 p-4">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        id="sell-combine-consent"
                        type="checkbox"
                        checked={allowCombineAndSell}
                        onChange={(e) => setAllowCombineAndSell(e.target.checked)}
                        className="mt-1 h-4 w-4 accent-[#174D35] shrink-0"
                      />
                      <span className="text-xs sm:text-sm text-[#174D35] leading-relaxed">
                        <strong className="font-semibold">
                          Enable &ldquo;Combine &amp; Sell&rdquo; (Farmer Consent):
                        </strong>{' '}
                        Allow this listing to be pooled with nearby farmers offering the same
                        residue category in {district}. Your individual quantity and ownership
                        always stay separate, and you can leave a group at any time.
                      </span>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="sell-window"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Availability Window
                      </label>
                      <select
                        id="sell-window"
                        value={availabilityWindow}
                        onChange={(e) =>
                          setAvailabilityWindow(e.target.value as AvailabilityWindow)
                        }
                        className="cc-input px-3 py-2.5"
                      >
                        <option value="immediate">Ready now</option>
                        <option value="this_week">Available this week</option>
                        <option value="scheduled">Scheduled harvest</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sell-date"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Available From Date
                      </label>
                      <input
                        id="sell-date"
                        type="date"
                        value={availableFromDate}
                        onChange={(e) => setAvailableFromDate(e.target.value)}
                        className="cc-input px-3.5 py-2.5"
                      />
                      {errors.availableFromDate && (
                        <p className="mt-1 text-xs text-red-700">
                          {errors.availableFromDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="sell-moisture"
                      className="block text-sm font-medium text-[#202B24] mb-1.5"
                    >
                      Moisture &amp; Storage Condition
                    </label>
                    <input
                      id="sell-moisture"
                      type="text"
                      value={moistureNote}
                      onChange={(e) => setMoistureNote(e.target.value)}
                      placeholder="e.g., Field-dried bales, stored under shed"
                      className="cc-input px-3.5 py-2.5"
                    />
                  </div>

                  {/* Photo Upload */}
                  <div>
                    <span className="block text-sm font-medium text-[#202B24] mb-1.5">
                      Residue Photos (Optional, up to 4)
                    </span>
                    <label
                      htmlFor="sell-photo-upload"
                      className="flex items-center justify-center gap-2.5 min-h-[50px] w-full rounded-[12px] border border-dashed border-[#174D35]/40 bg-[#F8FAF6] hover:bg-[#E9F3E9] px-4 py-2.5 text-sm font-semibold text-[#174D35] transition-colors cursor-pointer"
                    >
                      <Camera className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
                      <span>Upload Photos of Your Residue</span>
                      <input
                        id="sell-photo-upload"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                    {photoStatus && (
                      <p className="mt-1 text-xs font-medium text-[#36865A]">
                        {photoStatus}
                      </p>
                    )}

                    {photos.length > 0 && (
                      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {photos.map((src, idx) => (
                          <div
                            key={`upload-${idx}`}
                            className="relative aspect-[4/3] rounded-[10px] overflow-hidden border border-[#E2E9E2] bg-[#F8FAF6]"
                          >
                            <img
                              src={src}
                              alt={`Uploaded residue preview ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(idx)}
                              aria-label={`Remove uploaded photo ${idx + 1}`}
                              className="absolute top-1 right-1 h-6 w-6 rounded-full bg-[#103B29]/85 text-[#FFFFFF] flex items-center justify-center cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sell-description"
                      className="block text-sm font-medium text-[#202B24] mb-1.5"
                    >
                      Residue Details &amp; Loading Access
                    </label>
                    <textarea
                      id="sell-description"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe baling or stacking status, vehicle access, and moisture condition..."
                      className="cc-input !min-h-[92px] px-3.5 py-2.5"
                    />
                    {errors.description && (
                      <p className="mt-1 text-xs text-red-700">{errors.description}</p>
                    )}
                  </div>

                  <div className="bg-[#F8FAF6] border border-[#E2E9E2] rounded-[12px] p-3.5 flex items-start gap-2.5 text-xs text-[#68766D]">
                    <ShieldCheck
                      className="h-4 w-4 text-[#36865A] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <p>
                      Your phone number is never displayed publicly. Buyers send quote inquiries
                      through CropCircle Messages.
                    </p>
                  </div>

                  <Button type="submit" variant="primary" size="lg">
                    Publish Residue Listing
                  </Button>
                </form>
              </Card>
            )}

            {/* SECTION 2: MY LISTINGS */}
            {activeSection === 'listings' && (
              <Card padding="lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E9E2] pb-4">
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                      My Individual Listings
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#68766D]">
                      Manage listing status, available tonnage, and Combine &amp; Sell consent for
                      each lot.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setActiveSection('create')}
                  >
                    + Create New Listing
                  </Button>
                </div>

                {userListings.length === 0 ? (
                  <div className="mt-6">
                    <EmptyState
                      icon={<Package className="h-6 w-6" />}
                      title="No residue listings published yet"
                      description="Even 0.5 tonnes (500 kg) of agricultural residue can be listed and discovered by Karnataka buyers."
                      action={
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setActiveSection('create')}
                        >
                          Create First Listing
                        </Button>
                      }
                    />
                  </div>
                ) : (
                  <ul className="mt-5 divide-y divide-[#E2E9E2]">
                    {userListings.map((item) => {
                      const eligibleGroups = combinedGroups.filter(
                        (g) => canListingJoinGroup(item, g).allowed
                      );
                      const currentGroup = combinedGroups.find(
                        (g) => g.id === item.combinedGroupId
                      );

                      return (
                        <li
                          key={item.id}
                          data-testid="farmer-listing-item"
                          className="py-5 first:pt-0 last:pb-0 space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#36865A]">
                                {item.customResidueName ||
                                  WASTE_CATEGORIES.find((c) => c.id === item.categoryId)?.name}{' '}
                                · {formatTonnesDisplay(item.quantityTons)} ·{' '}
                                {STATUS_LABEL[item.status]}
                              </p>
                              <p className="mt-0.5 font-[family-name:var(--font-display)] text-base font-bold text-[#174D35]">
                                {item.title}
                              </p>
                              <p className="mt-1 text-xs text-[#68766D]">
                                {item.farmerName} · Pickup: {item.pickupLocation}
                              </p>
                              <p className="mt-0.5 text-xs text-[#68766D]">
                                Transport: {formatTransportLabel(item.transportArrangement)}
                                {item.estimatedTransportCostNote
                                  ? ` (${item.estimatedTransportCostNote})`
                                  : ''}{' '}
                                · {formatAvailabilityLabel(item.availabilityWindow)}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <label className="sr-only" htmlFor={`status-${item.id}`}>
                                Listing status
                              </label>
                              <select
                                id={`status-${item.id}`}
                                value={item.status}
                                onChange={(e) =>
                                  onUpdateListingStatus(
                                    item.id,
                                    e.target.value as ListingStatus
                                  )
                                }
                                className="cc-input !w-auto !min-h-[36px] px-2.5 py-1 text-xs"
                              >
                                <option value="active">Active</option>
                                <option value="in_discussion">In Discussion</option>
                                <option value="completed">Completed</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => onDeleteListing(item.id)}
                                aria-label={`Remove listing ${item.title}`}
                                className="rounded-[8px] p-2 text-[#68766D] hover:bg-red-50 hover:text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {/* Combine & Sell Actions */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {currentGroup ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#36865A]">
                                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                                In pool: {currentGroup.title} (
                                {formatTonnesDisplay(
                                  computeGroupCombinedQuantity(currentGroup)
                                )}{' '}
                                combined)
                              </span>
                            ) : item.allowCombineAndSell ? (
                              <>
                                {eligibleGroups.map((grp) => (
                                  <Button
                                    key={grp.id}
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => {
                                      onJoinCombinedGroup(item.id, grp.id);
                                      setActiveSection('combine');
                                    }}
                                  >
                                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>
                                      Join Pool: {grp.title} ({computeGroupCombinedQuantity(grp)} MT)
                                    </span>
                                  </Button>
                                ))}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    onCreateCombinedGroup(item.id);
                                    setActiveSection('combine');
                                  }}
                                >
                                  <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Start Combine &amp; Sell Pool</span>
                                </Button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onToggleListingConsent(item.id)}
                                className="text-xs font-semibold text-[#36865A] underline underline-offset-4 cursor-pointer"
                              >
                                Grant Combine &amp; Sell Consent
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            )}

            {/* SECTION 3: BUYER ENQUIRIES */}
            {activeSection === 'enquiries' && (
              <Card padding="lg">
                <div className="flex items-center justify-between gap-3 border-b border-[#E2E9E2] pb-4">
                  <div>
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                      Buyer Enquiries ({threads.length})
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#68766D]">
                      Respond to quote requests, confirm sales, and verify deliveries for impact
                      tracking.
                    </p>
                  </div>
                  {threads.length > 0 && (
                    <Button variant="outline" size="sm" onClick={() => onOpenMessages()}>
                      Open Full Inbox
                    </Button>
                  )}
                </div>

                {threads.length === 0 ? (
                  <div className="mt-6">
                    <EmptyState
                      icon={<MessageSquare className="h-6 w-6" />}
                      title="No buyer enquiries received yet"
                      description="When a buyer sends a quote request on your individual listing or Combine & Sell pool, it appears here immediately."
                      action={
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setActiveSection('create')}
                        >
                          Publish a Residue Lot
                        </Button>
                      }
                    />
                  </div>
                ) : (
                  <ul className="mt-5 divide-y divide-[#E2E9E2]">
                    {threads.map((thread) => (
                      <li key={thread.id} className="py-4 first:pt-0 last:pb-0">
                        <p className="text-xs font-semibold text-[#36865A]">
                          {thread.buyerName} ({thread.organization}) ·{' '}
                          {thread.requestedQuantityTons} MT
                        </p>
                        <p className="mt-0.5 font-[family-name:var(--font-display)] text-base font-bold text-[#174D35]">
                          {thread.listingTitle}
                        </p>
                        <p className="mt-1 text-xs text-[#68766D] line-clamp-2">
                          {thread.messages[thread.messages.length - 1]?.body}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onOpenMessages(thread.id)}
                          >
                            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reply in Messages</span>
                          </Button>
                          {(thread.status === 'open' ||
                            thread.status === 'inspection_scheduled') && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => onUpdateThreadStatus(thread.id, 'completed')}
                            >
                              Confirm Completed Sale
                            </Button>
                          )}
                          {thread.status === 'completed' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => onOpenMessages(thread.id)}
                            >
                              Confirm Delivery in Messages
                            </Button>
                          )}
                          {thread.status === 'delivered_verified' && (
                            <span className="text-xs font-semibold text-[#36865A]">
                              Delivery Verified (
                              {thread.deliveredQuantityTons ?? thread.requestedQuantityTons} MT)
                            </span>
                          )}
                          {thread.status === 'cancelled' && (
                            <span className="text-xs font-semibold text-red-700">
                              Cancelled
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            )}

            {/* SECTION 4: COMBINE & SELL + NEARBY BUYER MATCHING */}
            {activeSection === 'combine' && (
              <div className="space-y-6">
                <Card padding="lg" data-testid="farmer-groups-panel">
                  <div className="border-b border-[#E2E9E2] pb-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                      Group Selling · Consent Required
                    </p>
                    <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                      Combine &amp; Sell Farmer Pools
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#68766D]">
                      Join nearby farmers offering the same residue type in your district to build
                      larger buyer opportunities while preserving every farmer&apos;s individual
                      quantity and ownership.
                    </p>
                  </div>

                  {combinedGroups.length === 0 ? (
                    <div className="mt-5 rounded-[14px] bg-[#F8FAF6] border border-[#E2E9E2] p-5 text-sm text-[#68766D]">
                      <p className="font-semibold text-[#174D35]">
                        No Combine &amp; Sell groups created yet.
                      </p>
                      <p className="mt-1 text-xs leading-relaxed">
                        Publish a residue lot with Combine &amp; Sell consent enabled, then click
                        &ldquo;Start Combine &amp; Sell Pool&rdquo; under My Listings.
                      </p>
                      <div className="mt-4">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            setActiveSection(userListings.length > 0 ? 'listings' : 'create')
                          }
                        >
                          {userListings.length > 0
                            ? 'Open My Listings to Start a Pool'
                            : 'Create Listing With Combine & Sell'}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {combinedGroups.map((group) => {
                        const combinedQty = computeGroupCombinedQuantity(group);
                        const joinableListings = userListings.filter(
                          (l) => canListingJoinGroup(l, group).allowed
                        );

                        return (
                          <article
                            key={group.id}
                            data-testid="farmer-group-card"
                            className="rounded-[14px] border border-[#E2E9E2] bg-[#F8FAF6] p-5 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-3 border-b border-[#E2E9E2] pb-3">
                              <div>
                                <p className="text-xs font-semibold text-[#36865A]">
                                  {group.customResidueName ||
                                    WASTE_CATEGORIES.find((c) => c.id === group.categoryId)
                                      ?.name}{' '}
                                  · {group.district}
                                </p>
                                <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-[#174D35]">
                                  {group.title}
                                </h3>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="font-[family-name:var(--font-mono)] text-lg font-bold text-[#174D35] tabular-nums">
                                  {formatTonnesDisplay(combinedQty)}
                                </p>
                                <p className="text-[11px] text-[#36865A] font-semibold">
                                  Combined Total
                                </p>
                              </div>
                            </div>

                            <div>
                              <p className="text-xs font-semibold text-[#68766D] mb-2">
                                Individual Quantity Tracking ({group.members.length} consented{' '}
                                {group.members.length === 1 ? 'farmer' : 'farmers'})
                              </p>
                              <ul className="space-y-1.5">
                                {group.members.map((m) => (
                                  <li
                                    key={m.listingId}
                                    className="flex items-center justify-between gap-2 bg-[#FFFFFF] border border-[#E2E9E2] rounded-[10px] px-3.5 py-2 text-xs"
                                  >
                                    <span>
                                      <strong className="text-[#174D35]">{m.farmerName}</strong> (
                                      {m.talukOrVillage}) —{' '}
                                      <span className="font-[family-name:var(--font-mono)] font-semibold text-[#174D35]">
                                        {formatTonnesDisplay(m.quantityTons)}
                                      </span>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => onLeaveCombinedGroup(m.listingId, group.id)}
                                      className="text-xs font-semibold text-[#68766D] hover:text-red-700 cursor-pointer shrink-0"
                                    >
                                      Leave
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {joinableListings.length > 0 && (
                              <div className="pt-2 border-t border-[#E2E9E2] space-y-2">
                                <p className="text-xs font-semibold text-[#36865A]">
                                  Join This Group Listing:
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  {joinableListings.map((candidate) => (
                                    <Button
                                      key={candidate.id}
                                      variant="primary"
                                      size="sm"
                                      onClick={() => onJoinCombinedGroup(candidate.id, group.id)}
                                    >
                                      <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>
                                        Add {candidate.farmerName} ({candidate.quantityTons} MT)
                                      </span>
                                    </Button>
                                  ))}
                                </div>
                              </div>
                            )}

                            <p className="text-xs text-[#68766D] flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-[#36865A] shrink-0" aria-hidden="true" />
                              Hub: {group.collectionHub}, {group.district} ·{' '}
                              {formatTransportLabel(group.transportArrangement)}
                            </p>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </Card>

                {/* Nearby Buyer Matching */}
                <Card padding="lg" data-testid="nearby-buyer-matching-panel">
                  <div className="border-b border-[#E2E9E2] pb-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                      Nearby Opportunities · Real Buyer Demand
                    </p>
                    <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                      Nearby Buyer Matching
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#68766D]">
                      Matches your listings and Combine &amp; Sell pools against real buyer sourcing
                      requirements by residue type, tonnage, and district proximity.
                    </p>
                  </div>

                  {buyerRequirements.length === 0 ? (
                    <div className="mt-5 rounded-[14px] bg-[#F8FAF6] border border-[#E2E9E2] p-5 space-y-2.5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#174D35]">
                        <Compass className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
                        <span>No real buyer requirements posted yet</span>
                      </div>
                      <p className="text-xs text-[#68766D] leading-relaxed">
                        CropCircle never displays fabricated buyers. When buyers publish sourcing
                        demand in the Marketplace, matching requirements appear here automatically.
                      </p>
                      <Button variant="outline" size="sm" onClick={onGoToMarketplace}>
                        Open Marketplace Buyer Demand
                      </Button>
                    </div>
                  ) : nearbyMatches.length === 0 ? (
                    <p className="mt-5 text-xs text-[#68766D] bg-[#F8FAF6] border border-[#E2E9E2] rounded-[12px] p-4">
                      There are {buyerRequirements.length} active buyer requirements, but none
                      currently match your published residue categories or minimum tonnage. Combine
                      nearby small lots to qualify for larger minimums.
                    </p>
                  ) : (
                    <div className="mt-5 space-y-4">
                      {nearbyMatches.map((entry) => (
                        <div
                          key={entry.sourceId}
                          className="rounded-[14px] border border-[#E2E9E2] bg-[#F8FAF6] p-4 space-y-3"
                        >
                          <p className="text-xs font-semibold text-[#36865A]">
                            Matches for {entry.sourceTitle} ({formatTonnesDisplay(entry.sourceTons)})
                          </p>
                          <ul className="space-y-2.5">
                            {entry.matches.map((match) => (
                              <li
                                key={match.requirement.id}
                                className="rounded-[12px] border border-[#E2E9E2] bg-[#FFFFFF] p-4 text-xs space-y-1.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="font-bold text-sm text-[#174D35]">
                                      {match.requirement.organization}
                                    </p>
                                    <p className="text-[#68766D]">
                                      Buyer: {match.requirement.buyerName} ·{' '}
                                      {match.requirement.talukOrCity}, {match.requirement.district}
                                    </p>
                                  </div>
                                  <span className="font-[family-name:var(--font-mono)] font-semibold text-[#36865A] shrink-0">
                                    {match.proximity === 'same_district'
                                      ? 'Same District'
                                      : match.proximity === 'same_belt'
                                        ? 'Nearby Belt'
                                        : 'Karnataka'}
                                  </span>
                                </div>
                                <p className="text-[#202B24]">
                                  <strong>Min Buyer Quantity:</strong>{' '}
                                  {formatTonnesDisplay(match.requirement.minQuantityTons)} ·{' '}
                                  <span className="font-semibold text-[#36865A]">
                                    {match.quantityFit === 'group_ready'
                                      ? 'Combine & Sell Pool Meets Minimum'
                                      : match.quantityFit === 'direct'
                                        ? 'Direct Quantity Match'
                                        : 'Combine with Nearby Farmers to Meet Minimum'}
                                  </span>
                                </p>
                                <p className="text-[#68766D] flex items-center gap-1.5">
                                  <Truck className="h-3.5 w-3.5 text-[#36865A] shrink-0" aria-hidden="true" />
                                  <span>{match.transportSummary}</span>
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </div>
            )}

            {/* SECTION 5: TRACK YOUR IMPACT */}
            {activeSection === 'impact' && (
              <Card padding="lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E9E2] pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                      Verified Farm Sustainability Ledger
                    </p>
                    <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                      Track Your Environmental Impact
                    </h2>
                  </div>
                  <Button variant="primary" size="sm" onClick={onOpenImpactDashboard}>
                    Open Full Impact Dashboard
                  </Button>
                </div>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-[14px] bg-[#F8FAF6] border border-[#E2E9E2] p-4">
                    <p className="text-xs font-semibold text-[#68766D]">Residue Listed</p>
                    <p className="mt-1.5 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#174D35] tabular-nums">
                      {environmentalImpact.totalListedTons > 0
                        ? `${environmentalImpact.totalListedTons} MT`
                        : 'No verified impact data yet'}
                    </p>
                  </div>
                  <div className="rounded-[14px] bg-[#F8FAF6] border border-[#E2E9E2] p-4">
                    <p className="text-xs font-semibold text-[#68766D]">Verified Sold</p>
                    <p className="mt-1.5 font-[family-name:var(--font-mono)] text-2xl font-bold text-[#36865A] tabular-nums">
                      {environmentalImpact.totalSoldTons > 0
                        ? `${environmentalImpact.totalSoldTons} MT`
                        : 'No verified impact data yet'}
                    </p>
                  </div>
                  <div className="rounded-[14px] bg-[#174D35] text-[#FFFFFF] p-4">
                    <p className="text-xs font-semibold text-[#D9A441]">Confirmed Reused</p>
                    <p className="mt-1.5 font-[family-name:var(--font-mono)] text-2xl font-bold tabular-nums">
                      {environmentalImpact.totalDeliveredTons > 0
                        ? `${environmentalImpact.totalDeliveredTons} MT`
                        : 'No verified impact data yet'}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-xs text-[#68766D] leading-relaxed">
                  All figures reflect real verified records on this platform. Confirm delivery in
                  Messages once residue is picked up so your reused tonnage updates automatically.
                </p>
              </Card>
            )}

            {/* SECTION 6: PROFILE SETTINGS */}
            {activeSection === 'profile' && (
              <Card padding="lg">
                <div className="border-b border-[#E2E9E2] pb-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                    Account Preferences
                  </p>
                  <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-[#174D35]">
                    Farmer Profile Settings
                  </h2>
                </div>

                {!currentUser ? (
                  <div className="mt-6">
                    <EmptyState
                      icon={<Settings className="h-6 w-6" />}
                      title="Sign in to save your farmer profile"
                      description="Register a CropCircle farmer account to display a verified profile indicator on your listings and save your district defaults."
                      action={
                        <>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onOpenAuth('register')}
                          >
                            Register as Farmer
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenAuth('login')}
                          >
                            Login
                          </Button>
                        </>
                      }
                    />
                  </div>
                ) : (
                  <form onSubmit={handleProfileSave} className="mt-6 space-y-4 max-w-lg">
                    {profileSavedMsg && (
                      <p
                        role="status"
                        className="rounded-[10px] bg-[#E9F3E9] border border-[#36865A]/30 px-4 py-2.5 text-xs font-semibold text-[#174D35]"
                      >
                        {profileSavedMsg}
                      </p>
                    )}

                    <div>
                      <label
                        htmlFor="profile-name"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Full Name / FPO Name
                      </label>
                      <input
                        id="profile-name"
                        type="text"
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="cc-input px-3.5 py-2.5"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-state"
                        className="block text-sm font-medium text-[#202B24] mb-1.5"
                      >
                        Default State
                      </label>
                      <select
                        id="profile-state"
                        value={profileState}
                        onChange={(e) => {
                          const nextState = e.target.value;
                          setProfileState(nextState);
                          const districts = nextState ? getDistrictsForState(nextState) : [];
                          setProfileDistrict(districts[0] ?? '');
                        }}
                        className="cc-input px-3 py-2.5"
                      >
                        <option value="">Select State</option>
                        {INDIA_STATES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {profileState && (
                      <div>
                        <label
                          htmlFor="profile-district"
                          className="block text-sm font-medium text-[#202B24] mb-1.5"
                        >
                          Default District
                        </label>
                        <select
                          id="profile-district"
                          value={profileDistrict}
                          onChange={(e) => setProfileDistrict(e.target.value)}
                          className="cc-input px-3 py-2.5"
                        >
                          {getDistrictsForState(profileState).map((dist) => (
                            <option key={dist} value={dist}>
                              {dist}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <p className="text-xs text-[#68766D]">
                        Registered phone:{' '}
                        <strong className="text-[#202B24]">
                          {currentUser.phone ? `+91 ${currentUser.phone}` : currentUser.email}
                        </strong>
                      </p>
                    </div>

                    <Button type="submit" variant="primary" size="md">
                      Save Profile Changes
                    </Button>
                  </form>
                )}
              </Card>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
