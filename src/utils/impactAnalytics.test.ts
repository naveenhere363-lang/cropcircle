import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BuyerRequirement,
  CombinedWasteGroup,
  QuoteThread,
  UserAccount,
  WasteListing,
} from '../types/marketplace';
import {
  RESIDUE_REUSE_APPLICATIONS,
  calculateEnvironmentalEstimate,
  computeEnvironmentalImpact,
} from './impactAnalytics';
import { SAMPLE_MARKETPLACE_LISTINGS } from '../data/categories';

test('computeEnvironmentalImpact returns zero verified impact when only sample/unverified/cancelled records exist', () => {
  const cancelledThread: QuoteThread = {
    id: 't-cancelled',
    listingId: 'l1',
    listingTitle: 'Cancelled Paddy Lot',
    categoryId: 'paddy-straw',
    farmerName: 'Farmer X',
    district: 'Mandya',
    buyerName: 'Buyer Y',
    organization: 'Unit Z',
    requestedQuantityTons: 15,
    preferredInspectionDate: '2026-12-18',
    status: 'cancelled',
    verifiedTransaction: false,
    deliveryConfirmed: false,
    messages: [],
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-11T10:00:00.000Z',
  };

  const openThread: QuoteThread = {
    ...cancelledThread,
    id: 't-open',
    status: 'open',
  };

  const summary = computeEnvironmentalImpact({
    users: [],
    // Even if sample listings were accidentally passed, isRealUserRecord=false must be excluded!
    userListings: SAMPLE_MARKETPLACE_LISTINGS,
    combinedGroups: [],
    buyerRequirements: [],
    threads: [cancelledThread, openThread],
  });

  assert.equal(summary.hasVerifiedImpactData, false);
  assert.equal(summary.totalListedTons, 0);
  assert.equal(summary.totalSoldTons, 0);
  assert.equal(summary.totalDeliveredTons, 0);
  assert.equal(summary.farmersEmpowered, 0);
  assert.equal(summary.buyerConnections, 0);
  assert.equal(summary.excludedCancelledCount, 1);
});

