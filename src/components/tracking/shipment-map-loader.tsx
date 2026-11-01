"use client";

import dynamic from "next/dynamic";

const ShipmentMap = dynamic(() => import("@/components/tracking/shipment-map"), { ssr: false });

export function ShipmentMapLoader(props: {
  origin: string;
  destination: string;
  height?: number;
  interactive?: boolean;
}) {
  return <ShipmentMap {...props} />;
}
