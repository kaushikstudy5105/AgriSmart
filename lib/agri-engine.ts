export type SoilInput = {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  temperature: number;
  humidity: number;
  rainfall: number;
  location: string;
};

export type CropRecommendation = {
  crop: string;
  confidence: number;
  yieldEstimate: string;
  profitability: "High" | "Medium" | "Watch";
  explanation: string;
  alternatives: Array<{ crop: string; score: number; reason: string }>;
  fertilizer: {
    primary: string;
    organic: string;
    timing: string;
  };
  market: {
    predictedPrice: string;
    trend: string;
    mandi: string;
  };
  weather: {
    forecast: string;
    alert: string;
    irrigation: string;
  };
};

type CropProfile = {
  crop: string;
  n: [number, number];
  p: [number, number];
  k: [number, number];
  ph: [number, number];
  temp: [number, number];
  humidity: [number, number];
  rainfall: [number, number];
  yield: string;
  price: number;
  fertilizer: string;
  organic: string;
};

const cropProfiles: CropProfile[] = [
  {
    crop: "Rice",
    n: [60, 120],
    p: [30, 70],
    k: [30, 70],
    ph: [5.5, 7.2],
    temp: [22, 34],
    humidity: [70, 95],
    rainfall: [120, 300],
    yield: "4.2-5.6 t/ha",
    price: 2310,
    fertilizer: "Urea + DAP + MOP in split doses",
    organic: "Compost, green manure, and azolla where water is available"
  },
  {
    crop: "Wheat",
    n: [40, 100],
    p: [25, 60],
    k: [20, 55],
    ph: [6.0, 7.8],
    temp: [12, 26],
    humidity: [45, 75],
    rainfall: [35, 110],
    yield: "3.0-4.8 t/ha",
    price: 2425,
    fertilizer: "Urea + DAP before sowing and at crown root initiation",
    organic: "Farmyard manure and vermicompost before field preparation"
  },
  {
    crop: "Cotton",
    n: [50, 110],
    p: [25, 65],
    k: [40, 90],
    ph: [6.0, 8.0],
    temp: [24, 36],
    humidity: [45, 75],
    rainfall: [50, 120],
    yield: "1.8-2.8 t/ha",
    price: 7020,
    fertilizer: "NPK basal dose followed by nitrogen top dressing",
    organic: "Neem cake, compost, and biofertilizer seed treatment"
  },
  {
    crop: "Maize",
    n: [50, 120],
    p: [25, 65],
    k: [25, 70],
    ph: [5.8, 7.5],
    temp: [18, 32],
    humidity: [50, 85],
    rainfall: [50, 160],
    yield: "4.5-6.5 t/ha",
    price: 2225,
    fertilizer: "DAP at sowing with urea split at knee-high and tasseling",
    organic: "Compost plus azospirillum and phosphate-solubilizing bacteria"
  },
  {
    crop: "Chickpea",
    n: [15, 55],
    p: [35, 80],
    k: [20, 55],
    ph: [6.0, 8.0],
    temp: [18, 30],
    humidity: [35, 65],
    rainfall: [25, 90],
    yield: "1.4-2.2 t/ha",
    price: 5440,
    fertilizer: "Lower nitrogen, higher phosphorus, and sulphur where deficient",
    organic: "Rhizobium seed treatment and well-decomposed farmyard manure"
  }
];

function rangeScore(value: number, [min, max]: [number, number]) {
  if (value >= min && value <= max) return 100;
  const distance = value < min ? min - value : value - max;
  const tolerance = Math.max((max - min) * 0.9, 1);
  return Math.max(0, 100 - (distance / tolerance) * 100);
}

export function getRecommendation(input: SoilInput): CropRecommendation {
  const scored = cropProfiles
    .map((profile) => {
      const score =
        rangeScore(input.nitrogen, profile.n) * 0.16 +
        rangeScore(input.phosphorus, profile.p) * 0.12 +
        rangeScore(input.potassium, profile.k) * 0.12 +
        rangeScore(input.ph, profile.ph) * 0.18 +
        rangeScore(input.temperature, profile.temp) * 0.15 +
        rangeScore(input.humidity, profile.humidity) * 0.12 +
        rangeScore(input.rainfall, profile.rainfall) * 0.15;

      return { profile, score: Math.round(score) };
    })
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  const alternatives = scored.slice(1, 4).map(({ profile, score }) => ({
    crop: profile.crop,
    score,
    reason: `${profile.crop} also fits your pH, rainfall, and nutrient pattern.`
  }));

  const priceShift = Math.round((input.rainfall - 85) * 1.8 + (input.humidity - 60) * 2.1);
  const predicted = Math.max(best.profile.price + priceShift, Math.round(best.profile.price * 0.8));
  const lowMoisture = input.rainfall < best.profile.rainfall[0] || input.humidity < best.profile.humidity[0];
  const heavyRain = input.rainfall > best.profile.rainfall[1] * 0.85;

  return {
    crop: best.profile.crop,
    confidence: best.score,
    yieldEstimate: best.profile.yield,
    profitability: predicted > best.profile.price * 1.05 ? "High" : best.score < 68 ? "Watch" : "Medium",
    explanation: `${best.profile.crop} is the strongest match because your soil pH, rainfall, and temperature are close to its preferred growing range.`,
    alternatives,
    fertilizer: {
      primary: best.profile.fertilizer,
      organic: best.profile.organic,
      timing: "Apply basal nutrients before sowing, then split nitrogen after establishment and before flowering."
    },
    market: {
      predictedPrice: `Rs ${predicted.toLocaleString("en-IN")}/quintal`,
      trend: predicted >= best.profile.price ? "Likely firm over the next 7-30 days" : "Softening risk over the next 7-30 days",
      mandi: input.location ? `Nearest mandi view for ${input.location}` : "Add location to compare nearby mandi prices"
    },
    weather: {
      forecast: heavyRain ? "Rain likely in the coming week" : "Mixed dry and sunny windows expected",
      alert: heavyRain ? "Delay fertilizer application before heavy rainfall." : "No severe rainfall alert in the demo forecast.",
      irrigation: lowMoisture ? "Schedule light irrigation within 24-48 hours." : "Soil moisture looks adequate for now."
    }
  };
}
