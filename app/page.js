import { Suspense } from "react";
import LandingClient from "@/components/LandingClient";

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <LandingClient />
    </Suspense>
  );
}
