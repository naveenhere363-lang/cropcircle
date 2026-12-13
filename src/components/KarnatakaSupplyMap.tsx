import React, { useMemo } from 'react';
import { MapPin, RotateCcw } from 'lucide-react';
import { KARNATAKA_MAP_NODES, WASTE_CATEGORIES } from '../data/categories';
import { WasteListing } from '../types/marketplace';

interface KarnatakaSupplyMapProps {
  listings: WasteListing[];
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
}

export function KarnatakaSupplyMap({
  listings,
  selectedDistrict,
  onSelectDistrict,
}: KarnatakaSupplyMapProps) {
  const districtStats = useMemo(() => {
    const map = new Map<
      string,
      { count: number; tons: number; categoryNames: string[] }
    >();

    for (const listing of listings) {
      if (listing.status === 'completed') continue;
      const existing = map.get(listing.district) ?? {
        count: 0,
        tons: 0,
        categoryNames: [],
      };
      existing.count += 1;
      existing.tons = Math.round((existing.tons + listing.quantityTons) * 10) / 10;
      const catName =
        listing.customResidueName ||
        WASTE_CATEGORIES.find((c) => c.id === listing.categoryId)?.name ||
        listing.categoryId;
      if (!existing.categoryNames.includes(catName)) {
        existing.categoryNames.push(catName);
      }
      map.set(listing.district, existing);
    }
    return map;
  }, [listings]);

  const activeDistrictList = useMemo(() => {
    return Array.from(districtStats.entries())
      .map(([district, stats]) => ({ district, ...stats }))
      .sort((a, b) => b.tons - a.tons);
  }, [districtStats]);

  const selectedStats =
    selectedDistrict !== 'all' ? districtStats.get(selectedDistrict) : undefined;

  return (
    <div
      data-testid="karnataka-supply-map"
      className="cc-card p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E2E9E2] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
            Interactive Regional Supply Map
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
            Karnataka Residue Availability by District
          </h2>
        </div>
        {selectedDistrict !== 'all' && (
          <button
            type="button"
            onClick={() => onSelectDistrict('all')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174D35] hover:text-[#36865A] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Show All Districts
          </button>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Map Canvas */}
        <div className="lg:col-span-7 bg-[#F8FAF6] border border-[#E2E9E2] rounded-[14px] p-4 relative overflow-hidden">
          <div className="relative mx-auto w-full max-w-[360px] aspect-[360/510]">
            <svg
              viewBox="0 0 360 510"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full"
              aria-hidden="true"
            >
              <line x1="0" y1="120" x2="360" y2="120" stroke="#E2E9E2" strokeWidth="0.8" strokeDasharray="3 4" />
              <line x1="0" y1="240" x2="360" y2="240" stroke="#E2E9E2" strokeWidth="0.8" strokeDasharray="3 4" />
              <line x1="0" y1="360" x2="360" y2="360" stroke="#E2E9E2" strokeWidth="0.8" strokeDasharray="3 4" />
              <line x1="120" y1="0" x2="120" y2="510" stroke="#E2E9E2" strokeWidth="0.8" strokeDasharray="3 4" />
              <line x1="240" y1="0" x2="240" y2="510" stroke="#E2E9E2" strokeWidth="0.8" strokeDasharray="3 4" />

              <path
                d="M198 30 L264 42 L292 78 L278 118 L296 154 L276 196 L284 236 L256 270 L248 312 L274 344 L268 388 L244 416 L236 458 L194 480 L158 452 L134 422 L92 396 L78 352 L72 292 L62 232 L78 182 L68 134 L94 94 L148 76 L176 48 Z"
                fill="#E9F3E9"
                stroke="#174D35"
                strokeWidth="1.6"
              />

              <path
                d="M84 196 Q178 182 280 208"
                stroke="#36865A"
                strokeOpacity="0.25"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <path
                d="M78 316 Q168 304 268 330"
                stroke="#36865A"
                strokeOpacity="0.25"
                strokeWidth="1"
                strokeDasharray="4 4"
              />

              <text x="122" y="64" fill="#36865A" fillOpacity="0.7" fontSize="9" fontWeight="600" letterSpacing="1.4">
                NORTH KARNATAKA
              </text>
              <text x="122" y="256" fill="#36865A" fillOpacity="0.7" fontSize="9" fontWeight="600" letterSpacing="1.4">
                CENTRAL &amp; MALNAD
              </text>
              <text x="124" y="468" fill="#36865A" fillOpacity="0.7" fontSize="9" fontWeight="600" letterSpacing="1.4">
                SOUTHERN &amp; COASTAL
              </text>
            </svg>

            {KARNATAKA_MAP_NODES.map((node) => {
              const stats = districtStats.get(node.district);
              const hasSupply = Boolean(stats && stats.count > 0);
              const isSelected = selectedDistrict === node.district;
              const leftPct = (node.x / 360) * 100;
              const topPct = (node.y / 510) * 100;

              return (
                <button
                  key={node.district}
                  type="button"
                  onClick={() =>
                    onSelectDistrict(isSelected ? 'all' : node.district)
                  }
                  aria-pressed={isSelected}
                  aria-label={`${node.district}: ${
                    stats ? `${stats.count} listings, ${stats.tons} MT available` : 'No active listings yet'
                  }`}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group flex items-center gap-1 rounded-full transition-transform cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D9A441] ${
                    isSelected
                      ? 'z-30 scale-110'
                      : hasSupply
                        ? 'z-20 hover:scale-110'
                        : 'z-10 opacity-65 hover:opacity-100'
                  }`}
                >
                  <span
                    className={`flex items-center justify-center rounded-full border transition-colors font-[family-name:var(--font-mono)] text-[10px] font-semibold ${
                      isSelected
                        ? 'h-7 w-7 bg-[#D9A441] text-[#103B29] border-[#174D35] shadow-md'
                        : hasSupply
                          ? 'h-6 w-6 bg-[#174D35] text-[#FFFFFF] border-[#FFFFFF] shadow-sm'
                          : 'h-3 w-3 bg-[#9CB6A6] border-[#FFFFFF]'
                    }`}
                  >
                    {hasSupply ? stats?.count : ''}
                  </span>
                  {(hasSupply || isSelected) && (
                    <span
                      className={`pointer-events-none absolute left-full ml-1.5 px-2 py-0.5 text-[11px] font-semibold rounded-[8px] whitespace-nowrap shadow-sm transition-opacity ${
                        isSelected
                          ? 'opacity-100 bg-[#174D35] text-[#FFFFFF] z-40'
                          : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 bg-[#FFFFFF] text-[#202B24] border border-[#E2E9E2] z-40'
                      }`}
                    >
                      {node.district}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-center text-xs text-[#68766D]">
            Click any marked district pin to filter residue lots in that region.
          </p>
        </div>

        {/* Regional Summary & Quick District Selector */}
        <div className="lg:col-span-5 space-y-4">
          {selectedDistrict !== 'all' ? (
            <div className="bg-[#F8FAF6] border border-[#E2E9E2] rounded-[14px] p-4">
              <div className="flex items-center gap-2 text-[#174D35]">
                <MapPin className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                  {selectedDistrict} District
                </h3>
              </div>
              {selectedStats ? (
                <div className="mt-3 space-y-2 text-sm text-[#68766D]">
                  <p className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#174D35]">
                    {selectedStats.count} active{' '}
                    {selectedStats.count === 1 ? 'listing' : 'listings'} ·{' '}
                    {selectedStats.tons} MT available
                  </p>
                  <p className="text-xs leading-relaxed">
                    Residues listed: {selectedStats.categoryNames.join(', ')}
                  </p>
                  <p className="text-xs text-[#36865A] font-semibold">
                    Pricing: Contact farmer directly via messages
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-xs text-[#68766D]">
                  No active lots posted in {selectedDistrict} right now. You can
                  create a listing alert below to be notified when new lots are
                  published.
                </p>
              )}
            </div>
          ) : (
            <div className="bg-[#F8FAF6] border border-[#E2E9E2] rounded-[14px] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
                Statewide Overview
              </p>
              <p className="mt-1 text-sm text-[#202B24] leading-relaxed">
                Active agricultural residue supply across{' '}
                <strong className="font-semibold text-[#174D35]">
                  {activeDistrictList.length} Karnataka districts
                </strong>
                . Select a district on the map or list below to focus your search.
              </p>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-[#68766D] mb-2">
              Districts with Active Supply
            </p>
            <div className="divide-y divide-[#E2E9E2] border border-[#E2E9E2] rounded-[14px] max-h-[290px] overflow-y-auto bg-[#FFFFFF]">
              {activeDistrictList.map((entry) => {
                const isSelected = selectedDistrict === entry.district;
                return (
                  <button
                    key={entry.district}
                    type="button"
                    onClick={() =>
                      onSelectDistrict(isSelected ? 'all' : entry.district)
                    }
                    className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E9F3E9] text-[#174D35]'
                        : 'hover:bg-[#F8FAF6] text-[#202B24]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {entry.district}
                      </p>
                      <p className="text-xs text-[#68766D] truncate">
                        {entry.categoryNames.slice(0, 2).join(', ')}
                        {entry.categoryNames.length > 2
                          ? ` +${entry.categoryNames.length - 2} more`
                          : ''}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#174D35] tabular-nums">
                        {entry.tons} MT
                      </p>
                      <p className="text-[11px] text-[#68766D]">
                        {entry.count} {entry.count === 1 ? 'lot' : 'lots'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
