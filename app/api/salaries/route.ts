import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

const ALLOWED_SORT_FIELDS = ["totalCompensation", "baseSalary", "createdAt"];

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // 🔍 Filters
    const company = searchParams.get("company");
    const level = searchParams.get("level");
    const role = searchParams.get("role");
    const location = searchParams.get("location");

    // 📄 Pagination
    const limit = Math.min(
      parseInt(searchParams.get("limit") || "50", 10),
      100
    );

    // 🔽 Sorting
    const sortField = searchParams.get("sortField") || "totalCompensation";
    const sortOrder =
      searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

    // 🧠 Validate sort field
    const safeSortField = ALLOWED_SORT_FIELDS.includes(sortField)
      ? sortField
      : "totalCompensation";

    // 🧠 Build filters
    const where: Prisma.SalaryWhereInput = {};

    if (company) {
      where.company = {
        contains: company.toLowerCase(),
      };
    }

    if (level) {
      where.level = level.toUpperCase();
    }

    if (role) {
      where.role = {
        contains: role,
        mode: "insensitive",
      };
    }

    if (location) {
      where.location = {
        contains: location,
        mode: "insensitive",
      };
    }

    // 📊 Query
    const salaries = await prisma.salary.findMany({
      where,
      orderBy: {
        [safeSortField]: sortOrder,
      },
      take: limit,
    });

    return NextResponse.json({
      success: true,
      count: salaries.length,
      data: salaries,
    });
  } catch (error) {
    console.error("Error fetching salaries:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}