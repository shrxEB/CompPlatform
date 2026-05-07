import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { normalizeCompany } from "@/lib/leveling";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ company: string }> }
) {
  try {
    // 🔹 Normalize input
    const { company: rawCompany } = await params;
    const company = normalizeCompany(rawCompany);

    // 🔹 Fetch all salaries
    const salaries = await prisma.salary.findMany({
      where: {
        company,
      },
      orderBy: {
        totalCompensation: "desc",
      },
    });

    if (salaries.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
        median: 0,
        levelDistribution: {},
      });
    }

    // 🧠 MEDIAN CALCULATION
    const sorted = [...salaries].sort(
      (a, b) => a.totalCompensation - b.totalCompensation
    );

    const mid = Math.floor(sorted.length / 2);

    const median =
      sorted.length % 2 !== 0
        ? sorted[mid].totalCompensation
        : (sorted[mid - 1].totalCompensation +
            sorted[mid].totalCompensation) /
          2;

    // 🧠 LEVEL DISTRIBUTION
    const levelDistribution: Record<string, number> = {};

    for (const s of salaries) {
      levelDistribution[s.level] =
        (levelDistribution[s.level] || 0) + 1;
    }

    return NextResponse.json({
      success: true,
      count: salaries.length,
      median,
      levelDistribution,
      data: salaries,
    });
  } catch (error) {
    console.error("Error fetching company data:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}