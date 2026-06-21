import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateRecommendations } from "@/lib/gemini";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Gather user data for context
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const activities = await prisma.activity.findMany({
      where: {
        userId: session.user.id,
        date: { gte: monthStart },
      },
      orderBy: { date: "desc" },
    });

    const categoryBreakdown: Record<string, number> = {};
    let totalEmissions = 0;
    activities.forEach((a) => {
      categoryBreakdown[a.category] =
        (categoryBreakdown[a.category] || 0) + a.emission;
      totalEmissions += a.emission;
    });

    const activeGoals = await prisma.goal.findMany({
      where: { userId: session.user.id, status: "ACTIVE" },
    });

    const aiResponse = await generateRecommendations({
      totalEmissions,
      categoryBreakdown,
      recentActivities: activities.slice(0, 10).map((a) => ({
        category: a.category,
        subCategory: a.subCategory,
        emission: a.emission,
        date: a.date.toISOString().split("T")[0],
      })),
      activeGoals: activeGoals.map((g) => ({
        title: g.title,
        targetEmission: g.targetEmission,
        currentEmission: g.currentEmission,
      })),
    });

    // Try to parse AI response as JSON array
    let recommendations;
    try {
      const cleaned = aiResponse.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      recommendations = JSON.parse(cleaned);
    } catch {
      // If parsing fails, create a single recommendation from the text
      recommendations = [
        {
          title: "AI Sustainability Tips",
          explanation: aiResponse,
          impact: "MEDIUM",
          category: "OTHER",
        },
      ];
    }

    // Save recommendations to DB
    const userId = session.user.id as string;
    const savedRecs = await Promise.all(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recommendations.slice(0, 5).map((rec: any) =>
        prisma.recommendation.create({
          data: {
            userId,
            content: rec.explanation || rec.title,
            category: ["TRANSPORT", "ENERGY", "FOOD", "WASTE"].includes(
              rec.category
            )
              ? rec.category
              : "OTHER",
            impact: ["LOW", "MEDIUM", "HIGH"].includes(rec.impact)
              ? rec.impact
              : "MEDIUM",
          },
        })
      )
    );

    return NextResponse.json(savedRecs, { status: 201 });
  } catch (error) {
    console.error("AI recommendations error:", error);
    return NextResponse.json(
      { error: "Failed to generate recommendations" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const status = request.nextUrl.searchParams.get("status");

    const where: Record<string, unknown> = { userId: session.user.id };
    if (status) where.status = status;

    const recommendations = await prisma.recommendation.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json(recommendations);
  } catch (error) {
    console.error("Get recommendations error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const id = request.nextUrl.searchParams.get("id");
    const body = await request.json();

    if (!id || !body.status) {
      return NextResponse.json(
        { error: "ID and status are required" },
        { status: 400 }
      );
    }

    await prisma.recommendation.updateMany({
      where: { id, userId: session.user.id },
      data: { status: body.status },
    });

    return NextResponse.json({ message: "Updated" });
  } catch (error) {
    console.error("Update recommendation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
