"use client";

import dynamic from "next/dynamic";

const FleetMap = dynamic(() => import("@/components/maps/fleet-map"), { ssr: false });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function FleetMapLoader(props: { locations: any[] }) {
  return <FleetMap locations={props.locations} />;
}
