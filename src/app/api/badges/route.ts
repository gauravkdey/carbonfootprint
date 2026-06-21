import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const allBadges = await prisma.badge.findMany({
      orderBy: { tier: "asc" },
    });

    const userBadges = await prisma.userBadge.findMany({
      where: { userId: session.user.id },
      include: { badge: true },
    });

    const earnedIds = new Set(userBadges.map((ub) => ub.badgeId));

    const badges = allBadges.map((badge) => ({
      ...badge,
      earned: earnedIds.has(badge.id),
      earnedAt: userBadges.find((ub) => ub.badgeId === badge.id)?.earnedAt,
    }));

    return NextResponse.json(badges);
  } catch (error) {
    console.error("Get badges error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
