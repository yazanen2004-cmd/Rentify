/**
 * Smart Booking Calculation Logic
 * Handles daily, monthly, and yearly rental calculations
 */

export type RentType = "daily" | "monthly" | "yearly";

/**
 * Calculate the number of days between two dates
 */
function getDaysDifference(startDate: Date, endDate: Date): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(diffDays, 0);
}

/**
 * Calculate the number of months between two dates
 * Properly counts calendar months, not just 30-day periods
 */
function getMonthsDifference(startDate: Date, endDate: Date): number {
  const start = new Date(startDate);
  const end = new Date(endDate);

  let months = 0;
  const temp = new Date(start);

  // Count complete months
  while (temp < end) {
    temp.setMonth(temp.getMonth() + 1);
    if (temp <= end) {
      months++;
    } else {
      // Check if partial month counts (at least 1 day into the month)
      const nextMonthStart = new Date(temp.getFullYear(), temp.getMonth(), 1);
      if (end >= nextMonthStart) {
        months++;
      }
      break;
    }
  }

  return Math.max(months, 1); // At least 1 month
}

/**
 * Calculate the number of years between two dates
 */
function getYearsDifference(startDate: Date, endDate: Date): number {
  const start = new Date(startDate);
  const end = new Date(endDate);

  let years = end.getFullYear() - start.getFullYear();

  // Check if the end date's month/day is before start date's month/day
  if (
    end.getMonth() < start.getMonth() ||
    (end.getMonth() === start.getMonth() && end.getDate() < start.getDate())
  ) {
    years--;
  }

  return Math.max(years, 1); // At least 1 year
}

/**
 * Calculate the unit count based on rental type
 */
export function calculateUnitCount(
  startDate: Date | null,
  endDate: Date | null,
  rentType: RentType
): number {
  if (!startDate || !endDate) return 0;

  switch (rentType) {
    case "daily":
      return getDaysDifference(startDate, endDate);
    case "monthly":
      return getMonthsDifference(startDate, endDate);
    case "yearly":
      return getYearsDifference(startDate, endDate);
    default:
      return 0;
  }
}

/**
 * Calculate the total booking price
 */
export function calculateTotalPrice(
  pricePerUnit: number,
  unitCount: number,
  serviceFee: number = 25
): number {
  const subtotal = pricePerUnit * unitCount;
  return subtotal + serviceFee;
}

/**
 * Get the unit label for display
 */
export function getUnitLabel(
  rentType: RentType,
  count: number,
  lang: "en" | "ar" = "en"
): { singular: string; plural: string; label: string } {
  const labels = {
    en: {
      daily: { singular: "night", plural: "nights" },
      monthly: { singular: "month", plural: "months" },
      yearly: { singular: "year", plural: "years" },
    },
    ar: {
      daily: { singular: "ليلة", plural: "ليالٍ" },
      monthly: { singular: "شهر", plural: "أشهر" },
      yearly: { singular: "سنة", plural: "سنوات" },
    },
  };

  const selected = labels[lang][rentType];
  const label = count === 1 ? selected.singular : selected.plural;

  return {
    singular: selected.singular,
    plural: selected.plural,
    label,
  };
}

/**
 * Format the booking summary line
 * Example: "450 JOD × 2 months" or "85 JOD × 5 nights"
 */
export function formatBookingSummary(
  pricePerUnit: number,
  unitCount: number,
  unitLabel: string
): string {
  return `${pricePerUnit} JOD × ${unitCount} ${unitLabel}`;
}

/**
 * Get the price period label based on rental type
 * Used for the display next to the price (e.g., "/ month", "/ night", "/ year")
 */
export function getPricePeriodLabel(
  rentType: RentType,
  lang: "en" | "ar" = "en"
): string {
  const labels = {
    en: {
      daily: "/ night",
      monthly: "/ month",
      yearly: "/ year",
    },
    ar: {
      daily: "/ ليلة",
      monthly: "/ شهر",
      yearly: "/ سنة",
    },
  };

  return labels[lang][rentType];
}

/**
 * Validate if the selected dates meet minimum rental requirements
 * For monthly rentals, require at least 1 month
 * For yearly rentals, require at least 1 year
 */
export function isValidBooking(
  startDate: Date | null,
  endDate: Date | null,
  rentType: RentType
): boolean {
  if (!startDate || !endDate) return false;

  const unitCount = calculateUnitCount(startDate, endDate, rentType);

  // Ensure at least 1 unit is selected
  return unitCount >= 1;
}

/**
 * Complete booking calculation function
 * Returns all calculated values in one call
 */
export interface BookingCalculation {
  unitCount: number;
  unitLabel: string;
  subtotal: number;
  serviceFee: number;
  total: number;
  summary: string;
}

export function calculateBooking(
  startDate: Date | null,
  endDate: Date | null,
  pricePerUnit: number,
  rentType: RentType,
  serviceFee: number = 25,
  lang: "en" | "ar" = "en"
): BookingCalculation {
  const unitCount = calculateUnitCount(startDate, endDate, rentType);
  const { label } = getUnitLabel(rentType, unitCount, lang);
  const subtotal = calculateTotalPrice(pricePerUnit, unitCount, 0); // Without service fee for subtotal
  const total = calculateTotalPrice(pricePerUnit, unitCount, serviceFee);
  const summary = formatBookingSummary(pricePerUnit, unitCount, label);

  return {
    unitCount,
    unitLabel: label,
    subtotal,
    serviceFee,
    total,
    summary,
  };
}
