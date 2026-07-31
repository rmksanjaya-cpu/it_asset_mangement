import { Asset } from "@prisma/client";

/**
 * Formats a number as LKR currency.
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Calculates straight-line depreciation details for an asset.
 */
export function calculateStraightLineDepreciation(asset: Asset, currentDate: Date = new Date()) {
  const purchaseDate = new Date(asset.purchaseDate);
  const yearsElapsed = (currentDate.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  
  // Default values for depreciation
  let usefulLifeYears = 3; // default for Hardware
  const catName = (asset as any).category?.name;
  if (catName === "Software License") usefulLifeYears = 1;
  if (catName === "Network") usefulLifeYears = 5;
  
  const salvageValue = catName === "Software License" ? 0 : asset.purchaseCost * 0.1;
  
  const depreciableBase = asset.purchaseCost - salvageValue;
  const annualDepreciation = depreciableBase / usefulLifeYears;
  
  // Accumulated depreciation cannot exceed the depreciable base
  const rawAccumulated = yearsElapsed * annualDepreciation;
  const accumulatedDepreciation = Math.min(Math.max(0, rawAccumulated), depreciableBase);
  
  const currentValue = asset.purchaseCost - accumulatedDepreciation;

  return {
    annualDepreciation,
    accumulatedDepreciation,
    currentValue,
    isFullyDepreciated: currentValue <= salvageValue,
  };
}

// Helper to generate dates relative to today
const getRelativeDate = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};


