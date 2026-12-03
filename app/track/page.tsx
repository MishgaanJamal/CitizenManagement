import { Suspense } from "react";
import TrackClient from "./TrackClient";

export default function TrackPage() {
  // useSearchParams (inside TrackClient) needs a Suspense boundary for static rendering.
  return (
    <Suspense fallback={null}>
      <TrackClient />
    </Suspense>
  );
}