test('computeEnvironmentalImpact strictly separates Listed vs Sold vs Delivered, deduplicates IDs, and requires delivery confirmation', () => {
  const realListings: WasteListing[] = [
    {
      ...SAMPLE_MARKETPLACE_LISTINGS[0],
      id: 'real-l1',
      farmerName: 'Farmer A',
      district: 'Mandya',
      quantityTons: 3,
      isRealUserRecord: true,
      createdAt: '2026-12-01T10:00:00.000Z',
    },
    {
      ...SAMPLE_MARKETPLACE_LISTINGS[0],
      id: 'real-l2',
      farmerName: 'Farmer B',
      district: 'Raichur',
      quantityTons: 10,
      isRealUserRecord: true,
      createdAt: '2026-12-02T10:00:00.000Z',
    },
  ];

  // Verified completed sale WITHOUT confirmed delivery (counts as Sold, NOT Delivered!)
  const soldNotDelivered: QuoteThread = {
    id: 'tx-1',
    listingId: 'real-l1',
    listingTitle: 'Paddy Lot A',
    categoryId: 'paddy-straw',
    farmerName: 'Farmer A',
    district: 'Mandya',
    buyerName: 'Buyer One',
    organization: 'Mandya Pellets',
    requestedQuantityTons: 3,
    preferredInspectionDate: '2026-12-15',
    status: 'completed',
    verifiedTransaction: true,
    deliveryConfirmed: false,
    completedAt: '2026-12-12T10:00:00.000Z',
    messages: [],
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-12T10:00:00.000Z',
  };

  // Verified completed AND confirmed delivery (counts in both Sold and Delivered!)
  const deliveredVerified: QuoteThread = {
    id: 'tx-2',
    listingId: 'real-l2',
    listingTitle: 'Paddy Lot B',
    categoryId: 'paddy-straw',
    farmerName: 'Farmer B',
    district: 'Raichur',
    buyerName: 'Buyer Two',
    organization: 'Raichur Bio-CNG',
    requestedQuantityTons: 8,
    deliveredQuantityTons: 7.5,
    preferredInspectionDate: '2026-12-16',
    status: 'delivered_verified',
    verifiedTransaction: true,
    deliveryConfirmed: true,
    reuseApplication: 'Biomass energy',
    completedAt: '2026-12-12T11:00:00.000Z',
    deliveredAt: '2026-12-13T09:00:00.000Z',
    messages: [],
    createdAt: '2026-12-11T10:00:00.000Z',
    updatedAt: '2026-12-13T09:00:00.000Z',
  };

  const duplicateDelivered: QuoteThread = { ...deliveredVerified };

  const consentedGroup: CombinedWasteGroup = {
    id: 'grp-1',
    title: 'Mandya Consented Pool',
    categoryId: 'paddy-straw',
    district: 'Mandya',
    collectionHub: 'Pandavapura',
    transportArrangement: 'buyer_arranges',
    members: [
      {
        listingId: 'real-l1',
        farmerName: 'Farmer A',
        talukOrVillage: 'Pandavapura',
        quantityTons: 3,
        consentedAt: '2026-12-12T08:00:00.000Z',
      },
      {
        listingId: 'unconsented-fake',
        farmerName: 'Farmer Unconsented',
        talukOrVillage: 'Maddur',
        quantityTons: 4,
        consentedAt: '', // missing consent must be ignored!
      },
    ],
    status: 'active',
    createdAt: '2026-12-12T08:00:00.000Z',
    updatedAt: '2026-12-12T08:00:00.000Z',
  };

  const users: UserAccount[] = [];
  const reqs: BuyerRequirement[] = [];

  const summary = computeEnvironmentalImpact({
    users,
    userListings: [...realListings, realListings[0]], // includes duplicate listing
    combinedGroups: [consentedGroup],
    buyerRequirements: reqs,
    threads: [soldNotDelivered, deliveredVerified, duplicateDelivered],
  });

  assert.equal(summary.hasVerifiedImpactData, true);
  assert.equal(summary.totalListedTons, 13); // 3 + 10 (duplicate ignored)
  assert.equal(summary.totalSoldTons, 11); // 3 + 8 (duplicate ignored)
  assert.equal(summary.totalDeliveredTons, 7.5); // ONLY confirmed delivery!
  assert.equal(summary.farmersEmpowered, 2); // Farmer A + Farmer B
  assert.equal(summary.buyerConnections, 2);
  assert.equal(summary.confirmedDeliveryCount, 1);
  assert.equal(summary.excludedUnverifiedDeliveryCount, 1);
  assert.equal(summary.consentedCombinedTons, 3); // Unconsented member excluded!
  assert.equal(summary.districtParticipation.length, 2);
  assert.equal(summary.monthlyTrends.length, 1);
  assert.equal(summary.monthlyTrends[0].monthKey, '2026-12');
});

test('calculateEnvironmentalEstimate uses conservative burn baseline and IPCC non-CO2 range without assuming 100% burned', () => {
  const est = calculateEnvironmentalEstimate({
    reusedResidueTons: 100,
    assumedBurnBaselinePercent: 35,
    assumedMoisturePercent: 15,
  });

  assert.equal(est.residueReusedTons, 100);
  assert.equal(est.dryMatterReusedTons, 85);
  assert.equal(est.estimatedAvoidedOpenBurningTons, 35);
  assert.ok(est.estimatedAvoidedNonCo2GhgLowTco2e > 0);
  assert.ok(est.estimatedAvoidedNonCo2GhgHighTco2e > est.estimatedAvoidedNonCo2GhgLowTco2e);

  const zeroBurn = calculateEnvironmentalEstimate({
    reusedResidueTons: 100,
    assumedBurnBaselinePercent: 0,
    assumedMoisturePercent: 15,
  });
  assert.equal(zeroBurn.estimatedAvoidedOpenBurningTons, 0);
  assert.equal(zeroBurn.estimatedAvoidedNonCo2GhgLowTco2e, 0);
  assert.equal(zeroBurn.estimatedAvoidedNonCo2GhgHighTco2e, 0);

  // Residue-specific reuse applications should only include appropriate uses
  assert.equal(
    RESIDUE_REUSE_APPLICATIONS['cotton-stalks'].includes('Animal bedding or suitable feed'),
    false
  );
  assert.equal(
    RESIDUE_REUSE_APPLICATIONS['wheat-straw'].includes('Animal bedding or suitable feed'),
    true
  );
});
