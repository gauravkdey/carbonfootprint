import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get("period") || "month";

    const now = new Date();
    let startDate: Date;

    switch (period) {
      case "week":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "month":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "year":
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get activities in range
    const activities = await prisma.activity.findMany({
      where: {
        userId: session.user.id,
        date: { gte: startDate, lte: now },
      },
      orderBy: { date: "asc" },
    });

    // Category breakdown
    const categoryBreakdown: Record<string, number> = {};
    let totalEmissions = 0;

    activities.forEach((a) => {
      categoryBreakdown[a.category] =
        (categoryBreakdown[a.category] || 0) + a.emission;
      totalEmissions += a.emission;
    });

    // Daily trend
    const dailyMap: Record<string, number> = {};
    activities.forEach((a) => {
      const dateKey = a.date.toISOString().split("T")[0];
      dailyMap[dateKey] = (dailyMap[dateKey] || 0) + a.emission;
    });

    const dailyTrend = Object.entries(dailyMap)
      .map(([date, emission]) => ({ date, emission }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Monthly comparison (last 6 months)
    const monthlyComparison = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const monthActivities = await prisma.activity.findMany({
        where: {
          userId: session.user.id,
          date: { gte: monthStart, lte: monthEnd },
        },
      });
      const monthEmission = monthActivities.reduce(
        (sum, a) => sum + a.emission,
        0
      );
      monthlyComparison.push({
        month: monthStart.toLocaleString("default", {
          month: "short",
          year: "numeric",
        }),
        emission: monthEmission,
      });
    }

    // Streak calculation
    let streakDays = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
      const dateStr = checkDate.toISOString().split("T")[0];
      if (dailyMap[dateStr] !== undefined) {
        streakDays++;
      } else if (i > 0) {
        break;
      }
    }

    // Weekly stats for dashboard
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const prevWeekStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const weekActivities = activities.filter((a) => a.date >= weekStart);
    const weeklyEmission = weekActivities.reduce(
      (sum, a) => sum + a.emission,
      0
    );

    const prevWeekActivities = await prisma.activity.findMany({
      where: {
        userId: session.user.id,
        date: { gte: prevWeekStart, lt: weekStart },
      },
    });
    const prevWeeklyEmission = prevWeekActivities.reduce(
      (sum, a) => sum + a.emission,
      0
    );

    const weeklyChange =
      prevWeeklyEmission > 0
        ? ((weeklyEmission - prevWeeklyEmission) / prevWeeklyEmission) * 100
        : 0;

    // Get counts
    const activeGoals = await prisma.goal.count({
      where: { userId: session.user.id, status: "ACTIVE" },
    });

    const badgesEarned = await prisma.userBadge.count({
      where: { userId: session.user.id },
    });

    return NextResponse.json({
      totalEmissions,
      categoryBreakdown,
      dailyTrend,
      monthlyComparison,
      streakDays,
      totalActivities: activities.length,
      weeklyEmission,
      weeklyChange,
      monthlyEmission: totalEmissions,
      activeGoals,
      badgesEarned,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
