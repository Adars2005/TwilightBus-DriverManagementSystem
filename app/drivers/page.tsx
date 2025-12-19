"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { supabase } from "@/lib/supabase";
import { Plus, User, CreditCard } from "lucide-react";

export default function DriversPage() {
    const [drivers, setDrivers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newDriver, setNewDriver] = useState({ name: "", payment_preference: "BOTH" });

    useEffect(() => {
        fetchDrivers();
    }, []);

    async function fetchDrivers() {
        setLoading(true);
        const { data, error } = await supabase.from('drivers').select('*').order('created_at', { ascending: false });
        if (error) console.error(error);
        else setDrivers(data || []);
        setLoading(false);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const { data, error } = await supabase.from('drivers').insert([newDriver]).select();
        if (error) alert(error.message);
        else {
            setDrivers([data[0], ...drivers]);
            setIsModalOpen(false);
            setNewDriver({ name: "", payment_preference: "BOTH" });
        }
    }

    return (
        <div className="flex min-h-screen">
            <Navbar />
            <main className="flex-1 md:ml-64 p-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Drivers</h1>
                        <p className="text-gray-500">Manage your driver list and their payment preferences</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
                    >
                        <Plus size={20} />
                        <span>Add Driver</span>
                    </button>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">ID</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Name</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Payment Preference</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Created</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">Loading drivers...</td></tr>
                            ) : drivers.length === 0 ? (
                                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">No drivers found.</td></tr>
                            ) : (
                                drivers.map((driver) => (
                                    <tr key={driver.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-500 font-mono">{driver.id.slice(0, 8)}...</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 bg-blue-100 text-primary rounded-full flex items-center justify-center">
                                                    <User size={16} />
                                                </div>
                                                <span className="font-medium text-gray-900">{driver.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${driver.payment_preference === 'BATTA_ONLY' ? 'bg-orange-100 text-orange-700' :
                                                driver.payment_preference === 'SALARY_ONLY' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-green-100 text-green-700'
                                                }`}>
                                                {driver.payment_preference}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(driver.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {isModalOpen && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl p-8 w-full max-w-md">
                            <h2 className="text-2xl font-bold mb-6">Add New Driver</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={newDriver.name}
                                        onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="Enter driver name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Payment Preference</label>
                                    <select
                                        value={newDriver.payment_preference}
                                        onChange={(e) => setNewDriver({ ...newDriver, payment_preference: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                    >
                                        <option value="BOTH">BOTH (Batta + Salary)</option>
                                        <option value="BATTA_ONLY">BATTA_ONLY (Weekly)</option>
                                        <option value="SALARY_ONLY">SALARY_ONLY (Monthly)</option>
                                    </select>
                                    <p className="mt-2 text-xs text-gray-500">
                                        * BATTA_ONLY pays everything weekly. SALARY_ONLY pays everything monthly.
                                    </p>
                                </div>
                                <div className="flex space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition"
                                    >
                                        Create Driver
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
