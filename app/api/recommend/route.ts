import { NextResponse } from "next/server";
import { getRecommendation, type SoilInput } from "@/lib/agri-engine";

export async function POST(request: Request) {
  const input = (await request.json()) as SoilInput;
  return NextResponse.json(getRecommendation(input));
}
