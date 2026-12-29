import { prisma } from "../src/lib/prisma";

async function main() {
  const now = new Date();

  await prisma.article.upsert({
    where: { slug: "local-dev-welcome" },
    update: {},
    create: {
      title: "Welcome to the local Shrimp.News development site",
      slug: "local-dev-welcome",
      content:
        "This sample article is stored only in the local Docker development database.",
      excerpt:
        "A local-only sample story seeded for development and route checks.",
      mainCategory: "india",
      category: "Shrimp Farming",
      isPublished: true,
      isFeatured: true,
      isPopular: false,
      publishedAt: now,
    },
  });

  await prisma.tickerItem.upsert({
    where: { id: "local-dev-market-sample" },
    update: {},
    create: {
      id: "local-dev-market-sample",
      label: "Local development sample",
      value: "Demo only",
      type: "market",
      price: 0,
      currency: "INR",
      unit: "kg",
      direction: "neutral",
      isActive: true,
    },
  });

  console.log("Local-only Shrimp.News demo data is ready.");
}

main()
  .catch((error: unknown) => {
    console.error("Unable to seed the local Shrimp.News database.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
