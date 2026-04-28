import { NextRequest, NextResponse } from "next/server";

type WeatherApiResponse = {
  location: {
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
  };
  current: {
    temp_c: number;
    humidity: number;
    precip_mm: number;
    condition: {
      text: string;
    };
  };
  forecast?: {
    forecastday: Array<{
      day: {
        daily_chance_of_rain: number;
        totalprecip_mm: number;
      };
    }>;
  };
};

export async function GET(request: NextRequest) {
  const key = process.env.WEATHERAPI_KEY;

  if (!key) {
    return NextResponse.json({ error: "Weather API key is missing." }, { status: 500 });
  }

  const { searchParams } = request.nextUrl;
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json({ error: "Location query is required." }, { status: 400 });
  }

  const url = new URL("https://api.weatherapi.com/v1/forecast.json");
  url.searchParams.set("key", key);
  url.searchParams.set("q", query);
  url.searchParams.set("days", "7");
  url.searchParams.set("aqi", "no");
  url.searchParams.set("alerts", "no");

  const response = await fetch(url, { next: { revalidate: 900 } });

  const payload = await response.json();

  if (!response.ok) {
    return NextResponse.json(
      { error: payload?.error?.message ?? "Unable to fetch weather for this location." },
      { status: response.status }
    );
  }

  const data = payload as WeatherApiResponse;
  const rainfall = data.forecast?.forecastday.reduce((sum, day) => sum + day.day.totalprecip_mm, 0) ?? data.current.precip_mm;
  const rainChance = Math.max(...(data.forecast?.forecastday.map((day) => day.day.daily_chance_of_rain) ?? [0]));

  return NextResponse.json({
    location: `${data.location.name}, ${data.location.region || data.location.country}`,
    temperature: Math.round(data.current.temp_c),
    humidity: data.current.humidity,
    rainfall: Math.round(rainfall),
    forecast: `${data.current.condition.text}, ${Math.round(data.current.temp_c)}C`,
    alert: rainChance >= 70 ? "Rainfall chance is high this week. Avoid fertilizer just before showers." : "No major rainfall warning from WeatherAPI.",
    irrigation: rainfall < 20 ? "Plan irrigation within 24-48 hours if soil is dry." : "Rainfall outlook can reduce irrigation needs."
  });
}
