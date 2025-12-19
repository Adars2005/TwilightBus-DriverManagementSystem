"use client";

import React, { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Plus, Calendar, Truck } from "lucide-react";

export default function TripsPage() {
    const [trips, setTrips] = useState<any[]>([]);
    const [drivers, setDrivers] = useState<any[]>([]);
    const [routes, setRoutes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTrip, setNewTrip] = useState({
        driver_id: "",
        from_city: "",
        to_city: "",
        vehicle_number: "",
        trip_date: new Date().toISOString().split('T')[0],
        batta_rate: 0,
        salary_rate: 0
    });

    // Supabase client state
    const [supabase, setSupabase] = useState<any>(null);

    // Initialize Supabase and load data
    useEffect(() => {
        import('@/lib/supabase').then(mod => {
            setSupabase(mod.supabase);
        });
    }, []);

    // Load all data once supabase is initialized
    useEffect(() => {
        if (supabase) {
            loadAll();
        }
    }, [supabase]);


    async function loadAll() {
        setLoading(true);
        try {
            const tRes = await fetch('/api/trips');
            const tData = await tRes.json();

            const { data: d } = await supabase.from('drivers').select('id, name');

            setTrips(tData || []);
            setDrivers(d || []);
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const res = await fetch('/api/trips', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTrip)
        });

        const result = await res.json();
        if (result.success) {
            loadAll();
            setIsModalOpen(false);
            setNewTrip({ ...newTrip, from_city: "", to_city: "", vehicle_number: "", batta_rate: 0, salary_rate: 0 });
        } else {
            alert(result.error);
        }
    }

    return (
        <div className="flex min-h-screen">
            <Navbar />
            <main className="flex-1 md:ml-64 p-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Trips</h1>
                        <p className="text-gray-500">Record and track completed trips</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
                    >
                        <Plus size={20} />
                        <span>Add Trip</span>
                    </button>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Date</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Driver</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Route</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Vehicle</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Earnings (B/S)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">Loading trips...</td></tr>
                            ) : trips.length === 0 ? (
                                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No trips found.</td></tr>
                            ) : (
                                trips.map((trip) => (
                                    <tr key={trip.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(trip.trip_date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{trip.drivers?.name}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {trip.routes?.from_city} → {trip.routes?.to_city}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 font-mono">{trip.vehicle_number}</td>
                                        <td className="px-6 py-4">
                                            <div className="text-xs">
                                                <span className="text-orange-600 font-bold">B: ₹{trip.trip_earnings[0]?.batta_amount}</span>
                                                <span className="mx-1 text-gray-300">|</span>
                                                <span className="text-blue-600 font-bold">S: ₹{trip.trip_earnings[0]?.salary_amount}</span>
                                            </div>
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
                            <h2 className="text-2xl font-bold mb-6">Add Completed Trip</h2>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Driver</label>
                                    <select
                                        required
                                        value={newTrip.driver_id}
                                        onChange={(e) => setNewTrip({ ...newTrip, driver_id: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                    >
                                        <option value="">Select a driver</option>
                                        {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">From City</label>
                                        <input
                                            type="text" required
                                            value={newTrip.from_city}
                                            onChange={(e) => setNewTrip({ ...newTrip, from_city: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                            placeholder="e.g. Hyderabad"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">To City</label>
                                        <input
                                            type="text" required
                                            value={newTrip.to_city}
                                            onChange={(e) => setNewTrip({ ...newTrip, to_city: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                            placeholder="e.g. Bangalore"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Batta Rate (₹)</label>
                                        <input
                                            type="number" required
                                            value={newTrip.batta_rate}
                                            onChange={(e) => setNewTrip({ ...newTrip, batta_rate: Number(e.target.value) })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Salary Rate (₹)</label>
                                        <input
                                            type="number" required
                                            value={newTrip.salary_rate}
                                            onChange={(e) => setNewTrip({ ...newTrip, salary_rate: Number(e.target.value) })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Number</label>
                                    <input
                                        type="text" required
                                        value={newTrip.vehicle_number}
                                        onChange={(e) => setNewTrip({ ...newTrip, vehicle_number: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="e.g. TS 09 EA 1234"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Trip Date</label>
                                    <input
                                        type="date" required
                                        value={newTrip.trip_date}
                                        onChange={(e) => setNewTrip({ ...newTrip, trip_date: e.target.value })}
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
                                        Save Trip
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
