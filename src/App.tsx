import React, { useEffect, useMemo, useState } from 'react';
import { AdminRevenueView } from './components/AdminRevenueView';
import { AuthModal, LegalModal } from './components/AuthAndLegalModals';
import { BuyerDashboardView } from './components/BuyerDashboardView';
import { Footer } from './components/Footer';
import { HomepageSections } from './components/HomepageSections';
import { ImpactDashboardView } from './components/ImpactDashboardView';
import { MarketplaceView } from './components/MarketplaceView';
import { MessagesView } from './components/MessagesView';
import { ActivePage, Navbar } from './components/Navbar';
import { SellWasteView } from './components/SellWasteView';
import { SAMPLE_MARKETPLACE_LISTINGS, WASTE_CATEGORIES } from './data/categories';
import {
  BuyerRequirement,
  CombinedWasteGroup,
  ContactSubmission,
  ListingAlertRule,
  ListingStatus,
  MarketplaceFilters,
  PlatformNotification,
  QuantityBandFilter,
  QuoteThread,
  ReuseApplicationType,
  ThreadStatus,
  UserAccount,
  UserRole,
  WasteCategoryId,
  WasteListing,
} from './types/marketplace';
import { computeEnvironmentalImpact } from './utils/impactAnalytics';
import {
  canListingJoinGroup,
  matchesAlertRule,
} from './utils/marketplaceLogic';

const STORAGE_KEYS = {
  users: 'cropcircle_users_v2',
  currentUser: 'cropcircle_current_user_v2',
  userListings: 'cropcircle_user_listings_v2',
  combinedGroups: 'cropcircle_combined_groups_v2',
  buyerRequirements: 'cropcircle_buyer_requirements_v2',
  threads: 'cropcircle_threads_v2',
  savedIds: 'cropcircle_saved_ids_v2',
  alertRules: 'cropcircle_alerts_v2',
  notifications: 'cropcircle_notifications_v2',
  contacts: 'cropcircle_contacts_v2',
} as const;

