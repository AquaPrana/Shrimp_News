import type { Metadata } from "next";
import { EventsPageClient } from "@/components/events/events-page-client";
import { getEvents } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Shrimp & Seafood Industry Events | Shrimp.News",
  description:
    "Explore upcoming shrimp and seafood expos, conferences, summits, workshops, and networking events in India and around the world.",
};

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const events = await getEvents();
  return <EventsPageClient events={events} />;
}
