import { ImageResponse } from "next/og";
import { renderHomeCoverGraphic } from "@/lib/card-generator/home-og-cover";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = "BornRare — Discover How Rare Your Birthday Is";

export default function OpenGraphImage() {
  return new ImageResponse(renderHomeCoverGraphic(), { ...size });
}
