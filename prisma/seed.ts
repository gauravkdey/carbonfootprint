import { PrismaClient, BadgeTier } from "@prisma/client";

const prisma = new PrismaClient();

const badges = [
  {
    name: "First Steps",
    description: "Log your first carbon footprint activity",
    icon: "🌱",
    tier: BadgeTier.BRONZE,
    criteria: { type: "activity_count", value: 1 },
  },
  {
    name: "Eco Tracker",
    description: "Log 10 carbon footprint activities",
    icon: "📅",
    tier: BadgeTier.BRONZE,
    criteria: { type: "activity_count", value: 10 },
  },
  {
    name: "Green Habit",
    description: "Maintain a 7-day activity logging streak",
    icon: "🔥",
    tier: BadgeTier.SILVER,
    criteria: { type: "streak", value: 7 },
  },
  {
    name: "Carbon Cutter",
    description: "Reduce your weekly emissions compared to previous week",
    icon: "✂️",
    tier: BadgeTier.SILVER,
    criteria: { type: "reduction", value: 10 },
  },
  {
    name: "Clean Power",
    description: "Log solar energy usage",
    icon: "☀️",
    tier: BadgeTier.SILVER,
    criteria: { type: "solar_log", value: 1 },
  },
  {
    name: "Transit Champion",
    description: "Log 15 public transport commutes",
    icon: "🚌",
    tier: BadgeTier.GOLD,
    criteria: { type: "public_transit_count", value: 15 },
  },
  {
    name: "Waste Warrior",
    description: "Log 10 waste activities with composting or recycling",
    icon: "♻️",
    tier: BadgeTier.GOLD,
    criteria: { type: "recycle_compost_count", value: 10 },
  },
  {
    name: "Climate Leader",
    description: "Complete 5 active carbon reduction goals",
    icon: "👑",
    tier: BadgeTier.PLATINUM,
    criteria: { type: "goals_completed", value: 5 },
  },
];

async function main() {
  console.log("Seeding badges...");
  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: {},
      create: {
        name: badge.name,
        description: badge.description,
        icon: badge.icon,
        tier: badge.tier,
        criteria: badge.criteria,
      },
    });
  }
  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
