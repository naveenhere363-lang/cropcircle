import React, { useEffect, useState } from 'react';
import { Bell, LayoutDashboard, Menu, MessageSquare, X } from 'lucide-react';
import { CropCircleLogo } from './BrandVisuals';
import { PlatformNotification, UserAccount } from '../types/marketplace';
import { isAdminUser } from '../utils/marketplaceLogic';

export type ActivePage =
  | 'home'
  | 'marketplace'
  | 'sell'
  | 'buyer-dashboard'
  | 'messages'
  | 'impact'
  | 'admin-revenue';

interface NavbarProps {
  activePage: ActivePage;
  currentUser: UserAccount | null;
  unreadNotifications: number;
  notifications: PlatformNotification[];
  activeThreadsCount: number;
  onNavigatePage: (page: ActivePage, sectionId?: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  onMarkNotificationsRead: () => void;
}

export function Navbar({
  activePage,
  currentUser,
  unreadNotifications,
  notifications,
  activeThreadsCount,
  onNavigatePage,
  onOpenAuth,
  onLogout,
  onMarkNotificationsRead,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isTransparentHero = activePage === 'home' && !scrolled && !mobileOpen;

  const handleLinkClick = (page: ActivePage, sectionId?: string) => {
    setMobileOpen(false);
    setAlertsOpen(false);
    onNavigatePage(page, sectionId);
  };

  const toggleAlerts = () => {
    const next = !alertsOpen;
    setAlertsOpen(next);
    if (next && unreadNotifications > 0) {
      onMarkNotificationsRead();
    }
  };

  const navLinkClass = (isActive: boolean) => {
    if (isTransparentHero) {
      return `whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors ${
        isActive
          ? 'text-[#FFFFFF] underline underline-offset-8 decoration-2 decoration-[#D9A441]'
          : 'text-[#E9F3E9]/90 hover:text-[#FFFFFF]'
      }`;
    }
    return `whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'text-[#174D35] font-semibold underline underline-offset-8 decoration-2 decoration-[#D9A441]'
        : 'text-[#202B24] hover:text-[#174D35]'
    }`;
  };

  const iconBtnClass = isTransparentHero
    ? 'border-[#FFFFFF]/25 bg-[#FFFFFF]/10 text-[#FFFFFF] hover:bg-[#FFFFFF]/20'
    : 'border-[#E2E9E2] bg-[#FFFFFF] text-[#174D35] hover:border-[#174D35] hover:bg-[#E9F3E9]/60';

  const isAdmin = isAdminUser(currentUser);
  const dashboardTarget: ActivePage = isAdmin
    ? 'admin-revenue'
    : currentUser?.role === 'buyer'
      ? 'buyer-dashboard'
      : 'sell';

  return (
    <header
      className={`${
        activePage === 'home' ? 'fixed inset-x-0 top-0' : 'sticky top-0'
      } z-40 transition-all duration-300 ${
        isTransparentHero
          ? 'bg-gradient-to-b from-[#103B29]/75 via-[#103B29]/40 to-transparent border-b border-transparent'
          : 'bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E2E9E2] cc-nav-scrolled'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home', 'top');
          }}
          className="rounded-[10px] py-1"
          aria-label="CropCircle Home"
        >
          <CropCircleLogo inverted={isTransparentHero} />
        </a>

        {/* Primary Desktop Navigation */}
        <nav aria-label="Primary" className="hidden xl:flex items-center gap-6">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home', 'top');
            }}
            className={navLinkClass(activePage === 'home')}
          >
            Home
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home', 'about');
            }}
            className={navLinkClass(false)}
          >
            About
          </a>
          <a
            href="#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home', 'how-it-works');
            }}
            className={navLinkClass(false)}
          >
            How It Works
          </a>
          <a
            href="#marketplace"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('marketplace');
            }}
            className={navLinkClass(activePage === 'marketplace')}
          >
            Marketplace
          </a>
          <a
            href="#our-impact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('impact');
            }}
            className={navLinkClass(activePage === 'impact')}
          >
            Our Impact
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home', 'contact');
            }}
            className={navLinkClass(false)}
          >
            Contact
          </a>
        </nav>

        {/* Right Controls: Messages + Alerts + Auth + Primary CTA */}
        <div className="hidden xl:flex items-center gap-2.5 shrink-0">
          {/* Messages Quick Access */}
          <button
            type="button"
            onClick={() => handleLinkClick('messages')}
            aria-label={`Messages${activeThreadsCount > 0 ? ` (${activeThreadsCount} active)` : ''}`}
            title="Messages"
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${
              activePage === 'messages'
                ? 'border-[#174D35] bg-[#E9F3E9] text-[#174D35]'
                : iconBtnClass
            }`}
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            {activeThreadsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-md bg-[#36865A] px-1 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#FFFFFF] tabular-nums">
                {activeThreadsCount}
              </span>
            )}
          </button>

          {/* Listing & Message Alerts Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={toggleAlerts}
              aria-expanded={alertsOpen}
              aria-label={`Listing notifications (${unreadNotifications} unread)`}
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${iconBtnClass}`}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-md bg-[#D9A441] px-1 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#103B29] tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </button>

            {alertsOpen && (
              <div
                role="region"
                aria-label="Recent listing notifications"
                className="cc-modal-enter absolute right-0 mt-2.5 w-80 rounded-[16px] border border-[#E2E9E2] bg-[#FFFFFF] p-4 shadow-xl z-50"
              >
                <div className="flex items-center justify-between border-b border-[#E2E9E2] pb-2.5">
                  <span className="text-xs font-semibold text-[#174D35]">
                    Matching Listing &amp; Message Alerts
                  </span>
                  <button
                    type="button"
                    onClick={() => setAlertsOpen(false)}
                    aria-label="Close notifications"
                    className="rounded-md p-1 text-[#68766D] hover:bg-[#E9F3E9] hover:text-[#174D35] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="py-5 text-xs text-[#68766D] leading-relaxed">
                    No alerts yet. Set a residue alert in Marketplace or message a farmer to track
                    updates here.
                  </p>
                ) : (
                  <ul className="mt-2 divide-y divide-[#E2E9E2] max-h-64 overflow-y-auto">
                    {notifications.slice(0, 6).map((note) => (
                      <li key={note.id} className="py-2.5 text-xs">
                        <p className="font-semibold text-[#174D35]">{note.title}</p>
                        <p className="mt-0.5 text-[#68766D]">{note.detail}</p>
                        {note.threadId && (
                          <button
                            type="button"
                            onClick={() => handleLinkClick('messages')}
                            className="mt-1 font-semibold text-[#36865A] underline underline-offset-2 cursor-pointer"
                          >
                            Open Messages
                          </button>
                        )}
                        {note.listingId && !note.threadId && (
                          <button
                            type="button"
                            onClick={() => handleLinkClick('marketplace')}
                            className="mt-1 font-semibold text-[#36865A] underline underline-offset-2 cursor-pointer"
                          >
                            View in Marketplace
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {currentUser ? (
            <div className="flex items-center gap-2 text-sm">
              <button
                type="button"
                onClick={() => handleLinkClick(dashboardTarget)}
                className={`inline-flex items-center gap-1.5 rounded-[10px] border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === dashboardTarget
                    ? 'border-[#174D35] bg-[#E9F3E9] text-[#174D35]'
                    : iconBtnClass
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="max-w-[110px] truncate">{currentUser.fullName}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className={`px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isTransparentHero
                    ? 'text-[#E9F3E9] hover:text-[#FFFFFF]'
                    : 'text-[#68766D] hover:text-[#174D35]'
                }`}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className={`px-3 py-2 text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isTransparentHero
                    ? 'text-[#FFFFFF] hover:bg-[#FFFFFF]/12'
                    : 'text-[#202B24] hover:bg-[#E9F3E9] hover:text-[#174D35]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className={`px-3.5 py-2 text-sm font-semibold rounded-[10px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isTransparentHero
                    ? 'border-[#FFFFFF]/40 text-[#FFFFFF] hover:bg-[#FFFFFF]/15'
                    : 'border-[#174D35]/30 text-[#174D35] hover:border-[#174D35] hover:bg-[#E9F3E9]/60'
                }`}
              >
                Register
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => handleLinkClick('sell')}
            className={`cc-btn min-h-[42px] px-4 py-2 text-sm whitespace-nowrap shrink-0 ${
              isTransparentHero
                ? 'bg-[#D9A441] text-[#103B29] hover:bg-[#C69231]'
                : 'bg-[#174D35] text-[#FFFFFF] hover:bg-[#103B29]'
            }`}
          >
            List Agricultural Waste
          </button>
        </div>

        {/* Tablet/Mobile Right Controls */}
        <div className="flex xl:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => handleLinkClick('messages')}
            aria-label={`Open messages (${activeThreadsCount} threads)`}
            className={`relative inline-flex h-11 w-11 items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${iconBtnClass}`}
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            {activeThreadsCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-md bg-[#36865A] px-1 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#FFFFFF] tabular-nums">
                {activeThreadsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('sell')}
            className={`hidden sm:inline-flex cc-btn min-h-[40px] px-3.5 py-2 text-xs whitespace-nowrap shrink-0 ${
              isTransparentHero
                ? 'bg-[#D9A441] text-[#103B29] hover:bg-[#C69231]'
                : 'bg-[#174D35] text-[#FFFFFF] hover:bg-[#103B29]'
            }`}
          >
            List Agricultural Waste
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-[10px] border transition-colors cursor-pointer ${iconBtnClass}`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="xl:hidden border-t border-[#E2E9E2] bg-[#FFFFFF] px-4 py-5 sm:px-6 shadow-xl"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {[
              { label: 'Home', page: 'home' as ActivePage, section: 'top' },
              { label: 'About', page: 'home' as ActivePage, section: 'about' },
              { label: 'How It Works', page: 'home' as ActivePage, section: 'how-it-works' },
              { label: 'Marketplace', page: 'marketplace' as ActivePage },
              { label: 'Our Impact', page: 'impact' as ActivePage },
              { label: 'Farmer Dashboard', page: 'sell' as ActivePage },
              { label: 'Buyer Dashboard', page: 'buyer-dashboard' as ActivePage },
              {
                label: `Messages${activeThreadsCount > 0 ? ` (${activeThreadsCount})` : ''}`,
                page: 'messages' as ActivePage,
              },
              { label: 'Contact', page: 'home' as ActivePage, section: 'contact' },
            ].map((item) => (
              <a
                key={item.label}
                href={`#${item.section || item.page}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.page, item.section);
                }}
                className="flex min-h-[46px] items-center justify-between border-b border-[#E2E9E2]/70 px-1 text-base font-medium text-[#202B24] hover:text-[#174D35]"
              >
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleLinkClick('sell')}
              className="cc-btn w-full min-h-[46px] bg-[#174D35] text-[#FFFFFF] hover:bg-[#103B29] px-4 py-2.5 text-sm"
            >
              List Agricultural Waste
            </button>

            {currentUser ? (
              <div className="flex items-center justify-between rounded-[12px] bg-[#F8FAF6] border border-[#E2E9E2] px-4 py-3 text-sm text-[#68766D]">
                <button
                  type="button"
                  onClick={() => handleLinkClick(dashboardTarget)}
                  className="text-left font-medium text-[#68766D] hover:text-[#174D35] cursor-pointer"
                >
                  Signed in as <strong className="text-[#202B24]">{currentUser.fullName}</strong>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className="font-semibold text-[#174D35] underline underline-offset-4 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('login');
                  }}
                  className="cc-btn min-h-[44px] border border-[#E2E9E2] bg-[#F8FAF6] text-[#202B24] text-sm hover:border-[#174D35]"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth('register');
                  }}
                  className="cc-btn min-h-[44px] border border-[#174D35] bg-[#FFFFFF] text-[#174D35] text-sm hover:bg-[#E9F3E9]"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
