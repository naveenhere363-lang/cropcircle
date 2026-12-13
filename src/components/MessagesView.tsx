import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Lock,
  MapPin,
  MessageSquare,
  PackageCheck,
  Send,
  XCircle,
} from 'lucide-react';
import { WASTE_CATEGORIES } from '../data/categories';
import {
  QuoteThread,
  ReuseApplicationType,
  ThreadStatus,
  UserAccount,
  UserRole,
} from '../types/marketplace';
import { RESIDUE_REUSE_APPLICATIONS } from '../utils/impactAnalytics';
import { Button, EmptyState } from './ui/DesignSystem';

interface MessagesViewProps {
  threads: QuoteThread[];
  activeThreadId: string | null;
  currentUser: UserAccount | null;
  onSelectThread: (threadId: string) => void;
  onSendReply: (
    threadId: string,
    body: string,
    senderName: string,
    senderRole: UserRole
  ) => void;
  onUpdateThreadStatus: (threadId: string, status: ThreadStatus) => void;
  onConfirmDelivery: (
    threadId: string,
    payload: {
      deliveredQuantityTons: number;
      reuseApplication: ReuseApplicationType;
    }
  ) => void;
  onGoToMarketplace: () => void;
  onGoToSell: () => void;
}

const STATUS_LABELS: Record<ThreadStatus, string> = {
  open: 'Quote Requested',
  inspection_scheduled: 'Inspection Scheduled',
  completed: 'Sale Confirmed',
  delivered_verified: 'Delivery Verified',
  cancelled: 'Cancelled',
};

