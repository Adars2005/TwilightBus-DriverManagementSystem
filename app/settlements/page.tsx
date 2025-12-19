"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { supabase } from "@/lib/supabase";
import { Receipt, CheckCircle, Clock, Search } from "lucide-react";
import { clsx } from "clsx";

export default function SettlementsPage() {
    const [drivers, setDrivers] = useState<any[]>([]);
    const [selectedDriver, setSelectedDriver] = useState<string>("");
    const [pending, setPending] = useState({ weekly: 0, monthly: 0, items: [] });
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');

    useEffect(() => {
        fetchDrivers();
    }, []);

    async function fetchDrivers() {
        const { data } = await supabase.from('drivers').select('id, name');
        setDrivers(data || []);
        if (data && data.length > 0) {
            setSelectedDriver(data[0].id);
            fetchPending(data[0].id);
        }
    }

    async function fetchPending(driverId: string) {
        setLoading(true);
        const res = await fetch(`/api/settle?driver_id=${driverId}`);
        const data = await res.json();
        setPending(data);
        setLoading(false);
    }

    async function handleSettle() {
        if (!selectedDriver) return;
        if (confirm(`Settle ₹${activeTab === 'WEEKLY' ? pending.weekly : pending.monthly} for this driver?`)) {
            const res = await fetch('/api/settle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    driver_id: selectedDriver,
                    type: activeTab
                })
            });
            const result = await res.json();
            if (result.success) {
                alert("Settlement completed successfully!");
                fetchPending(selectedDriver);
            } else {
                alert(result.error);
            }
        }
    }

    return (
        <div className="flex min-h-screen">
            <Navbar />
            <main className="flex-1 md:ml-64 p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Settlement Module</h1>
                    <p className="text-gray-500">Review and process driver payments</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Select Driver</label>
                            <div className="relative">
                                <select
                                    value={selectedDriver}
                                    onChange={(e) => {
                                        setSelectedDriver(e.target.value);
                                        fetchPending(e.target.value);
                                    }}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary appearance-none"
                                >
                                    {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                                <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Unsettled Totals</h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
                                    <div>
                                        <p className="text-xs text-orange-600 font-bold uppercase">Weekly (Batta)</p>
                                        <p className="text-2xl font-bold text-orange-700">₹{pending.weekly}</p>
                                    </div>
                                    <Clock size={24} className="text-orange-300" />
                                </div>
                                <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                                    <div>
                                        <p className="text-xs text-blue-600 font-bold uppercase">Monthly (Salary)</p>
                                        <p className="text-2xl font-bold text-blue-700">₹{pending.monthly}</p>
                                    </div>
                                    <Receipt size={24} className="text-blue-300" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                            <div className="flex border-b border-gray-200">
                                <button
                                    onClick={() => setActiveTab('WEEKLY')}
                                    className={clsx(
                                        "flex-1 py-4 text-center font-bold text-sm transition-colors",
                                        activeTab === 'WEEKLY' ? "text-primary border-b-2 border-primary bg-blue-50/30" : "text-gray-500 hover:bg-gray-50"
                                    )}
                                >
                                    Weekly Settlement
                                </button>
                                <button
                                    onClick={() => setActiveTab('MONTHLY')}
                                    className={clsx(
                                        "flex-1 py-4 text-center font-bold text-sm transition-colors",
                                        activeTab === 'MONTHLY' ? "text-primary border-b-2 border-primary bg-blue-50/30" : "text-gray-500 hover:bg-gray-50"
                                    )}
                                >
                                    Monthly Settlement
                                </button>
                            </div>

                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="font-bold text-gray-800">
                                        {activeTab === 'WEEKLY' ? 'Pending Batta Trips' : 'Pending Salary Trips'}
                                    </h3>
                                    <button
                                        onClick={handleSettle}
                                        disabled={activeTab === 'WEEKLY' ? pending.weekly === 0 : pending.monthly === 0}
                                        className="flex items-center space-x-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <CheckCircle size={20} />
                                        <span>Run {activeTab} Settlement</span>
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {loading ? (
                                        <p className="text-center py-8 text-gray-500">Loading trip details...</p>
                                    ) : pending.items.filter((i: any) => activeTab === 'WEEKLY' ? !i.batta_settled : !i.salary_settled).length === 0 ? (
                                        <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                            <p className="text-gray-400">Everything settled!</p>
                                        </div>
                                    ) : (
                                        pending.items
                                            .filter((i: any) => activeTab === 'WEEKLY' ? !i.batta_settled : !i.salary_settled)
                                            .map((item: any) => (
                                                <div key={item.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-lg hover:border-gray-200 transition">
                                                    <div>
                                                        <p className="text-xs font-mono text-gray-400">TRIP ID: {item.trip_id.slice(0, 8)}</p>
                                                        <p className="text-sm font-semibold text-gray-700">Trip Date: {new Date(item.created_at).toLocaleDateString()}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-lg font-bold text-gray-900">₹{activeTab === 'WEEKLY' ? item.batta_amount : item.salary_amount}</p>
                                                        <span className="text-[10px] uppercase font-bold text-gray-300">Unsettled</span>
                                                    </div>
                                                </div>
                                            ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