const DEFAULT_FILTERS: MarketplaceFilters = {
  search: '',
  categoryId: 'all',
  state: 'all',
  district: 'all',
  minQuantityTons: 0,
  quantityBand: 'all',
  availability: 'all',
  sortBy: 'newest',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function normalizeStoredListing(raw: WasteListing): WasteListing {
  return {
    ...raw,
    transportArrangement: raw.transportArrangement ?? 'buyer_arranges',
    pickupLocation:
      raw.pickupLocation || `${raw.talukOrVillage}, ${raw.district}`,
    allowCombineAndSell: Boolean(raw.allowCombineAndSell),
  };
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [users, setUsers] = useState<UserAccount[]>(() =>
    readStorage<UserAccount[]>(STORAGE_KEYS.users, [])
  );
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() =>
    readStorage<UserAccount | null>(STORAGE_KEYS.currentUser, null)
  );
  const [userListings, setUserListings] = useState<WasteListing[]>(() =>
    readStorage<WasteListing[]>(STORAGE_KEYS.userListings, []).map(
      normalizeStoredListing
    )
  );
  const [combinedGroups, setCombinedGroups] = useState<CombinedWasteGroup[]>(
    () => readStorage<CombinedWasteGroup[]>(STORAGE_KEYS.combinedGroups, [])
  );
  const [buyerRequirements, setBuyerRequirements] = useState<
    BuyerRequirement[]
  >(() => readStorage<BuyerRequirement[]>(STORAGE_KEYS.buyerRequirements, []));
  const [threads, setThreads] = useState<QuoteThread[]>(() =>
    readStorage<QuoteThread[]>(STORAGE_KEYS.threads, [])
  );
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.savedIds, [])
  );
  const [alertRules, setAlertRules] = useState<ListingAlertRule[]>(() =>
    readStorage<ListingAlertRule[]>(STORAGE_KEYS.alertRules, [])
  );
  const [notifications, setNotifications] = useState<PlatformNotification[]>(() =>
    readStorage<PlatformNotification[]>(STORAGE_KEYS.notifications, [])
  );
  const [contacts, setContacts] = useState<ContactSubmission[]>(() =>
    readStorage<ContactSubmission[]>(STORAGE_KEYS.contacts, [])
  );
  const [filters, setFilters] = useState<MarketplaceFilters>(DEFAULT_FILTERS);

  const [authModal, setAuthModal] = useState<{
    isOpen: boolean;
    mode: 'login' | 'register';
    role: UserRole;
  }>({
    isOpen: false,
    mode: 'login',
    role: 'farmer',
  });
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.users, users);
  }, [users]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.currentUser, currentUser);
  }, [currentUser]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.userListings, userListings);
  }, [userListings]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.combinedGroups, combinedGroups);
  }, [combinedGroups]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.buyerRequirements, buyerRequirements);
  }, [buyerRequirements]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.threads, threads);
  }, [threads]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.savedIds, savedIds);
  }, [savedIds]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.alertRules, alertRules);
  }, [alertRules]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.notifications, notifications);
  }, [notifications]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.contacts, contacts);
  }, [contacts]);

  const allListings = useMemo(
    () => [...userListings, ...SAMPLE_MARKETPLACE_LISTINGS],
    [userListings]
  );

  const environmentalImpact = useMemo(
    () =>
      computeEnvironmentalImpact({
        users,
        userListings,
        combinedGroups,
        buyerRequirements,
        threads,
      }),
    [users, userListings, combinedGroups, buyerRequirements, threads]
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const handleNavigatePage = (page: ActivePage, sectionId?: string) => {
    setActivePage(page);
    if (page === 'home' && sectionId && sectionId !== 'top') {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleExploreMarketplace = (
    categoryId?: WasteCategoryId,
    quantityBand?: QuantityBandFilter
  ) => {
    setFilters((prev) => ({
      ...prev,
      categoryId: categoryId ?? 'all',
      quantityBand: quantityBand ?? 'all',
    }));
    handleNavigatePage('marketplace');
  };

  const handleOpenAuth = (
    mode: 'login' | 'register',
    role: UserRole = 'farmer'
  ) => {
    setAuthModal({ isOpen: true, mode, role });
  };

  const handleAuthSuccess = (user: UserAccount, isNewRegistration: boolean) => {
    if (isNewRegistration) {
      setUsers((prev) => [user, ...prev]);
    }
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleUpdateProfile = (updates: {
    fullName: string;
    district: string;
  }) => {
    if (!currentUser) return;
    const updatedUser: UserAccount = {
      ...currentUser,
      fullName: updates.fullName,
      district: updates.district,
    };
    setCurrentUser(updatedUser);
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
    );
  };

  const handleCreateListing = (
    payload: Omit<WasteListing, 'id' | 'createdAt' | 'status' | 'isRealUserRecord'>
  ) => {
    const newListing: WasteListing = {
      ...payload,
      id: `listing-${Date.now()}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      isRealUserRecord: true,
    };

    setUserListings((prev) => [newListing, ...prev]);

    const matchedRules = alertRules.filter((rule) =>
      matchesAlertRule(newListing, rule)
    );
    if (matchedRules.length > 0) {
      const catName =
        newListing.customResidueName ||
        WASTE_CATEGORIES.find((c) => c.id === newListing.categoryId)?.name ||
        newListing.categoryId;

      const generatedNotes: PlatformNotification[] = matchedRules.map(
        (rule, index) => ({
          id: `note-alert-${Date.now()}-${index}`,
          title: `New ${catName} Match in ${newListing.district}`,
          detail: `${newListing.title} (${newListing.quantityTons} MT in ${newListing.talukOrVillage}) matches your saved supply alert.`,
          listingId: newListing.id,
          read: false,
          createdAt: new Date().toISOString(),
        })
      );
      setNotifications((prev) => [...generatedNotes, ...prev]);
    }
  };

  const handleUpdateListingStatus = (id: string, status: ListingStatus) => {
    setUserListings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    );
  };

  const handleToggleListingConsent = (id: string) => {
    setUserListings((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, allowCombineAndSell: !item.allowCombineAndSell }
          : item
      )
    );
  };

  const handleDeleteListing = (id: string) => {
    setUserListings((prev) => prev.filter((item) => item.id !== id));
    setSavedIds((prev) => prev.filter((savedId) => savedId !== id));
    setCombinedGroups((prev) =>
      prev
        .map((group) => ({
          ...group,
          members: group.members.filter((m) => m.listingId !== id),
        }))
        .filter((group) => group.members.length > 0)
    );
  };

  const handleCreateCombinedGroup = (listingId: string) => {
    const listing = userListings.find((l) => l.id === listingId);
    if (!listing || !listing.allowCombineAndSell || listing.combinedGroupId) {
      return;
    }
    const now = new Date().toISOString();
    const catName =
      listing.customResidueName ||
      WASTE_CATEGORIES.find((c) => c.id === listing.categoryId)?.name ||
      listing.categoryId;
    const groupId = `group-${Date.now()}`;

    const newGroup: CombinedWasteGroup = {
      id: groupId,
      title: `${listing.district} ${catName} Farmer Pool`,
      categoryId: listing.categoryId,
      customResidueName: listing.customResidueName,
      district: listing.district,
      collectionHub: listing.pickupLocation,
      transportArrangement: listing.transportArrangement,
      estimatedTransportCostNote: listing.estimatedTransportCostNote,
      members: [
        {
          listingId: listing.id,
          farmerName: listing.farmerName,
          farmerId: listing.farmerId,
          talukOrVillage: listing.talukOrVillage,
          quantityTons: listing.quantityTons,
          consentedAt: now,
        },
      ],
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    setCombinedGroups((prev) => [newGroup, ...prev]);
    setUserListings((prev) =>
      prev.map((item) =>
        item.id === listingId ? { ...item, combinedGroupId: groupId } : item
      )
    );
  };

  const handleJoinCombinedGroup = (listingId: string, groupId: string) => {
    const listing = userListings.find((l) => l.id === listingId);
    const group = combinedGroups.find((g) => g.id === groupId);
    if (!listing || !group) return;
    if (!canListingJoinGroup(listing, group).allowed) return;

    const now = new Date().toISOString();
    setCombinedGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              updatedAt: now,
              members: [
                ...g.members,
                {
                  listingId: listing.id,
                  farmerName: listing.farmerName,
                  farmerId: listing.farmerId,
                  talukOrVillage: listing.talukOrVillage,
                  quantityTons: listing.quantityTons,
                  consentedAt: now,
                },
              ],
            }
          : g
      )
    );
    setUserListings((prev) =>
      prev.map((item) =>
        item.id === listingId ? { ...item, combinedGroupId: groupId } : item
      )
    );
  };

  const handleLeaveCombinedGroup = (listingId: string, groupId: string) => {
    const now = new Date().toISOString();
    setCombinedGroups((prev) =>
      prev
        .map((g) =>
          g.id === groupId
            ? {
                ...g,
                updatedAt: now,
                members: g.members.filter((m) => m.listingId !== listingId),
              }
            : g
        )
        .filter((g) => g.members.length > 0)
    );
    setUserListings((prev) =>
      prev.map((item) =>
        item.id === listingId ? { ...item, combinedGroupId: undefined } : item
      )
    );
  };

  const handleCreateBuyerRequirement = (
    payload: Omit<BuyerRequirement, 'id' | 'createdAt'>
  ) => {
    const newReq: BuyerRequirement = {
      ...payload,
      id: `buyer-req-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setBuyerRequirements((prev) => [newReq, ...prev]);
  };

  const handleDeleteBuyerRequirement = (reqId: string) => {
    setBuyerRequirements((prev) => prev.filter((r) => r.id !== reqId));
  };

  const handleToggleSave = (listingId: string) => {
    setSavedIds((prev) =>
      prev.includes(listingId)
        ? prev.filter((id) => id !== listingId)
        : [listingId, ...prev]
    );
  };

  const handleCreateAlertRule = (
    rule: Omit<ListingAlertRule, 'id' | 'createdAt'>
  ) => {
    const newRule: ListingAlertRule = {
      ...rule,
      id: `alert-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAlertRules((prev) => [newRule, ...prev]);
  };

  const handleDeleteAlertRule = (ruleId: string) => {
    setAlertRules((prev) => prev.filter((r) => r.id !== ruleId));
  };

  const handleCreateQuoteThread = (
    listing: WasteListing,
    payload: {
      buyerName: string;
      organization: string;
      requestedQuantityTons: number;
      preferredInspectionDate: string;
      message: string;
      combinedGroupId?: string;
    }
  ): QuoteThread => {
    const now = new Date().toISOString();
    const newThread: QuoteThread = {
      id: `thread-${Date.now()}`,
      listingId: listing.id,
      combinedGroupId: payload.combinedGroupId,
      listingTitle: listing.title,
      categoryId: listing.categoryId,
      farmerId: listing.farmerId,
      farmerName: listing.farmerName,
      district: listing.district,
      buyerId: currentUser?.id,
      buyerName: payload.buyerName,
      organization: payload.organization,
      requestedQuantityTons: payload.requestedQuantityTons,
      preferredInspectionDate: payload.preferredInspectionDate,
      status: 'open',
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: payload.buyerName,
          senderRole: 'buyer',
          body: payload.message,
          createdAt: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setNotifications((prev) => [
      {
        id: `note-thread-${Date.now()}`,
        title: `Quote Request Sent: ${listing.title}`,
        detail: `${payload.buyerName} (${payload.organization}) requested ${payload.requestedQuantityTons} MT in ${listing.district}.`,
        threadId: newThread.id,
        read: false,
        createdAt: now,
      },
      ...prev,
    ]);

    return newThread;
  };

  const handleSendReply = (
    threadId: string,
    body: string,
    senderName: string,
    senderRole: UserRole
  ) => {
    const now = new Date().toISOString();
    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== threadId) return thread;
        return {
          ...thread,
          updatedAt: now,
          messages: [
            ...thread.messages,
            {
              id: `msg-${Date.now()}`,
              senderName,
              senderRole,
              body,
              createdAt: now,
            },
          ],
        };
      })
    );
  };

  const handleUpdateThreadStatus = (threadId: string, status: ThreadStatus) => {
    const now = new Date().toISOString();
    setThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== threadId) return thread;
        if (status === 'completed') {
          return {
            ...thread,
            status,
            verifiedTransaction: true,
            completedAt: thread.completedAt || now,
            updatedAt: now,
          };
        }
        if (status === 'cancelled') {
          return {
            ...thread,
            status,
            verifiedTransaction: false,
            deliveryConfirmed: false,
            updatedAt: now,
          };
        }
        return { ...thread, status, updatedAt: now };
      })
    );
  };

  const handleConfirmDelivery = (
    threadId: string,
    payload: {
      deliveredQuantityTons: number;
      reuseApplication: ReuseApplicationType;
    }
  ) => {
    const now = new Date().toISOString();
    const target = threads.find((t) => t.id === threadId);
    setThreads((prev) =>
      prev.map((thread) =>
        thread.id === threadId
          ? {
              ...thread,
              status: 'delivered_verified',
              verifiedTransaction: true,
              deliveryConfirmed: true,
              deliveredQuantityTons: payload.deliveredQuantityTons,
              reuseApplication: payload.reuseApplication,
              completedAt: thread.completedAt || now,
              deliveredAt: now,
              updatedAt: now,
            }
          : thread
      )
    );
    if (target) {
      setNotifications((prev) => [
        {
          id: `note-delivery-${Date.now()}`,
          title: `Delivery Verified: ${target.listingTitle}`,
          detail: `${payload.deliveredQuantityTons} MT confirmed delivered for ${payload.reuseApplication}.`,
          threadId,
          read: false,
          createdAt: now,
        },
        ...prev,
      ]);
    }
  };

  const handleOpenMessages = (threadId?: string) => {
    if (threadId) {
      setActiveThreadId(threadId);
    }
    handleNavigatePage('messages');
  };

  const handleMarkNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleSubmitContact = (
    submission: Omit<ContactSubmission, 'id' | 'createdAt'>
  ) => {
    const newRecord: ContactSubmission = {
      ...submission,
      id: `contact-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setContacts((prev) => [newRecord, ...prev]);
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-[#F8FAF6] text-[#202B24]"
    >
      <Navbar
        activePage={activePage}
        currentUser={currentUser}
        unreadNotifications={unreadNotifications}
        notifications={notifications}
        activeThreadsCount={threads.length}
        onNavigatePage={handleNavigatePage}
        onOpenAuth={(mode) => handleOpenAuth(mode)}
        onLogout={handleLogout}
        onMarkNotificationsRead={handleMarkNotificationsRead}
      />

      <main className="flex-1">
        {activePage === 'home' && (
          <HomepageSections
            environmentalImpact={environmentalImpact}
            onOpenImpactDashboard={() => handleNavigatePage('impact')}
            onStartSelling={() => handleNavigatePage('sell')}
            onExploreMarketplace={handleExploreMarketplace}
            onJoinAsRole={(role) => handleOpenAuth('register', role)}
            onSubmitContact={handleSubmitContact}
          />
        )}

        {activePage === 'impact' && (
          <ImpactDashboardView
            impact={environmentalImpact}
            combinedGroups={combinedGroups}
            onGoToMarketplace={() => handleNavigatePage('marketplace')}
            onGoToSell={() => handleNavigatePage('sell')}
            onGoToMessages={() => handleNavigatePage('messages')}
          />
        )}

        {activePage === 'marketplace' && (
          <MarketplaceView
            listings={allListings}
            combinedGroups={combinedGroups}
            buyerRequirements={buyerRequirements}
            filters={filters}
            savedIds={savedIds}
            alertRules={alertRules}
            currentUser={currentUser}
            onUpdateFilters={(next) =>
              setFilters((prev) => ({ ...prev, ...next }))
            }
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onToggleSave={handleToggleSave}
            onCreateAlertRule={handleCreateAlertRule}
            onDeleteAlertRule={handleDeleteAlertRule}
            onCreateBuyerRequirement={handleCreateBuyerRequirement}
            onDeleteBuyerRequirement={handleDeleteBuyerRequirement}
            onCreateQuoteThread={handleCreateQuoteThread}
            onOpenMessages={handleOpenMessages}
            onGoToSell={() => handleNavigatePage('sell')}
            onOpenBuyerDashboard={() => handleNavigatePage('buyer-dashboard')}
          />
        )}

        {activePage === 'buyer-dashboard' && (
          <BuyerDashboardView
            currentUser={currentUser}
            listings={allListings}
            savedIds={savedIds}
            threads={threads}
            buyerRequirements={buyerRequirements}
            onToggleSave={handleToggleSave}
            onDeleteBuyerRequirement={handleDeleteBuyerRequirement}
            onOpenMarketplace={handleExploreMarketplace}
            onOpenMessages={handleOpenMessages}
            onOpenAuth={(mode) => handleOpenAuth(mode, 'buyer')}
          />
        )}

        {activePage === 'sell' && (
          <SellWasteView
            currentUser={currentUser}
            userListings={userListings}
            combinedGroups={combinedGroups}
            buyerRequirements={buyerRequirements}
            threads={threads}
            environmentalImpact={environmentalImpact}
            onCreateListing={handleCreateListing}
            onUpdateListingStatus={handleUpdateListingStatus}
            onToggleListingConsent={handleToggleListingConsent}
            onDeleteListing={handleDeleteListing}
            onCreateCombinedGroup={handleCreateCombinedGroup}
            onJoinCombinedGroup={handleJoinCombinedGroup}
            onLeaveCombinedGroup={handleLeaveCombinedGroup}
            onUpdateThreadStatus={handleUpdateThreadStatus}
            onUpdateProfile={handleUpdateProfile}
            onOpenAuth={(mode) => handleOpenAuth(mode, 'farmer')}
            onOpenMessages={handleOpenMessages}
            onOpenImpactDashboard={() => handleNavigatePage('impact')}
            onGoToMarketplace={() => handleNavigatePage('marketplace')}
          />
        )}

        {activePage === 'messages' && (
          <MessagesView
            threads={threads}
            activeThreadId={activeThreadId}
            currentUser={currentUser}
            onSelectThread={(id) => setActiveThreadId(id)}
            onSendReply={handleSendReply}
            onUpdateThreadStatus={handleUpdateThreadStatus}
            onConfirmDelivery={handleConfirmDelivery}
            onGoToMarketplace={() => handleNavigatePage('marketplace')}
            onGoToSell={() => handleNavigatePage('sell')}
          />
        )}

        {activePage === 'admin-revenue' && (
          <AdminRevenueView
            currentUser={currentUser}
            threads={threads}
            onGoHome={() => handleNavigatePage('home', 'top')}
          />
        )}
      </main>

      <Footer
        onNavigatePage={handleNavigatePage}
        onJoinAsRole={(role) => handleOpenAuth('register', role)}
        onOpenLegal={(doc) => setLegalDoc(doc)}
      />

      <AuthModal
        isOpen={authModal.isOpen}
        initialMode={authModal.mode}
        initialRole={authModal.role}
        existingUsers={users}
        onClose={() => setAuthModal((prev) => ({ ...prev, isOpen: false }))}
        onAuthSuccess={handleAuthSuccess}
      />

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
