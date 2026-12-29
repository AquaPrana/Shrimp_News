import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DistrictPageView } from "@/components/structure/district-views";
import { getDistrict } from "@/data/shrimp-structure";

type Props = { params: Promise<{ district: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const district = getDistrict((await params).district);
  if (!district) return {};
  return {
    title: `${district.te} | Shrimp.News`,
    alternates: {
      canonical: `/andhra-pradesh/${district.slug}/te`,
      languages: { en: `/andhra-pradesh/${district.slug}`, te: `/andhra-pradesh/${district.slug}/te` },
    },
  };
}

/** /andhra-pradesh/<district>/te — Telugu district page (prototype URL pattern). */
export default async function DistrictTeluguPage({ params }: Props) {
  const district = getDistrict((await params).district);
  if (!district) notFound();
  return <DistrictPageView district={district} language="te" articles={[]} />;
}
