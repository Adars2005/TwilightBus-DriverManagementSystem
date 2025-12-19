"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { supabase } from "@/lib/supabase";
import { History as HistoryIcon, User, Calendar, IndianRupee, ChevronRight, FileText } from "lucide-react";
import { clsx } from "clsx";

export default function HistoryPage() {
    const [settlements, setSettlements] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSettlement, setSelectedSettlement] = useState<any>(null);
    const [settlementDetails, setSettlementDetails] = useState<any[]>([]);
    const [detailLoading, setDetailLoading] = useState(false);

    useEffect(() => {
        fetchSettlements();
    }, []);

    async function fetchSettlements() {
        setLoading(true);
        const { data, error } = await supabase
            .from('settlements')
            .select('*, drivers(name)')
            .order('settlement_date', { ascending: false });

        if (error) console.error(error);
        else setSettlements(data || []);
        setLoading(false);
    }

    async function fetchDetails(settlement: any) {
        setSelectedSettlement(settlement);
        setDetailLoading(true);

        const { data, error } = await supabase
            .from('settlement_items')
            .select(`
        *,
        trip_earnings (
          *,
          trips (
            *,
            routes (*)
          )
        )
      `)
            .eq('settlement_id', settlement.id);

        if (error) console.error(error);
        else setSettlementDetails(data || []);
        setDetailLoading(false);
    }

    return (
        <div className="flex min-h-screen">
            <Navbar />
            <main className="flex-1 md:ml-64 p-8">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Settlement History</h1>
                    <p className="text-gray-500">View and audit past payment settlements</p>
                </header>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    {/* List of Settlements */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-fit">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">Driver</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600">Type</th>
                                    <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Amount</th>
                                    <th className="px-6 py-4 w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">Loading history...</td></tr>
                                ) : settlements.length === 0 ? (
                                    <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No settlements found.</td></tr>
                                ) : (
                                    settlements.map((s) => (
                                        <tr
                                            key={s.id}
                                            onClick={() => fetchDetails(s)}
                                            className={clsx(
                                                "cursor-pointer transition-colors",
                                                selectedSettlement?.id === s.id ? "bg-blue-50" : "hover:bg-gray-50"
                                            )}
                                        >
                                            <td className="px-6 py-4 text-sm text-gray-500 whitespace-nowrap">
                                                {new Date(s.settlement_date).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 font-medium text-gray-900">{s.drivers?.name}</td>
                                            <td className="px-6 py-4">
                                                <span className={clsx(
                                                    "px-2 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase",
                                                    s.settlement_type === 'WEEKLY' ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"
                                                )}>
                                                    {s.settlement_type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">
                                                ₹{s.total_amount}
                                            </td>
                                            <td className="px-6 py-4">
                                                <ChevronRight size={16} className="text-gray-300" />
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Details Side View */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm min-h-[400px]">
                        {!selectedSettlement ? (
                            <div className="h-full flex flex-col items-center justify-center p-12 text-center text-gray-400">
                                <FileText size={48} className="mb-4 opacity-20" />
                                <p>Select a settlement from the list to view its breakdown</p>
                            </div>
                        ) : (
                            <div className="p-8">
                                <div className="flex justify-between items-start mb-8">
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-800">Settlement Details</h2>
                                        <p className="text-sm text-gray-500 font-mono mt-1">ID: {selectedSettlement.id}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-500">Total Paid</p>
                                        <p className="text-3xl font-black text-primary">₹{selectedSettlement.total_amount}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-8">
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Driver</p>
                                        <div className="flex items-center space-x-2">
                                            <User size={14} className="text-gray-400" />
                                            <span className="font-semibold text-gray-700">{selectedSettlement.drivers?.name}</span>
                                        </div>
                                    </div>
                                    <div className="p-3 bg-gray-50 rounded-lg">
                                        <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Date</p>
                                        <div className="flex items-center space-x-2">
                                            <Calendar size={14} className="text-gray-400" />
                                            <span className="font-semibold text-gray-700">{new Date(selectedSettlement.settlement_date).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>

                                <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">Trips Included</h3>
                                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                                    {detailLoading ? (
                                        <p className="text-center py-4 text-gray-500">Loading trips...</p>
                                    ) : settlementDetails.map((item: any) => (
                                        <div key={item.id} className="p-4 border border-gray-100 rounded-lg bg-gray-50/50">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="text-xs font-bold text-gray-400 uppercase">Trip Date: {new Date(item.trip_earnings?.trips?.trip_date).toLocaleDateString()}</span>
                                                <span className="font-bold text-gray-900">₹{item.amount}</span>
                                            </div>
                                            <p className="text-sm text-gray-700">
                                                {item.trip_earnings?.trips?.routes?.from_city} → {item.trip_earnings?.trips?.routes?.to_city}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">Vehicle: {item.trip_earnings?.trips?.vehicle_number}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}
