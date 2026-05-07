import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { normalizeCompany, determineLevel } from '@/lib/leveling';

export async function POST(req: Request) {
  try {
    const { company, title, baseSalary, bonus, stock } = await req.json();
    
    if (!company || !title) {
      return NextResponse.json({ error: 'Company and Title are required' }, { status: 400 });
    }

    const normalizedCompany = normalizeCompany(company);
    const level = determineLevel(title);
    
    // Fetch peers
    const peers = await prisma.salary.findMany({
      where: { company: normalizedCompany, level },
      select: { baseSalary: true, bonus: true, stock: true, totalCompensation: true }
    });

    if (peers.length < 5) {
      return NextResponse.json({
        success: false,
        message: 'Not enough data points to compute precise percentiles for this level.'
      });
    }

    const getPercentile = (val: number, arr: number[]) => {
      arr.sort((a, b) => a - b);
      const countBelow = arr.filter(v => v < val).length;
      return (countBelow / arr.length) * 100;
    };

    const basePercentile = getPercentile(baseSalary, peers.map(p => p.baseSalary));
    const bonusPercentile = getPercentile(bonus, peers.map(p => p.bonus));
    const stockPercentile = getPercentile(stock, peers.map(p => p.stock));
    
    const computedTC = baseSalary + bonus + stock;
    const tcPercentile = getPercentile(computedTC, peers.map(p => p.totalCompensation));

    // Construct Negotiation Advice
    let advice = '';
    const lowestPercentile = Math.min(basePercentile, bonusPercentile, stockPercentile);
    
    if (lowestPercentile === stockPercentile && stockPercentile < 50) {
      advice = 'Your Equity (Stock/RSU) is lagging behind peers. Focus your negotiation on a larger initial grant or sign-on bonus to offset the gap.';
    } else if (lowestPercentile === basePercentile && basePercentile < 50) {
      advice = 'Your Base Salary is below the median for this level. Push for a base salary adjustment, as it compounds over time with annual refreshes.';
    } else if (tcPercentile > 75) {
      advice = 'You have a highly competitive offer in the top quartile. Further negotiation might have diminishing returns, but you can try for a sign-on bonus.';
    } else {
      advice = 'Your offer is well-balanced around the median. If you have competing offers, try to anchor against your highest component.';
    }

    // Also calculate the 90th percentile values so they have a target
    const getP90 = (arr: number[]) => {
      arr.sort((a, b) => a - b);
      return arr[Math.floor(arr.length * 0.9)];
    };

    return NextResponse.json({
      success: true,
      data: {
        level,
        company: normalizedCompany,
        peerCount: peers.length,
        percentiles: {
          base: basePercentile.toFixed(1),
          bonus: bonusPercentile.toFixed(1),
          stock: stockPercentile.toFixed(1),
          total: tcPercentile.toFixed(1),
        },
        targets: {
          p90Base: getP90(peers.map(p => p.baseSalary)),
          p90Stock: getP90(peers.map(p => p.stock)),
          p90TC: getP90(peers.map(p => p.totalCompensation)),
        },
        advice
      }
    });
  } catch (error) {
    console.error('Error in negotiation endpoint:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
