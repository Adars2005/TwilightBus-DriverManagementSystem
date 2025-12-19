"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { supabase } from "@/lib/supabase";
import { DollarSign, Clock, CheckCircle, AlertCircle } from "lucide-react";

export default function Dashboard() {
    const [stats, setStats] = useState({
        pendingBatta: 0,
        pendingSalary: 0,
        totalSettled: 0,
        activeDrivers: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchStats() {
            try {
                const { data: earnings, error } = await supabase
                    .from('trip_earnings')
                    .select('batta_amount, salary_amount, batta_settled, salary_settled');

                if (error) throw error;

                let pendingB = 0;
                let pendingS = 0;

                earnings?.forEach(e => {
                    if (!e.batta_settled) pendingB += Number(e.batta_amount);
                    if (!e.salary_settled) pendingS += Number(e.salary_amount);
                });

                const { data: settlements, error: sError } = await supabase
                    .from('settlements')
                    .select('total_amount');

                if (sError) throw sError;
                let totalS = settlements?.reduce((acc, curr) => acc + Number(curr.total_amount), 0) || 0;

                const { count, error: dError } = await supabase
                    .from('drivers')
                    .select('*', { count: 'exact', head: true });

                setStats({
                    pendingBatta: pendingB,
                    pendingSalary: pendingS,
                    totalSettled: totalS,
                    activeDrivers: count || 0
                });
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        fetchStats();
    }, []);

    return (
        <div className="flex min-h-screen">
            <Navbar />
            <main className="flex-1 md:ml-64 p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Payments Dashboard</h1>
                    <p className="text-gray-500">Overview of driver earnings and settlements</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <StatCard
                        title="Pending Batta"
                        value={`₹${stats.pendingBatta}`}
                        icon={<Clock className="text-orange-500" />}
                        description="Weekly settlements due"
                    />
                    <StatCard
                        title="Pending Salary"
                        value={`₹${stats.pendingSalary}`}
                        icon={<AlertCircle className="text-blue-500" />}
                        description="Monthly settlements due"
                    />
                    <StatCard
                        title="Total Settled"
                        value={`₹${stats.totalSettled}`}
                        icon={<CheckCircle className="text-green-500" />}
                        description="All time paid"
                    />
                    <StatCard
                        title="Drivers"
                        value={stats.activeDrivers.toString()}
                        icon={<DollarSign className="text-purple-500" />}
                        description="Total registered"
                    />
                </div>

                <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">Getting Started</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition">
                            <h3 className="font-bold text-primary mb-1">1. Add Drivers</h3>
                            <p className="text-sm text-gray-500">Register drivers and set their payment preferences.</p>
                        </div>
                        <div className="p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition">
                            <h3 className="font-bold text-primary mb-1">2. Configure Routes</h3>
                            <p className="text-sm text-gray-500">Define route-specific Batta and Salary rates.</p>
                        </div>
                        <div className="p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition">
                            <h3 className="font-bold text-primary mb-1">3. Record Trips</h3>
                            <p className="text-sm text-gray-500">Earnings are automatically split based on preferences.</p>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}

function StatCard({ title, value, icon, description }: any) {
    return (
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-500">{title}</span>
                {icon}
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
            <p className="text-xs text-gray-400">{description}</p>
        </div>
    );
}
