import React from 'react';
import { CropCircleLogo } from './BrandVisuals';
import { ActivePage } from './Navbar';
import { UserRole } from '../types/marketplace';

interface FooterProps {
  onNavigatePage: (page: ActivePage, sectionId?: string) => void;
  onJoinAsRole: (role: UserRole) => void;
  onOpenLegal: (doc: 'privacy' | 'terms') => void;
}

export function Footer({ onNavigatePage, onJoinAsRole, onOpenLegal }: FooterProps) {
  return (
    <footer className="bg-[#103B29] text-[#DCEADF] border-t border-[#174D35]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Description */}
          <div className="lg:col-span-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('home', 'top');
              }}
              aria-label="CropCircle Home"
              className="inline-block"
            >
              <CropCircleLogo inverted />
            </a>
            <p className="mt-4 text-sm leading-relaxed text-[#C4D9CC] max-w-sm">
              Turning Agricultural Waste into Wealth. CropCircle directly connects Karnataka&apos;s
              farmers with industries, manufacturers, and biomass buyers without unnecessary
              middlemen.
            </p>

            <div className="mt-6 flex items-center gap-5 text-xs font-semibold text-[#D9A441]">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('home', 'contact');
                }}
                className="hover:text-[#FFFFFF] transition-colors"
              >
                LinkedIn
              </a>
              <span aria-hidden="true" className="text-[#FFFFFF]/20">
                /
              </span>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('home', 'contact');
                }}
                className="hover:text-[#FFFFFF] transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-[#FFFFFF]/20">
                /
              </span>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('home', 'contact');
                }}
                className="hover:text-[#FFFFFF] transition-colors"
              >
                YouTube
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-sans)] text-xs font-semibold uppercase tracking-[0.14em] text-[#D9A441]">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('home', 'top');
                  }}
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('home', 'about');
                  }}
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('home', 'how-it-works');
                  }}
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  How It Works
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('marketplace')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  Marketplace
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('impact')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  Our Impact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('messages')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  Messages
                </button>
              </li>
            </ul>
          </div>

          {/* Farmer Resources */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-sans)] text-xs font-semibold uppercase tracking-[0.14em] text-[#D9A441]">
              For Farmers
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('sell')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  Farmer Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('sell')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  List Agricultural Waste
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJoinAsRole('farmer')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  Register as a Farmer
                </button>
              </li>
              <li>
                <a
                  href="#small-farmer-selling"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('home', 'small-farmer-selling');
                  }}
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  Combine &amp; Sell Groups
                </a>
              </li>
            </ul>
          </div>

          {/* Buyer Resources */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-sans)] text-xs font-semibold uppercase tracking-[0.14em] text-[#D9A441]">
              For Buyers
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('buyer-dashboard')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  Buyer Dashboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigatePage('marketplace')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  Browse All Residues
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onJoinAsRole('buyer')}
                  className="hover:text-[#FFFFFF] transition-colors text-left cursor-pointer"
                >
                  Register as a Buyer
                </button>
              </li>
              <li>
                <a
                  href="#waste-categories"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('home', 'waste-categories');
                  }}
                  className="hover:text-[#FFFFFF] transition-colors"
                >
                  All 16 Waste Categories
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-sans)] text-xs font-semibold uppercase tracking-[0.14em] text-[#D9A441]">
              Contact
            </h3>
            <div className="mt-4 space-y-2.5 text-sm text-[#C4D9CC]">
              <p>Karnataka, India</p>
              <p>Direct enquiries accepted through the platform contact form.</p>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage('home', 'contact');
                }}
                className="inline-block font-semibold text-[#D9A441] hover:text-[#FFFFFF] underline underline-offset-4 transition-colors"
              >
                Open Contact Form
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-14 border-t border-[#FFFFFF]/12 pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BB7A7]">
          <p>&copy; {new Date().getFullYear()} CropCircle. Karnataka Agricultural Waste Marketplace.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              Terms and Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
