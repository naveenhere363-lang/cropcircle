import React, { useEffect, useMemo, useState } from 'react';
import indiaMap from '@svg-maps/india';
import { ArrowLeft, Globe2, MapPin, RotateCcw } from 'lucide-react';
import { KARNATAKA_MAP_NODES, WASTE_CATEGORIES } from '../data/categories';
import {
  INDIA_STATE_BY_ID,
  getDistrictCropDetail,
  getStateTopCrops,
} from '../data/indiaStates';
import { WasteListing } from '../types/marketplace';

interface KarnatakaSupplyMapProps {
  listings: WasteListing[];
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  selectedState?: string;
  onSelectState?: (stateId: string) => void;
}

type MapScope = 'india' | 'districts';

const STATE_LABEL_POINTS: Record<
  string,
  { code: string; x: number; y: number }
> = {
  jk: { code: 'JK', x: 172, y: 65 },
  hp: { code: 'HP', x: 192, y: 135 },
  pb: { code: 'PB', x: 151, y: 154 },
  ut: { code: 'UK', x: 233, y: 176 },
  hr: { code: 'HR', x: 164, y: 196 },
  rj: { code: 'RJ', x: 119, y: 258 },
  up: { code: 'UP', x: 266, y: 246 },
  br: { code: 'BR', x: 369, y: 276 },
  ar: { code: 'AR', x: 550, y: 226 },
  as: { code: 'AS', x: 516, y: 272 },
  gj: { code: 'GJ', x: 69, y: 356 },
  mp: { code: 'MP', x: 214, y: 320 },
  jh: { code: 'JH', x: 365, y: 328 },
  wb: { code: 'WB', x: 412, y: 318 },
  ct: { code: 'CG', x: 296, y: 389 },
  or: { code: 'OD', x: 340, y: 406 },
  mh: { code: 'MH', x: 180, y: 436 },
  tg: { code: 'TG', x: 237, y: 458 },
  ap: { code: 'AP', x: 262, y: 502 },
  ka: { code: 'KA', x: 170, y: 520 },
  kl: { code: 'KL', x: 166, y: 615 },
  tn: { code: 'TN', x: 211, y: 610 },
};

const NEIGHBOR_STATE_IDS = new Set(['mh', 'ga', 'tg', 'ap', 'tn', 'kl']);

const DISTRICT_VIEWBOX = {
  minX: 110,
  minY: 434,
  width: 122,
  height: 170,
};