export function MessagesView({
  threads,
  activeThreadId,
  currentUser,
  onSelectThread,
  onSendReply,
  onUpdateThreadStatus,
  onConfirmDelivery,
  onGoToMarketplace,
  onGoToSell,
}: MessagesViewProps) {
  const [statusFilter, setStatusFilter] = useState<ThreadStatus | 'all'>('all');
  const [replyText, setReplyText] = useState('');
  const [replyAsRole, setReplyAsRole] = useState<UserRole>(
    currentUser?.role ?? 'farmer'
  );
  const [replyError, setReplyError] = useState('');
  const [deliveryFormOpen, setDeliveryFormOpen] = useState(false);
  const [deliveredTonsInput, setDeliveredTonsInput] = useState('');
  const [reuseApplicationInput, setReuseApplicationInput] =
    useState<ReuseApplicationType>('Biomass energy');
  const [deliveryError, setDeliveryError] = useState('');

  useEffect(() => {
    if (currentUser?.role) {
      setReplyAsRole(currentUser.role);
    }
  }, [currentUser]);

  const filteredThreads =
    statusFilter === 'all'
      ? threads
      : threads.filter((t) => t.status === statusFilter);

  const selectedThread =
    filteredThreads.find((t) => t.id === activeThreadId) ??
    filteredThreads[0] ??
    null;

  useEffect(() => {
    setDeliveryFormOpen(false);
    setDeliveryError('');
    if (selectedThread) {
      setDeliveredTonsInput(String(selectedThread.requestedQuantityTons));
      const allowed = RESIDUE_REUSE_APPLICATIONS[selectedThread.categoryId];
      if (allowed && allowed.length > 0) {
        setReuseApplicationInput(allowed[0]);
      }
    }
  }, [selectedThread?.id]);

  const handleConfirmDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread) return;
    const qty = Number(deliveredTonsInput);
    if (!Number.isFinite(qty) || qty <= 0) {
      setDeliveryError('Enter a valid delivered quantity greater than 0 MT.');
      return;
    }
    setDeliveryError('');
    onConfirmDelivery(selectedThread.id, {
      deliveredQuantityTons: Math.round(qty * 100) / 100,
      reuseApplication: reuseApplicationInput,
    });
    setDeliveryFormOpen(false);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread) return;
    const trimmed = replyText.trim();
    if (trimmed.length < 2) {
      setReplyError('Enter a message before sending.');
      return;
    }
    setReplyError('');
    const senderName =
      currentUser?.fullName ||
      (replyAsRole === 'farmer'
        ? selectedThread.farmerName
        : selectedThread.buyerName);

    onSendReply(selectedThread.id, trimmed, senderName, replyAsRole);
    setReplyText('');
  };

  return (
    <section className="py-10 sm:py-14 bg-[#F8FAF6] min-h-[75vh]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#E2E9E2] pb-7">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#36865A]">
              Private Direct Messaging
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-extrabold text-[#174D35] tracking-tight">
              Quote Inquiries &amp; Conversations
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#68766D] leading-relaxed">
              Discuss live market pricing, moisture samples, and pickup schedules
              directly between farmers and buyers. Phone numbers stay private.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="outline" size="sm" onClick={onGoToMarketplace}>
              Browse Marketplace
            </Button>
            <Button variant="primary" size="sm" onClick={onGoToSell}>
              List Agricultural Waste
            </Button>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="mt-6 cc-card px-4 py-3.5 flex items-start sm:items-center gap-3 text-xs sm:text-sm text-[#68766D]">
          <Lock className="h-4 w-4 text-[#36865A] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p>
            CropCircle never exposes public phone numbers on listings. Use this messaging
            workspace to negotiate current market rates and arrange farm inspections before
            concluding transactions offline.
          </p>
        </div>

        {threads.length === 0 ? (
          <div className="mt-8 max-w-2xl mx-auto">
            <EmptyState
              icon={<MessageSquare className="h-6 w-6" />}
              title="No quote conversations yet"
              description='Buyers can open any residue listing in the marketplace and click "Contact Seller" to start a private pricing discussion with the farmer.'
              action={
                <>
                  <Button variant="primary" size="md" onClick={onGoToMarketplace}>
                    Explore Residue Marketplace
                  </Button>
                  <Button variant="outline" size="md" onClick={onGoToSell}>
                    Post a Farmer Listing
                  </Button>
                </>
              }
            />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Conversation List */}
            <div className="lg:col-span-4 cc-card overflow-hidden">
              <div className="p-3 border-b border-[#E2E9E2] flex flex-wrap gap-1.5 bg-[#F8FAF6]">
                {(
                  [
                    { id: 'all', label: `All (${threads.length})` },
                    { id: 'open', label: 'Open' },
                    { id: 'inspection_scheduled', label: 'Inspection' },
                    { id: 'completed', label: 'Sold' },
                    { id: 'delivered_verified', label: 'Delivered' },
                    { id: 'cancelled', label: 'Cancelled' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-2.5 py-1.5 text-xs font-semibold rounded-[8px] transition-colors cursor-pointer ${
                      statusFilter === tab.id
                        ? 'bg-[#174D35] text-[#FFFFFF]'
                        : 'text-[#68766D] hover:bg-[#E9F3E9] hover:text-[#174D35]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {filteredThreads.length === 0 ? (
                <p className="p-5 text-sm text-[#68766D]">
                  No conversations match this status filter.
                </p>
              ) : (
                <div className="divide-y divide-[#E2E9E2] max-h-[540px] overflow-y-auto">
                  {filteredThreads.map((thread) => {
                    const isSelected = selectedThread?.id === thread.id;
                    const lastMsg = thread.messages[thread.messages.length - 1];
                    return (
                      <button
                        key={thread.id}
                        type="button"
                        onClick={() => onSelectThread(thread.id)}
                        className={`w-full text-left p-4 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#E9F3E9]'
                            : 'bg-[#FFFFFF] hover:bg-[#F8FAF6]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#36865A]">
                            {STATUS_LABELS[thread.status]}
                          </span>
                          <span className="font-[family-name:var(--font-mono)] text-[#68766D] tabular-nums">
                            {thread.requestedQuantityTons} MT
                          </span>
                        </div>
                        <p className="mt-1 text-sm font-bold text-[#174D35] line-clamp-1">
                          {thread.listingTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-[#68766D]">
                          Buyer: {thread.buyerName} ({thread.organization}) · Farmer:{' '}
                          {thread.farmerName}
                        </p>
                        {lastMsg && (
                          <p className="mt-2 text-xs text-[#68766D] line-clamp-1">
                            <span className="font-semibold text-[#202B24]">
                              {lastMsg.senderName}:
                            </span>{' '}
                            {lastMsg.body}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Active Thread Detail & Reply Box */}
            <div className="lg:col-span-8 cc-card overflow-hidden flex flex-col min-h-[520px]">
              {selectedThread ? (
                <>
                  {/* Thread Header */}
                  <div className="p-5 border-b border-[#E2E9E2] bg-[#F8FAF6]">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#36865A]">
                          {WASTE_CATEGORIES.find(
                            (c) => c.id === selectedThread.categoryId
                          )?.name ?? selectedThread.categoryId}{' '}
                          · {STATUS_LABELS[selectedThread.status]}
                        </p>
                        <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
                          {selectedThread.listingTitle}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#68766D]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#36865A]" aria-hidden="true" />
                            {selectedThread.district}, Karnataka
                          </span>
                          <span className="font-[family-name:var(--font-mono)] font-semibold text-[#174D35] tabular-nums">
                            Requested: {selectedThread.requestedQuantityTons} MT
                          </span>
                          <span>
                            Inspection target: {selectedThread.preferredInspectionDate}
                          </span>
                          <span className="font-semibold text-[#36865A]">
                            Pricing: Negotiated directly
                          </span>
                        </div>
                      </div>

                      {/* Status Controls */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {selectedThread.status === 'open' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              onUpdateThreadStatus(
                                selectedThread.id,
                                'inspection_scheduled'
                              )
                            }
                          >
                            Schedule Inspection
                          </Button>
                        )}

                        {(selectedThread.status === 'open' ||
                          selectedThread.status === 'inspection_scheduled') && (
                          <>
                            <Button
                              variant="secondary"
                              size="sm"
                              data-testid="confirm-completed-sale-btn"
                              onClick={() =>
                                onUpdateThreadStatus(selectedThread.id, 'completed')
                              }
                            >
                              Confirm Completed Sale
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              data-testid="cancel-enquiry-btn"
                              onClick={() =>
                                onUpdateThreadStatus(selectedThread.id, 'cancelled')
                              }
                            >
                              Cancel Enquiry
                            </Button>
                          </>
                        )}

                        {selectedThread.status === 'completed' && (
                          <Button
                            variant="primary"
                            size="sm"
                            data-testid="open-confirm-delivery-btn"
                            onClick={() => setDeliveryFormOpen((v) => !v)}
                          >
                            <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Confirm Verified Delivery &amp; Reuse</span>
                          </Button>
                        )}

                        {selectedThread.status === 'delivered_verified' && (
                          <span
                            data-testid="delivery-verified-badge"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174D35] bg-[#E9F3E9] border border-[#36865A]/30 px-3 py-1.5 rounded-[10px]"
                          >
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#36865A]" aria-hidden="true" />
                            Delivery Verified:{' '}
                            {selectedThread.deliveredQuantityTons ??
                              selectedThread.requestedQuantityTons}{' '}
                            MT · {selectedThread.reuseApplication}
                          </span>
                        )}

                        {selectedThread.status === 'cancelled' && (
                          <span
                            data-testid="cancelled-enquiry-badge"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-1.5 rounded-[10px]"
                          >
                            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            Cancelled · Excluded from Impact Metrics
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Inline Verified Delivery & Reuse Confirmation Form */}
                    {deliveryFormOpen && selectedThread.status === 'completed' && (
                      <form
                        onSubmit={handleConfirmDeliverySubmit}
                        data-testid="confirm-delivery-form"
                        className="mt-4 rounded-[12px] bg-[#FFFFFF] border border-[#36865A]/40 p-4 space-y-3"
                      >
                        <p className="text-xs font-semibold text-[#174D35]">
                          Confirm Physical Delivery for Productive Reuse (Updates
                          &ldquo;Waste Reused&rdquo; in Impact Dashboard)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="delivered-qty-input"
                              className="block text-[11px] font-semibold text-[#68766D]"
                            >
                              Confirmed Delivered Quantity (MT)
                            </label>
                            <input
                              id="delivered-qty-input"
                              type="number"
                              min="0.1"
                              step="0.1"
                              value={deliveredTonsInput}
                              onChange={(e) => setDeliveredTonsInput(e.target.value)}
                              className="mt-1 cc-input !min-h-[38px] px-3 py-1.5 text-xs font-[family-name:var(--font-mono)]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="reuse-application-select"
                              className="block text-[11px] font-semibold text-[#68766D]"
                            >
                              Appropriate Reuse Application
                            </label>
                            <select
                              id="reuse-application-select"
                              value={reuseApplicationInput}
                              onChange={(e) =>
                                setReuseApplicationInput(
                                  e.target.value as ReuseApplicationType
                                )
                              }
                              className="mt-1 cc-input !min-h-[38px] px-3 py-1.5 text-xs"
                            >
                              {RESIDUE_REUSE_APPLICATIONS[selectedThread.categoryId].map(
                                (app) => (
                                  <option key={app} value={app}>
                                    {app}
                                  </option>
                                )
                              )}
                            </select>
                          </div>
                        </div>
                        {deliveryError && (
                          <p className="text-xs text-red-700">{deliveryError}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="submit"
                            variant="primary"
                            size="sm"
                            data-testid="submit-confirm-delivery-btn"
                          >
                            Save Confirmed Delivery
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDeliveryFormOpen(false)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Messages Feed */}
                  <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[360px] bg-[#FFFFFF]">
                    {selectedThread.messages.map((msg) => {
                      const isFarmer = msg.senderRole === 'farmer';
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isFarmer ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-[14px] border px-4 py-3 text-sm ${
                              isFarmer
                                ? 'bg-[#E9F3E9] border-[#36865A]/30 text-[#174D35]'
                                : 'bg-[#F8FAF6] border-[#E2E9E2] text-[#202B24]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4 text-[11px] font-semibold mb-1">
                              <span>
                                {msg.senderName} · {isFarmer ? 'Farmer' : 'Buyer'}
                              </span>
                              <span className="font-normal text-[#68766D]">
                                {new Date(msg.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="leading-relaxed whitespace-pre-wrap">{msg.body}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Form */}
                  <form
                    onSubmit={handleReplySubmit}
                    className="p-4 border-t border-[#E2E9E2] bg-[#F8FAF6] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#68766D]">
                      <span>
                        Replying as:{' '}
                        <strong className="text-[#174D35]">
                          {currentUser
                            ? `${currentUser.fullName} (${currentUser.role})`
                            : replyAsRole === 'farmer'
                              ? `${selectedThread.farmerName} (Farmer)`
                              : `${selectedThread.buyerName} (Buyer)`}
                        </strong>
                      </span>
                      {!currentUser && (
                        <div className="inline-flex items-center gap-1.5">
                          <span>Switch side:</span>
                          <button
                            type="button"
                            onClick={() => setReplyAsRole('farmer')}
                            className={`px-2.5 py-1 rounded-[8px] font-semibold cursor-pointer ${
                              replyAsRole === 'farmer'
                                ? 'bg-[#174D35] text-[#FFFFFF]'
                                : 'border border-[#E2E9E2] bg-[#FFFFFF] text-[#68766D]'
                            }`}
                          >
                            Farmer
                          </button>
                          <button
                            type="button"
                            onClick={() => setReplyAsRole('buyer')}
                            className={`px-2.5 py-1 rounded-[8px] font-semibold cursor-pointer ${
                              replyAsRole === 'buyer'
                                ? 'bg-[#174D35] text-[#FFFFFF]'
                                : 'border border-[#E2E9E2] bg-[#FFFFFF] text-[#68766D]'
                            }`}
                          >
                            Buyer
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <label htmlFor="thread-reply-input" className="sr-only">
                        Write a reply message
                      </label>
                      <input
                        id="thread-reply-input"
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Share current market quote, loading access, or inspection time..."
                        className="cc-input flex-1 px-3.5 py-2.5"
                      />
                      <Button type="submit" variant="primary" size="md">
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>Send Reply</span>
                      </Button>
                    </div>
                    {replyError && <p className="text-xs text-red-700">{replyError}</p>}
                  </form>
                </>
              ) : (
                <div className="p-8 text-sm text-[#68766D]">
                  Select a conversation on the left to view messages.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
