"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Scale, TrendingUp, DollarSign } from "lucide-react";

interface Offer {
  baseSalary: number;
  bonus: number;
  stock: number;
}

interface CompareResult {
  projectedOfferA_TC: number;
  projectedOfferB_TC: number;
  isABetter: boolean;
  absoluteDelta: number;
  percentageDiff: number;
  breakdown: {
    baseDelta: number;
    stockDelta: number;
  };
}

export default function ComparePage() {
  const [offerA, setOfferA] = useState<Offer>({ baseSalary: 150000, bonus: 15000, stock: 40000 });
  const [offerB, setOfferB] = useState<Offer>({ baseSalary: 140000, bonus: 20000, stock: 60000 });
  const [stockGrowthAssumption, setStockGrowthAssumption] = useState<number>(0);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCompare = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerA, offerB, stockGrowthAssumption }),
      });
      const json = await res.json();
      if (json.success) {
        setResult(json.data);
      }
    } catch (error) {
      console.error("Comparison failed", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-4 mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
          <Scale className="w-8 h-8 text-indigo-400" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-white">Compare Offers</h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg">
          Evaluate multiple compensation packages side-by-side. Model stock growth assumptions to see the true long-term value of your offers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Offer A */}
        <Card className="bg-slate-900/40 border-slate-800/60 backdrop-blur-xl">
          <CardHeader className="border-b border-slate-800/60 pb-6 mb-6">
            <CardTitle className="text-xl font-bold text-slate-200 flex items-center gap-2">
              <span className="bg-slate-800 text-slate-300 px-2.5 py-1 rounded-md text-sm">Offer A</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Base Salary
              </label>
              <Input
                type="number"
                value={offerA.baseSalary}
                onChange={(e) => setOfferA({ ...offerA, baseSalary: Number(e.target.value) })}
                className="font-mono text-lg"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Target Bonus
              </label>
              <Input
                type="number"
                value={offerA.bonus}
                onChange={(e) => setOfferA({ ...offerA, bonus: Number(e.target.value) })}
                className="font-mono text-lg"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Annual Stock Grant
              </label>
              <Input
                type="number"
                value={offerA.stock}
                onChange={(e) => setOfferA({ ...offerA, stock: Number(e.target.value) })}
                className="font-mono text-lg"
              />
            </div>
          </CardContent>
        </Card>

        {/* Offer B */}
        <Card className="bg-slate-900/40 border-slate-800/60 backdrop-blur-xl">
          <CardHeader className="border-b border-slate-800/60 pb-6 mb-6">
            <CardTitle className="text-xl font-bold text-slate-200 flex items-center gap-2">
              <span className="bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded-md text-sm">Offer B</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Base Salary
              </label>
              <Input
                type="number"
                value={offerB.baseSalary}
                onChange={(e) => setOfferB({ ...offerB, baseSalary: Number(e.target.value) })}
                className="font-mono text-lg"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <DollarSign className="w-4 h-4" /> Target Bonus
              </label>
              <Input
                type="number"
                value={offerB.bonus}
                onChange={(e) => setOfferB({ ...offerB, bonus: Number(e.target.value) })}
                className="font-mono text-lg"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Annual Stock Grant
              </label>
              <Input
                type="number"
                value={offerB.stock}
                onChange={(e) => setOfferB({ ...offerB, stock: Number(e.target.value) })}
                className="font-mono text-lg"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-4 py-8">
        <div className="w-full md:w-64 space-y-2">
          <label className="text-sm font-medium text-slate-400 text-center block">
            Stock Growth Assumption (%)
          </label>
          <Input
            type="number"
            value={stockGrowthAssumption}
            onChange={(e) => setStockGrowthAssumption(Number(e.target.value))}
            className="font-mono text-center"
          />
        </div>
        <Button 
          onClick={handleCompare} 
          disabled={loading}
          className="w-full md:w-auto h-12 px-8 text-lg mt-0 md:mt-6 shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all"
        >
          {loading ? "Calculating..." : "Run Comparison"}
        </Button>
      </div>

      {result && (
        <Card className="bg-gradient-to-br from-slate-900 to-slate-950 border-indigo-500/20 shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-500">
          <div className="absolute inset-0 bg-indigo-500/5 backdrop-blur-3xl" />
          <CardContent className="relative p-8 md:p-12">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-2">
                {result.isABetter ? "Offer A" : "Offer B"} is better
              </h2>
              <p className="text-xl text-slate-400">
                by <span className="text-indigo-400 font-bold font-mono">{formatCurrency(result.absoluteDelta)}</span> per year 
                ({result.percentageDiff.toFixed(1)}% difference)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800">
                <div className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">Offer A Projected TC</div>
                <div className="text-4xl font-bold font-mono text-slate-200">
                  {formatCurrency(result.projectedOfferA_TC)}
                </div>
              </div>
              <div className="bg-slate-900/80 rounded-2xl p-6 border border-slate-800">
                <div className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">Offer B Projected TC</div>
                <div className="text-4xl font-bold font-mono text-slate-200">
                  {formatCurrency(result.projectedOfferB_TC)}
                </div>
              </div>
            </div>

            <div className="mt-8 max-w-3xl mx-auto flex items-center justify-center gap-8 text-sm text-slate-500">
              <div>Base Diff: <span className="font-mono text-slate-300">{formatCurrency(Math.abs(result.breakdown.baseDelta))}</span></div>
              <div>Stock Diff: <span className="font-mono text-slate-300">{formatCurrency(Math.abs(result.breakdown.stockDelta))}</span></div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
