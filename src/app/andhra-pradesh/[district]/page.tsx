import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DistrictPageView } from "@/components/structure/district-views";
import { getDistrict } from "@/data/shrimp-structure";
import { getAllPublishedArticles } from "@/lib/all-published-articles";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = { params: Promise<{ district: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const district = getDistrict((await params).district);
  if (!district) return {};
  return {
    title: `${district.name} | Shrimp.News`,
    alternates: {
      canonical: `/andhra-pradesh/${district.slug}`,
      languages: { en: `/andhra-pradesh/${district.slug}`, te: `/andhra-pradesh/${district.slug}/te` },
    },
  };
}

/** /andhra-pradesh/<district> — English district archive. */
export default async function DistrictPage({ params }: Props) {
  const district = getDistrict((await params).district);
  if (!district) notFound();
  const articles = await getAllPublishedArticles();
  return <DistrictPageView district={district} language="en" articles={articles} />;
}
