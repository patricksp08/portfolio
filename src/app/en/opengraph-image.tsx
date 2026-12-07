import { ImageResponse } from "next/og";

import { OgCard } from "@/components/og-card";
import { getPageModel } from "@/lib/load-knowledge";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function EnglishOpenGraphImage() {
  const model = await getPageModel("en");
  return new ImageResponse(
    <OgCard name={model.name} role={model.role} location={model.location} />,
    { ...size },
  );
}
