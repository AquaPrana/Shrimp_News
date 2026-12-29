import type { Metadata } from "next";
import { DistrictIndex } from "@/components/structure/district-views";
import { getAllPublishedArticles } from "@/lib/all-published-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Andhra Pradesh | Shrimp.News",
  description: "Statewide updates and district reporting for shrimp farmers.",
};

export default async function AndhraPradeshPage() {
  const articles = await getAllPublishedArticles();
  return <DistrictIndex articles={articles} />;
}
