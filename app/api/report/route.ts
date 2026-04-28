import { NextRequest, NextResponse } from "next/server";
import { getRecommendation, type SoilInput } from "@/lib/agri-engine";
import { validateSoilInput } from "@/lib/validation";

function escapePdfText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function makePdf(lines: string[]) {
  const content = [
    "BT",
    "/F1 18 Tf",
    "50 780 Td",
    "(AgriSmart Farm Report) Tj",
    "/F1 11 Tf",
    "0 -34 Td",
    ...lines.flatMap((line) => [`(${escapePdfText(line)}) Tj`, "0 -18 Td"]),
    "ET"
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];

  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf);
}

export async function POST(request: NextRequest) {
  const input = (await request.json()) as Partial<SoilInput>;
  const validationError = validateSoilInput(input);

  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const recommendation = getRecommendation(input as SoilInput);
  const pdf = makePdf([
    `Location: ${input.location}`,
    `NPK: ${input.nitrogen}-${input.phosphorus}-${input.potassium}`,
    `pH: ${input.ph}`,
    `Weather: ${input.temperature}C, ${input.humidity}% humidity, ${input.rainfall} mm rainfall`,
    `Recommended crop: ${recommendation.crop}`,
    `Confidence: ${recommendation.confidence}%`,
    `Yield estimate: ${recommendation.yieldEstimate}`,
    `Profitability: ${recommendation.profitability}`,
    `Market: ${recommendation.market.predictedPrice}`,
    `Fertilizer: ${recommendation.fertilizer.primary}`,
    `Advisory: ${recommendation.weather.irrigation}`
  ]);

  return new NextResponse(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=\"agrismart-report.pdf\""
    }
  });
}
