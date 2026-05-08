import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { ingestSalarySchema } from '@/lib/validations';
import { resolveLevel, normalizeCompany } from '@/lib/leveling';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // Validate schema
    const parsed = ingestSalarySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid data format', details: parsed.error.format() },
        { status: 400 }
      );
    }
    
    const data = parsed.data;
    
    // Normalize and compute
    const normalizedCompany = normalizeCompany(data.company);
    const unifiedLevel = resolveLevel(data.level, data.role);
    
    // Strict requirement: TC = Base + Bonus + Stock
    const computedTC = data.baseSalary + data.bonus + data.stock;
    
    // Insert into DB
    const salary = await prisma.salary.create({
      data: {
        company: normalizedCompany,
        role: data.role.trim(),
        level: unifiedLevel,
        baseSalary: data.baseSalary,
        bonus: data.bonus,
        stock: data.stock,
        totalCompensation: computedTC,
        location: data.location || null,
        experienceYears: data.experienceYears || null,
      },
    });
    
    return NextResponse.json({ success: true, data: salary }, { status: 201 });
  } catch (error) {
    console.error('Error ingesting salary:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
