"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { supabase } from "@/lib/supabase";
import { Plus, MapPin } from "lucide-react";

export default function RoutesPage() {
    const [routes, setRoutes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newRoute, setNewRoute] = useState({
        from_city: "",
        to_city: "",
        batta_per_trip: 0,
        salary_per_trip: 0
    });

    useEffect(() => {
        fetchRoutes();
    }, []);

    async function fetchRoutes() {
        setLoading(true);
        const { data, error } = await supabase.from('routes').select('*').order('created_at', { ascending: false });
        if (error) console.error(error);
        else setRoutes(data || []);
        setLoading(false);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const { data, error } = await supabase.from('routes').insert([newRoute]).select();
        if (error) alert(error.message);
        else {
            setRoutes([data[0], ...routes]);
            setIsModalOpen(false);
            setNewRoute({ from_city: "", to_city: "", batta_per_trip: 0, salary_per_trip: 0 });
        }
    }

    return (
        <div className="flex min-h-screen">
            <Navbar />
            <main className="flex-1 md:ml-64 p-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Routes</h1>
                        <p className="text-gray-500">Configure trip earnings for each route</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
                    >
                        <Plus size={20} />
                        <span>Add Route</span>
                    </button>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Route</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Batta / Trip</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Salary / Trip</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Total / Trip</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">Loading routes...</td></tr>
                            ) : routes.length === 0 ? (
                                <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">No routes found.</td></tr>
                            ) : (
                                routes.map((route) => (
                                    <tr key={route.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2">
                                                <MapPin size={16} className="text-gray-400" />
                                                <span className="font-medium text-gray-900">{route.from_city}</span>
                                                <span className="text-gray-400">→</span>
                                                <span className="font-medium text-gray-900">{route.to_city}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">₹{route.batta_per_trip}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">₹{route.salary_per_trip}</td>
                                        <td className="px-6 py-4 text-sm font-bold text-gray-900">
                                            ₹{Number(route.batta_per_trip) + Number(route.salary_per_trip)}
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
                            <h2 className="text-2xl font-bold mb-6">Add New Route</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">From City</label>
                                        <input
                                            type="text" required
                                            value={newRoute.from_city}
                                            onChange={(e) => setNewRoute({ ...newRoute, from_city: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                            placeholder="e.g. Hyderabad"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">To City</label>
                                        <input
                                            type="text" required
                                            value={newRoute.to_city}
                                            onChange={(e) => setNewRoute({ ...newRoute, to_city: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                            placeholder="e.g. Tirupathi"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Batta per Trip (₹)</label>
                                    <input
                                        type="number" required
                                        value={newRoute.batta_per_trip}
                                        onChange={(e) => setNewRoute({ ...newRoute, batta_per_trip: Number(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Salary per Trip (₹)</label>
                                    <input
                                        type="number" required
                                        value={newRoute.salary_per_trip}
                                        onChange={(e) => setNewRoute({ ...newRoute, salary_per_trip: Number(e.target.value) })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                    />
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
                                        Create Route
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
