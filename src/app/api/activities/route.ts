import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { activitySchema } from "@/lib/validators";
import { calculateEmission } from "@/lib/emission-factors";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = activitySchema.parse(body);

    const result = calculateEmission(
      validatedData.category,
      validatedData.subCategory,
      validatedData.value
    );

    const activity = await prisma.activity.create({
      data: {
        userId: session.user.id,
        category: validatedData.category,
        subCategory: validatedData.subCategory,
        value: validatedData.value,
        unit: result.unit,
        emission: result.emission,
        date: new Date(validatedData.date),
        notes: validatedData.notes,
      },
    });

    // Update active goals for this category
    await prisma.goal.updateMany({
      where: {
        userId: session.user.id,
        status: "ACTIVE",
        OR: [
          { category: validatedData.category },
          { category: null },
        ],
      },
      data: {
        currentEmission: { increment: result.emission },
      },
    });

    return NextResponse.json(activity, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error },
        { status: 400 }
      );
    }
    console.error("Activity creation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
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

    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: Record<string, unknown> = { userId: session.user.id };
    if (category) where.category = category;
    if (startDate || endDate) {
      where.date = {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) }),
      };
    }

    const activities = await prisma.activity.findMany({
      where,
      orderBy: { date: "desc" },
      take: limit,
    });

    return NextResponse.json(activities);
  } catch (error) {
    console.error("Get activities error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    await prisma.activity.deleteMany({
      where: { id, userId: session.user.id },
    });

    return NextResponse.json({ message: "Activity deleted" });
  } catch (error) {
    console.error("Delete activity error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
