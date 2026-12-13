import React from 'react';
import { AlertCircle, Search, X } from 'lucide-react';

/* ==========================================================================
   CropCircle Reusable UI Component Library
   Built on the CropCircle CSS Design Tokens (--primary, --radius-card, etc.)
   ========================================================================== */

export type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-[#174D35] text-[#FFFFFF] hover:bg-[#103B29] border border-transparent shadow-sm',
  secondary:
    'bg-[#36865A] text-[#FFFFFF] hover:bg-[#174D35] border border-transparent shadow-sm',
  accent:
    'bg-[#D9A441] text-[#103B29] hover:bg-[#C69231] border border-transparent shadow-sm',
  outline:
    'bg-[#FFFFFF] text-[#174D35] border border-[#E2E9E2] hover:border-[#174D35] hover:bg-[#E9F3E9]/50',
  ghost:
    'bg-transparent text-[#202B24] border border-transparent hover:bg-[#E9F3E9]/70 hover:text-[#174D35]',
  danger:
    'bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEE2E2]',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 py-2 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[50px] px-6 py-3 text-sm sm:text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`cc-btn whitespace-nowrap ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${
        fullWidth ? 'w-full' : ''
      } disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const CARD_PADDING = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  interactive = false,
  padding = 'md',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`${interactive ? 'cc-card-interactive' : 'cc-card'} ${CARD_PADDING[padding]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: React.ReactNode;
  accent?: 'forest' | 'secondary' | 'gold';
}

export function StatCard({
  label,
  value,
  helper,
  icon,
  accent = 'forest',
}: StatCardProps) {
  const iconBg =
    accent === 'gold'
      ? 'bg-[#D9A441]/15 text-[#174D35]'
      : accent === 'secondary'
        ? 'bg-[#E9F3E9] text-[#36865A]'
        : 'bg-[#E9F3E9] text-[#174D35]';

  return (
    <div className="cc-card p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#68766D] leading-snug">
          {label}
        </p>
        {icon && (
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${iconBg}`}
          >
            {icon}
          </div>
        )}
      </div>
      <p className="mt-3 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[#174D35] tabular-nums tracking-tight">
        {value}
      </p>
      {helper && (
        <p className="mt-1.5 text-xs text-[#68766D] leading-relaxed">{helper}</p>
      )}
    </div>
  );
}

interface SearchBarProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function SearchBar({
  id,
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className = '',
}: SearchBarProps) {
  return (
    <div className={`relative ${className}`}>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#68766D]"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="cc-input pl-10 pr-4 py-2.5"
      />
    </div>
  );
}

export interface SidebarNavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

interface DashboardSidebarProps {
  title: string;
  subtitle?: string;
  items: SidebarNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  footer?: React.ReactNode;
}

export function DashboardSidebar({
  title,
  subtitle,
  items,
  activeId,
  onSelect,
  footer,
}: DashboardSidebarProps) {
  return (
    <aside className="lg:w-64 shrink-0">
      <div className="cc-card p-3 sm:p-4 lg:sticky lg:top-24">
        <div className="hidden lg:block px-3 pb-3 mb-2 border-b border-[#E2E9E2]">
          <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[#174D35]">
            {title}
          </p>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[#68766D] truncate">{subtitle}</p>
          )}
        </div>

        <nav
          aria-label={title}
          className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0"
        >
          {items.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between gap-2.5 rounded-[10px] px-3.5 py-2.5 text-left text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] ${
                  active
                    ? 'bg-[#174D35] text-[#FFFFFF]'
                    : 'text-[#202B24] hover:bg-[#E9F3E9] hover:text-[#174D35]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {item.icon && (
                    <span
                      className={active ? 'text-[#D9A441]' : 'text-[#36865A]'}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                  )}
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-[family-name:var(--font-mono)] text-xs tabular-nums px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-[#FFFFFF]/15 text-[#FFFFFF]'
                        : 'bg-[#F8FAF6] text-[#68766D]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {footer && (
          <div className="hidden lg:block mt-4 pt-4 border-t border-[#E2E9E2] px-1">
            {footer}
          </div>
        )}
      </div>
    </aside>
  );
}

interface ModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  maxWidthClass?: string;
  closeLabel?: string;
  children: React.ReactNode;
}

export function ModalDialog({
  isOpen,
  onClose,
  title,
  eyebrow,
  maxWidthClass = 'max-w-lg',
  closeLabel = 'Close modal',
  children,
}: ModalDialogProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#103B29]/60 backdrop-blur-[2px] p-4"
    >
      <div
        className={`cc-modal-enter w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-[16px] border border-[#E2E9E2] bg-[#FFFFFF] p-6 sm:p-8 shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2E9E2] pb-4">
          <div>
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                {eyebrow}
              </p>
            )}
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl font-bold text-[#174D35]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="rounded-[10px] p-2 text-[#68766D] hover:bg-[#E9F3E9] hover:text-[#174D35] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`cc-card p-8 sm:p-10 text-center flex flex-col items-center justify-center ${className}`}
    >
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#E9F3E9] text-[#174D35]">
          {icon}
        </div>
      )}
      <h3 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold text-[#174D35]">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[#68766D]">
        {description}
      </p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="cc-skeleton h-16 w-full" />
      ))}
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  inverted?: boolean;
  action?: React.ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  inverted = false,
  action,
}: SectionHeaderProps) {
  if (align === 'center') {
    return (
      <div className="mx-auto max-w-3xl text-center">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.14em] ${
            inverted ? 'text-[#D9A441]' : 'text-[#36865A]'
          }`}
        >
          {eyebrow}
        </p>
        <h2
          className={`mt-3 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-balance ${
            inverted ? 'text-[#FFFFFF]' : 'text-[#174D35]'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-4 text-base leading-relaxed ${
              inverted ? 'text-[#DCEADF]' : 'text-[#68766D]'
            }`}
          >
            {description}
          </p>
        )}
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
      <div className="max-w-2xl">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.14em] ${
            inverted ? 'text-[#D9A441]' : 'text-[#36865A]'
          }`}
        >
          {eyebrow}
        </p>
        <h2
          className={`mt-3 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight text-balance ${
            inverted ? 'text-[#FFFFFF]' : 'text-[#174D35]'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p
            className={`mt-3.5 text-base leading-relaxed ${
              inverted ? 'text-[#DCEADF]' : 'text-[#68766D]'
            }`}
          >
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
