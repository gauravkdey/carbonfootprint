import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculatorInputSchema } from "@/lib/validators";
import { calculateEmission } from "@/lib/emission-factors";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = calculatorInputSchema.parse(body);

    const breakdown: Record<string, number> = {};
    let totalEmission = 0;

    for (const entry of validatedData.entries) {
      const result = calculateEmission(
        entry.category,
        entry.subCategory,
        entry.value
      );
      const categoryKey = entry.category;
      breakdown[categoryKey] = (breakdown[categoryKey] || 0) + result.emission;
      totalEmission += result.emission;
    }

    const calculation = await prisma.calculation.create({
      data: {
        userId: session.user.id,
        title: validatedData.title,
        totalEmission,
        breakdown,
        inputs: validatedData.entries as any,
      },
    });

    return NextResponse.json(calculation, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error },
        { status: 400 }
      );
    }
    console.error("Calculator error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const calculations = await prisma.calculation.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json(calculations);
  } catch (error) {
    console.error("Get calculations error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
