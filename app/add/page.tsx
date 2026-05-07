"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Building2, Briefcase, MapPin, DollarSign, Target, TrendingUp } from "lucide-react";

export default function AddSalaryPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    company: "",
    role: "",
    level: "",
    location: "",
    experienceYears: "",
    baseSalary: "",
    bonus: "",
    stock: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        company: formData.company,
        role: formData.role,
        level: formData.level || undefined,
        location: formData.location || undefined,
        experienceYears: formData.experienceYears ? Number(formData.experienceYears) : undefined,
        baseSalary: Number(formData.baseSalary),
        bonus: formData.bonus ? Number(formData.bonus) : 0,
        stock: formData.stock ? Number(formData.stock) : 0,
      };

      const res = await fetch("/api/ingest-salary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to submit salary data");
      }

      setSuccess(true);
      setFormData({
        company: "",
        role: "",
        level: "",
        location: "",
        experienceYears: "",
        baseSalary: "",
        bonus: "",
        stock: "",
      });
      
      // Reset success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
      
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Contribute Data</h1>
        <p className="text-slate-400">
          Help the community by anonymously sharing your compensation package.
        </p>
      </div>

      <Card className="bg-slate-900/40 border-slate-800/60 backdrop-blur-xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-xl">Salary Details</CardTitle>
          <CardDescription className="text-slate-400">
            All submissions are entirely anonymous.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-indigo-400" /> Company *
                </label>
                <Input
                  required
                  name="company"
                  placeholder="e.g. Google"
                  value={formData.company}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-indigo-400" /> Role *
                </label>
                <Input
                  required
                  name="role"
                  placeholder="e.g. Software Engineer"
                  value={formData.role}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <Target className="w-4 h-4 text-slate-500" /> Level
                </label>
                <Input
                  name="level"
                  placeholder="e.g. L5 or Senior"
                  value={formData.level}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" /> Location
                </label>
                <Input
                  name="location"
                  placeholder="e.g. San Francisco, CA"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Years of Experience</label>
                <Input
                  type="number"
                  name="experienceYears"
                  placeholder="e.g. 5"
                  min="0"
                  step="0.5"
                  value={formData.experienceYears}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-400" /> Base Salary *
                </label>
                <Input
                  required
                  type="number"
                  name="baseSalary"
                  placeholder="e.g. 150000"
                  min="0"
                  value={formData.baseSalary}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-400" /> Target Bonus / Yr
                </label>
                <Input
                  type="number"
                  name="bonus"
                  placeholder="e.g. 20000"
                  min="0"
                  value={formData.bonus}
                  onChange={handleChange}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-400" /> Stock Grant / Yr
                </label>
                <Input
                  type="number"
                  name="stock"
                  placeholder="e.g. 50000"
                  min="0"
                  value={formData.stock}
                  onChange={handleChange}
                />
              </div>
            </div>

            {error && (
              <div className="p-3 text-sm text-red-200 bg-red-900/30 border border-red-900/50 rounded-md">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3 text-sm text-green-200 bg-green-900/30 border border-green-900/50 rounded-md flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Successfully submitted your compensation data! Thank you.
              </div>
            )}

            <Button
              type="submit"
              disabled={loading || success}
              className="w-full h-12 text-md mt-4 shadow-xl shadow-indigo-500/10"
            >
              {loading ? "Submitting..." : "Submit Anonymously"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
