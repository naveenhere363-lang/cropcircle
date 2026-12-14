import React, { useEffect, useState } from 'react';
import {
  INDIA_STATES,
  getDistrictsForState,
} from '../data/indiaStates';
import { UserAccount, UserRole } from '../types/marketplace';
import { validateAuthInput } from '../utils/marketplaceLogic';
import { Button, ModalDialog } from './ui/DesignSystem';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register';
  initialRole: UserRole;
  existingUsers: UserAccount[];
  onClose: () => void;
  onAuthSuccess: (user: UserAccount, isNewRegistration: boolean) => void;
}

export function AuthModal({
  isOpen,
  initialMode,
  initialRole,
  existingUsers,
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [district, setDistrict] = useState('');
  const [organization, setOrganization] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setRole(initialRole);
      setErrors({});
    }
  }, [isOpen, initialMode, initialRole]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateAuthInput({
      mode,
      fullName,
      email,
      password,
      district,
      organization,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (mode === 'login') {
      const matched = existingUsers.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (!matched) {
        setErrors({
          email:
            'No account found with this email on this device. Switch to Register to create one.',
        });
        return;
      }
      onAuthSuccess(matched, false);
      onClose();
      return;
    }

    const alreadyExists = existingUsers.some(
      (u) => u.email.toLowerCase() === normalizedEmail
    );
    if (alreadyExists) {
      setErrors({
        email: 'An account with this email already exists. Switch to Login to continue.',
      });
      return;
    }

    const newUser: UserAccount = {
      id: `user-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      role,
      district,
      organization: role === 'buyer' ? organization.trim() : undefined,
      createdAt: new Date().toISOString(),
    };
    onAuthSuccess(newUser, true);
    onClose();
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onClose}
      eyebrow="CropCircle Account"
      title={mode === 'login' ? 'Sign In to CropCircle' : 'Create Your Account'}
      maxWidthClass="max-w-md"
      closeLabel="Close account modal"
    >
      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-[12px] bg-[#F8FAF6] p-1 border border-[#E2E9E2]">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setErrors({});
          }}
          className={`min-h-[40px] text-sm font-semibold rounded-[10px] transition-colors cursor-pointer ${
            mode === 'login'
              ? 'bg-[#174D35] text-[#FFFFFF] shadow-sm'
              : 'text-[#68766D] hover:text-[#174D35]'
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setErrors({});
          }}
          className={`min-h-[40px] text-sm font-semibold rounded-[10px] transition-colors cursor-pointer ${
            mode === 'register'
              ? 'bg-[#174D35] text-[#FFFFFF] shadow-sm'
              : 'text-[#68766D] hover:text-[#174D35]'
          }`}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        {mode === 'register' && (
          <>
            <div>
              <span className="block text-sm font-medium text-[#202B24] mb-1.5">
                Account Role
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('farmer')}
                  aria-pressed={role === 'farmer'}
                  className={`min-h-[42px] rounded-[10px] border px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    role === 'farmer'
                      ? 'border-[#174D35] bg-[#E9F3E9] text-[#174D35]'
                      : 'border-[#E2E9E2] bg-[#FFFFFF] text-[#68766D] hover:border-[#36865A]'
                  }`}
                >
                  Farmer
                </button>
                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  aria-pressed={role === 'buyer'}
                  className={`min-h-[42px] rounded-[10px] border px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    role === 'buyer'
                      ? 'border-[#174D35] bg-[#E9F3E9] text-[#174D35]'
                      : 'border-[#E2E9E2] bg-[#FFFFFF] text-[#68766D] hover:border-[#36865A]'
                  }`}
                >
                  Buyer / Industry
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-fullname"
                className="block text-sm font-medium text-[#202B24] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="cc-input px-3.5 py-2.5"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-700">{errors.fullName}</p>
              )}
            </div>

            {role === 'buyer' && (
              <div>
                <label
                  htmlFor="auth-organization"
                  className="block text-sm font-medium text-[#202B24] mb-1.5"
                >
                  Company / Mill Name (Optional)
                </label>
                <input
                  id="auth-organization"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g., Coastal Biomass Energy"
                  className="cc-input px-3.5 py-2.5"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-state"
                className="block text-sm font-medium text-[#202B24] mb-1.5"
              >
                State
              </label>
              <select
                id="auth-state"
                value={selectedState}
                onChange={(e) => {
                  const nextState = e.target.value;
                  setSelectedState(nextState);
                  const districts = nextState ? getDistrictsForState(nextState) : [];
                  setDistrict(districts[0] ?? '');
                }}
                className="cc-input px-3.5 py-2.5"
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
                  htmlFor="auth-district"
                  className="block text-sm font-medium text-[#202B24] mb-1.5"
                >
                  District
                </label>
                <select
                  id="auth-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="cc-input px-3.5 py-2.5"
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
          </>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-sm font-medium text-[#202B24] mb-1.5"
          >
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="cc-input px-3.5 py-2.5"
          />
          {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email}</p>}
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-sm font-medium text-[#202B24] mb-1.5"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="cc-input px-3.5 py-2.5"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-red-700">{errors.password}</p>
          )}
        </div>

        <Button type="submit" variant="primary" size="lg" fullWidth>
          {mode === 'login'
            ? 'Login'
            : role === 'farmer'
              ? 'Register as Farmer'
              : 'Register as Buyer'}
        </Button>
      </form>
    </ModalDialog>
  );
}

interface LegalModalProps {
  doc: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export function LegalModal({ doc, onClose }: LegalModalProps) {
  return (
    <ModalDialog
      isOpen={Boolean(doc)}
      onClose={onClose}
      eyebrow="Platform Notice"
      title={doc === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
      maxWidthClass="max-w-2xl"
      closeLabel="Close legal notice"
    >
      <div className="space-y-4 text-sm leading-relaxed text-[#68766D]">
        {doc === 'privacy' ? (
          <>
            <p>
              CropCircle collects only the listing, enquiry, and account information that farmers
              and buyers choose to provide in order to discover agricultural waste and connect
              directly across India.
            </p>
            <p>
              Listing details such as residue category, district, taluk/village, available
              tonnage, condition notes, and uploaded photos are shown in the marketplace so
              prospective buyers can evaluate supply. Public phone numbers are never displayed;
              quote requests and pricing negotiations happen privately through CropCircle Messages.
            </p>
            <p>
              In this local session mode, account, listing, saved favorites, alert, and message
              records are stored in your browser&apos;s local storage and can be cleared at any
              time.
            </p>
          </>
        ) : (
          <>
            <p>
              CropCircle operates as an agricultural residue discovery and connection marketplace
              linking farmers across India with industries, manufacturers, and biomass buyers.
            </p>
            <p>
              Farmers are responsible for accurately describing residue category, approximate
              quantity, moisture condition, availability window, and location. Because market
              rates fluctuate, CropCircle does not display fixed per-kg rates; buyers and farmers
              independently inspect material quality, negotiate live pricing via private messages,
              and arrange loading and transport offline.
            </p>
            <p>
              CropCircle does not guarantee specific commercial outcomes or third-party
              fulfillment; all agreements are concluded directly between participating farmers and
              buyers.
            </p>
          </>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-[#E2E9E2] flex justify-end">
        <Button variant="primary" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
    </ModalDialog>
  );
}
