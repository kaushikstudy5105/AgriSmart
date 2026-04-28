import type { SoilInput } from "./agri-engine";

export const soilRanges: Record<Exclude<keyof SoilInput, "location">, { min: number; max: number; label: string }> = {
  nitrogen: { min: 0, max: 250, label: "Nitrogen" },
  phosphorus: { min: 0, max: 200, label: "Phosphorus" },
  potassium: { min: 0, max: 300, label: "Potassium" },
  ph: { min: 3.5, max: 10, label: "pH" },
  temperature: { min: -10, max: 55, label: "Temperature" },
  humidity: { min: 0, max: 100, label: "Humidity" },
  rainfall: { min: 0, max: 1000, label: "Rainfall" }
};

export function validateSoilInput(input: Partial<SoilInput>) {
  const missing = Object.entries(input).some(([, value]) => {
    if (typeof value === "string") return value.trim().length === 0;
    return value === undefined || value === null;
  });

  if (missing || Object.keys(input).length < 8) {
    return "All soil, weather, and location fields are required.";
  }

  for (const [field, range] of Object.entries(soilRanges) as Array<[keyof typeof soilRanges, (typeof soilRanges)[keyof typeof soilRanges]]>) {
    const value = input[field];

    if (typeof value !== "number" || !Number.isFinite(value)) {
      return `${range.label} must be a valid number.`;
    }

    if (value < range.min || value > range.max) {
      return `${range.label} must be between ${range.min} and ${range.max}.`;
    }
  }

  if (typeof input.location !== "string" || input.location.trim().length < 2) {
    return "Enter a valid farm location.";
  }

  return "";
}
