"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, MapPin, Building2, Briefcase, Award, Calculator } from "lucide-react";
import { calculateTCOL } from "@/lib/tcol";

interface SalaryData {
  id: string;
  company: string;
  role: string;
  level: string;
  location: string | null;
  experienceYears: number | null;
  baseSalary: number;
  bonus: number;
  stock: number;
  totalCompensation: number;
  confidenceScore: number | null;
  createdAt: string;
}

export default function SalariesPage() {
  const [salaries, setSalaries] = useState<SalaryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTCOL, setShowTCOL] = useState(false);
  
  // Filters
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [level, setLevel] = useState("");
  const [location, setLocation] = useState("");

  useEffect(() => {
    const fetchSalaries = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (company) params.append("company", company);
        if (role) params.append("role", role);
        if (level) params.append("level", level);
        if (location) params.append("location", location);
        
        const res = await fetch(`/api/salaries?${params.toString()}`);
        const json = await res.json();
        if (json.success) {
          setSalaries(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch salaries", error);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchSalaries();
    }, 300); // Debounce
    return () => clearTimeout(timer);
  }, [company, role, level, location]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col space-y-4 md:flex-row md:items-end md:justify-between md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Compensation Data</h1>
          <p className="text-slate-400 mt-2">Explore verified salaries across top tech companies.</p>
        </div>
        
        <div className="flex items-center space-x-3 bg-slate-900/60 p-3 rounded-lg border border-slate-800/60 backdrop-blur-sm">
          <div className="flex items-center space-x-2">
            <Calculator className="h-4 w-4 text-indigo-400" />
            <span className="text-sm font-medium text-slate-200">True Purchasing Power (TCOL)</span>
          </div>
          <button
            onClick={() => setShowTCOL(!showTCOL)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950 ${
              showTCOL ? 'bg-indigo-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                showTCOL ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      <Card className="bg-slate-900/40 border-slate-800/60 backdrop-blur-xl">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg font-medium text-slate-200">Filter Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Company..."
                className="pl-9 bg-slate-950/50"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>
            <div className="relative">
              <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Role..."
                className="pl-9 bg-slate-950/50"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              />
            </div>
            <div className="relative">
              <Award className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Level (e.g. L5)..."
                className="pl-9 bg-slate-950/50"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <Input
                placeholder="Location..."
                className="pl-9 bg-slate-950/50"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-slate-800/60 bg-slate-900/40 backdrop-blur-xl shadow-2xl">
        <Table>
          <TableHeader className="bg-slate-950/50">
            <TableRow>
              <TableHead className="w-[200px]">Company</TableHead>
              <TableHead>Role & Level</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">Base</TableHead>
              <TableHead className="text-right">Stock/yr</TableHead>
              <TableHead className="text-right">Bonus</TableHead>
              <TableHead className="text-right font-bold text-indigo-400">
                {showTCOL ? "TCOL Adjusted Comp" : "Total Comp"}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-slate-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
                    Loading salaries...
                  </div>
                </TableCell>
              </TableRow>
            ) : salaries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-32 text-center text-slate-500">
                  No salaries found matching your criteria.
                </TableCell>
              </TableRow>
            ) : (
              salaries.map((salary) => (
                <TableRow key={salary.id} className="group transition-colors hover:bg-slate-800/40">
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 font-bold text-xs border border-indigo-500/20">
                        {salary.company.charAt(0).toUpperCase()}
                      </div>
                      <span className="capitalize">{salary.company}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-200">{salary.role}</span>
                      <span className="text-xs text-slate-500 font-mono">{salary.level}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-slate-400">{salary.location || 'Remote'}</TableCell>
                  <TableCell className="text-right text-slate-300">
                    <span className={showTCOL ? "opacity-30 line-through" : ""}>
                      {formatCurrency(salary.baseSalary)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-slate-300">
                    <span className={showTCOL ? "opacity-30 line-through" : ""}>
                      {formatCurrency(salary.stock)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-slate-300">
                    <span className={showTCOL ? "opacity-30 line-through" : ""}>
                      {formatCurrency(salary.bonus)}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-bold text-indigo-400 bg-indigo-500/5 group-hover:bg-indigo-500/10 transition-colors">
                    {showTCOL ? (
                      <div className="flex flex-col items-end">
                        <span>{formatCurrency(calculateTCOL(salary.totalCompensation, salary.location))}</span>
                        <span className="text-[10px] text-indigo-400/60 font-normal">Adjusted for Tax & COL</span>
                      </div>
                    ) : (
                      formatCurrency(salary.totalCompensation)
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
