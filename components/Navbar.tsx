"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Truck, Map, Receipt, History, LayoutDashboard } from "lucide-react";
import { clsx } from "clsx";

const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Drivers", href: "/drivers", icon: Truck },
    { name: "Routes", href: "/routes", icon: Map },
    { name: "Trips", href: "/trips", icon: LayoutDashboard },
    { name: "Settlements", href: "/settlements", icon: Receipt },
    { name: "History", href: "/history", icon: History },
];

export default function Navbar() {
    const pathname = usePathname();

    return (
        <nav className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 p-4 hidden md:block">
            <div className="mb-8 px-2">
                <h1 className="text-xl font-bold text-primary">Twilight Bus</h1>
                <p className="text-xs text-gray-500">Payments Module</p>
            </div>
            <div className="space-y-1">
                {navItems.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        className={clsx(
                            "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                            pathname === item.href
                                ? "bg-blue-50 text-primary"
                                : "text-gray-600 hover:bg-gray-100"
                        )}
                    >
                        <item.icon size={20} />
                        <span className="font-medium">{item.name}</span>
                    </Link>
                ))}
            </div>
        </nav>
    );
}
