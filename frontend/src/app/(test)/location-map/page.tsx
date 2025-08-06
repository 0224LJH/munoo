"use client";

import { useSearchParams } from "next/navigation";
import ProgramDetailMap from "@/components/organisms/program-detail-map";

export default function ProgramLocationMapModal() {
  const searchParams = useSearchParams();
  const lat = parseFloat(searchParams.get("lat") || "37.5665");
  const lng = parseFloat(searchParams.get("lng") || "126.978");
  const hall = searchParams.get("hall") || "세종문화회관";

  return <ProgramDetailMap hall={hall} lat={lat} lng={lng} />;
}