export function KarnatakaSupplyMap({
  listings,
  selectedDistrict,
  onSelectDistrict,
  selectedState = 'all',
  onSelectState,
}: KarnatakaSupplyMapProps) {
  const [mapScope, setMapScope] = useState<MapScope>(() =>
    selectedDistrict !== 'all' && (selectedState === 'all' || selectedState === 'ka')
      ? 'districts'
      : 'india'
  );
  const [internalStateId, setInternalStateId] = useState<string>('ka');
  const [hoveredStateId, setHoveredStateId] = useState<string | null>(null);
  const [districtFilterText, setDistrictFilterText] = useState<string>('');

  const activeStateId =
    selectedState && selectedState !== 'all' ? selectedState : internalStateId;

  const chooseState = (stateId: string) => {
    setInternalStateId(stateId);
    onSelectState?.(stateId);
  };

  useEffect(() => {
    if (selectedState && selectedState !== 'all') {
      setInternalStateId(selectedState);
      if (selectedState !== 'ka') {
        setMapScope('india');
      }
    }
  }, [selectedState]);

  useEffect(() => {
    if (selectedDistrict !== 'all' && (selectedState === 'all' || selectedState === 'ka')) {
      setMapScope('districts');
      setInternalStateId('ka');
    }
  }, [selectedDistrict, selectedState]);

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

  const totalOverview = useMemo(() => {
    return activeDistrictList.reduce(
      (acc, entry) => ({
        lots: acc.lots + entry.count,
        tons: Math.round((acc.tons + entry.tons) * 10) / 10,
      }),
      { lots: 0, tons: 0 }
    );
  }, [activeDistrictList]);

  const selectedStats =
    selectedDistrict !== 'all' ? districtStats.get(selectedDistrict) : undefined;

  const hoverOrActiveState = useMemo(() => {
    const id = hoveredStateId ?? activeStateId;
    return indiaMap.locations.find((loc) => loc.id === id) ?? null;
  }, [hoveredStateId, activeStateId]);

  const selectedStateInfo = INDIA_STATE_BY_ID[activeStateId] ?? null;

  const displayedStateDistricts = useMemo(() => {
    if (!selectedStateInfo) return [];
    const q = districtFilterText.trim().toLowerCase();
    const mapped = selectedStateInfo.districts.map((district) => {
      const stats = districtStats.get(district);
      const cropDetail = getDistrictCropDetail(selectedStateInfo.id, district);
      return {
        district,
        count: stats?.count ?? 0,
        tons: stats?.tons ?? 0,
        categoryNames: stats?.categoryNames ?? [],
        ...cropDetail,
      };
    });
    const filtered = q
      ? mapped.filter(
          (entry) =>
            entry.district.toLowerCase().includes(q) ||
            entry.majorCrops.toLowerCase().includes(q) ||
            entry.mainResidues.toLowerCase().includes(q)
        )
      : mapped;
    return filtered.sort((a, b) => b.tons - a.tons);
  }, [selectedStateInfo, districtStats, districtFilterText]);

  const selectedDistrictDetail =
    selectedDistrict !== 'all'
      ? getDistrictCropDetail(selectedStateInfo?.id, selectedDistrict)
      : null;

  return (
    <div
      data-testid="karnataka-supply-map"
      className="cc-card p-5 sm:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E9E2] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#36865A]">
            Interactive India &amp; District Supply Map
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold text-[#174D35]">
            {mapScope === 'india'
              ? 'Indian Residue Availability by State'
              : 'Karnataka Residue Availability by District'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Map view scope"
            className="inline-flex rounded-[10px] border border-[#E2E9E2] bg-[#F8FAF6] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mapScope === 'india'}
              onClick={() => setMapScope('india')}
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                mapScope === 'india'
                  ? 'bg-[#174D35] text-[#FFFFFF] shadow-xs'
                  : 'text-[#174D35] hover:bg-[#E9F3E9]'
              }`}
            >
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              India States
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mapScope === 'districts'}
              onClick={() => {
                chooseState('ka');
                setMapScope('districts');
              }}
              className={`inline-flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                mapScope === 'districts'
                  ? 'bg-[#174D35] text-[#FFFFFF] shadow-xs'
                  : 'text-[#174D35] hover:bg-[#E9F3E9]'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              Karnataka Districts
            </button>
          </div>

          {(selectedDistrict !== 'all' || (selectedState && selectedState !== 'all')) && (
            <button
              type="button"
              onClick={() => {
                setInternalStateId('ka');
                onSelectState?.('all');
                onSelectDistrict('all');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174D35] hover:text-[#36865A] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ml-1"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              All India
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Map Canvas */}
        <div className="lg:col-span-7 bg-[#F8FAF6] border border-[#E2E9E2] rounded-[14px] p-4 relative overflow-hidden">
          {mapScope === 'india' ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] border border-[#E2E9E2] px-3 py-1 text-xs font-semibold text-[#174D35] shadow-2xs">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      (hoveredStateId ?? activeStateId) === 'ka'
                        ? 'bg-[#36865A]'
                        : 'bg-[#D9A441]'
                    }`}
                    aria-hidden="true"
                  />
                  {hoverOrActiveState
                    ? hoverOrActiveState.id === 'ka'
                      ? `Karnataka · ${totalOverview.lots} active lots (${totalOverview.tons} MT)`
                      : `${hoverOrActiveState.name} · ${
                          INDIA_STATE_BY_ID[hoverOrActiveState.id]?.districts.length ?? 0
                        } districts`
                    : 'India · All States & Union Territories'}
                </span>

                <span className="text-[11px] font-medium text-[#68766D]">
                  Click any state to view its districts
                </span>
              </div>

              <div className="relative mx-auto w-full max-w-[440px] aspect-[612/696]">
                <svg
                  viewBox={indiaMap.viewBox}
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Interactive map of India showing states and union territories"
                  className="h-full w-full drop-shadow-xs"
                >
                  {indiaMap.locations.map((location) => {
                    const isKarnataka = location.id === 'ka';
                    const isSelected = activeStateId === location.id;
                    const isHovered = hoveredStateId === location.id;

                    let fill = '#DCEADF';
                    if (isSelected && !isKarnataka) {
                      fill = '#D9A441';
                    } else if (isKarnataka) {
                      fill = isHovered || isSelected ? '#103B29' : '#174D35';
                    } else if (isHovered) {
                      fill = '#B9D6C2';
                    }

                    return (
                      <path
                        key={location.id}
                        id={`india-state-${location.id}`}
                        d={location.path}
                        fill={fill}
                        stroke={isKarnataka || isSelected ? '#D9A441' : '#FFFFFF'}
                        strokeWidth={isKarnataka || isSelected ? 1.5 : 0.9}
                        strokeLinejoin="round"
                        tabIndex={0}
                        role="button"
                        aria-label={
                          isKarnataka
                            ? `Karnataka: ${totalOverview.lots} active listings, ${totalOverview.tons} MT. Click to view districts.`
                            : `${location.name}: View respective districts`
                        }
                        onMouseEnter={() => setHoveredStateId(location.id)}
                        onMouseLeave={() =>
                          setHoveredStateId((curr) =>
                            curr === location.id ? null : curr
                          )
                        }
                        onFocus={() => setHoveredStateId(location.id)}
                        onBlur={() =>
                          setHoveredStateId((curr) =>
                            curr === location.id ? null : curr
                          )
                        }
                        onClick={() => {
                          chooseState(location.id);
                          if (isKarnataka) {
                            setMapScope('districts');
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            chooseState(location.id);
                            if (isKarnataka) {
                              setMapScope('districts');
                            }
                          }
                        }}
                        className="cursor-pointer transition-colors duration-150 focus:outline-none"
                      />
                    );
                  })}

                  {/* State Abbreviation Labels */}
                  {Object.entries(STATE_LABEL_POINTS).map(([id, label]) => {
                    const isKarnataka = id === 'ka';
                    const isSelected = activeStateId === id;
                    return (
                      <text
                        key={id}
                        x={label.x}
                        y={label.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={
                          isKarnataka
                            ? '#FFFFFF'
                            : isSelected
                              ? '#103B29'
                              : '#174D35'
                        }
                        fillOpacity={isKarnataka ? 1 : 0.85}
                        fontSize={isKarnataka ? 10 : 8.5}
                        fontWeight={isKarnataka ? 700 : 600}
                        className="pointer-events-none select-none font-[family-name:var(--font-mono)]"
                      >
                        {label.code}
                      </text>
                    );
                  })}
                </svg>

                {/* Active Supply Badge on Karnataka */}
                <button
                  type="button"
                  onClick={() => {
                    chooseState('ka');
                    setMapScope('districts');
                  }}
                  style={{
                    left: `${(170.6 / 612) * 100}%`,
                    top: `${(548 / 696) * 100}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-full bg-[#D9A441] text-[#103B29] border border-[#FFFFFF] px-2 py-0.5 text-[10px] font-bold shadow-md hover:scale-105 transition-transform cursor-pointer whitespace-nowrap"
                >
                  <span>{totalOverview.lots} lots</span>
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#68766D]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#174D35]" aria-hidden="true" />
                  Active Supply Hub (Karnataka)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#DCEADF] border border-[#9BB7A7]" aria-hidden="true" />
                  All Indian States &amp; UTs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#D9A441]" aria-hidden="true" />
                  Selected State
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => setMapScope('india')}
                  className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#FFFFFF] border border-[#E2E9E2] px-2.5 py-1 text-xs font-semibold text-[#174D35] hover:border-[#174D35] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  All India States
                </button>
                <span className="text-[11px] font-semibold text-[#36865A]">
                  Karnataka · {activeDistrictList.length} active districts
                </span>
              </div>

              <div className="relative mx-auto w-full max-w-[360px] aspect-[122/170]">
                <svg
                  viewBox={`${DISTRICT_VIEWBOX.minX} ${DISTRICT_VIEWBOX.minY} ${DISTRICT_VIEWBOX.width} ${DISTRICT_VIEWBOX.height}`}
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  {indiaMap.locations
                    .filter((loc) => NEIGHBOR_STATE_IDS.has(loc.id))
                    .map((loc) => (
                      <path
                        key={loc.id}
                        d={loc.path}
                        fill="#EFF4EE"
                        stroke="#D4E0D4"
                        strokeWidth="0.6"
                      />
                    ))}

                  {indiaMap.locations
                    .filter((loc) => loc.id === 'ka')
                    .map((loc) => (
                      <path
                        key={loc.id}
                        d={loc.path}
                        fill="#E9F3E9"
                        stroke="#174D35"
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />
                    ))}
                </svg>

                {KARNATAKA_MAP_NODES.map((node) => {
                  const stats = districtStats.get(node.district);
                  const hasSupply = Boolean(stats && stats.count > 0);
                  const isSelected = selectedDistrict === node.district;
                  const leftPct =
                    ((node.x - DISTRICT_VIEWBOX.minX) / DISTRICT_VIEWBOX.width) *
                    100;
                  const topPct =
                    ((node.y - DISTRICT_VIEWBOX.minY) / DISTRICT_VIEWBOX.height) *
                    100;

                  return (
                    <button
                      key={node.district}
                      type="button"
                      onClick={() =>
                        onSelectDistrict(isSelected ? 'all' : node.district)
                      }
                      aria-pressed={isSelected}
                      aria-label={`${node.district}: ${
                        stats
                          ? `${stats.count} listings, ${stats.tons} MT available`
                          : 'No active listings yet'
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
            </>
          )}
        </div>

        {/* Regional Summary & Respective Districts List */}
        <div className="lg:col-span-5 space-y-4">
          {selectedDistrict !== 'all' ? (
            <div className="bg-[#F8FAF6] border border-[#E2E9E2] rounded-[14px] p-4">
              <div className="flex items-center gap-2 text-[#174D35]">
                <MapPin className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                  {selectedDistrict} District
                  {selectedStateInfo ? `, ${selectedStateInfo.name}` : ''}
                </h3>
              </div>
              {selectedDistrictDetail && (
                <div className="mt-2.5 space-y-1.5 text-xs text-[#202B24] border-b border-[#E2E9E2] pb-2.5">
                  <p>
                    <strong className="font-semibold text-[#174D35]">Grows Most:</strong>{' '}
                    {selectedDistrictDetail.majorCrops}
                  </p>
                  <p>
                    <strong className="font-semibold text-[#174D35]">Main Residues:</strong>{' '}
                    {selectedDistrictDetail.mainResidues}
                  </p>
                  <p className="text-[#68766D] leading-relaxed">
                    {selectedDistrictDetail.details}
                  </p>
                </div>
              )}
              {selectedStats ? (
                <div className="mt-2.5 space-y-1.5 text-sm text-[#68766D]">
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
          ) : selectedStateInfo ? (
            <div className="bg-[#F8FAF6] border border-[#E2E9E2] rounded-[14px] p-4">
              <div className="flex items-center gap-2 text-[#174D35]">
                <Globe2 className="h-4 w-4 text-[#36865A]" aria-hidden="true" />
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                  {selectedStateInfo.name}
                </h3>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {getStateTopCrops(selectedStateInfo.id).map((crop) => (
                  <div
                    key={crop}
                    className="rounded-[10px] border border-[#E2E9E2] bg-[#FFFFFF] px-3 py-2.5 text-center shadow-2xs"
                  >
                    <p className="text-xs sm:text-sm font-semibold text-[#174D35] truncate">
                      {crop}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-xs font-semibold text-[#68766D]">
                {selectedStateInfo
                  ? `Districts in ${selectedStateInfo.name} (${displayedStateDistricts.length})`
                  : 'Districts with Active Supply'}
              </p>
              <input
                type="text"
                value={districtFilterText}
                onChange={(e) => setDistrictFilterText(e.target.value)}
                placeholder="Search district or crop..."
                aria-label="Search districts or crops"
                className="cc-input !min-h-[32px] !w-44 px-2.5 py-1 text-xs"
              />
            </div>
            <div className="divide-y divide-[#E2E9E2] border border-[#E2E9E2] rounded-[14px] max-h-[360px] overflow-y-auto bg-[#FFFFFF]">
              {displayedStateDistricts.map((entry) => {
                const isSelected = selectedDistrict === entry.district;
                return (
                  <button
                    key={entry.district}
                    type="button"
                    onClick={() => {
                      if (selectedStateInfo) {
                        onSelectState?.(selectedStateInfo.id);
                      }
                      onSelectDistrict(isSelected ? 'all' : entry.district);
                    }}
                    className={`w-full px-3.5 py-3 text-left flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E9F3E9] text-[#174D35]'
                        : 'hover:bg-[#F8FAF6] text-[#202B24]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {entry.district}
                      </p>
                      <p className="text-xs font-medium text-[#36865A] truncate mt-0.5">
                        Grows: {entry.majorCrops}
                      </p>
                      <p className="text-[11px] text-[#68766D] line-clamp-2 mt-0.5 leading-snug">
                        {entry.mainResidues} — {entry.details}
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
