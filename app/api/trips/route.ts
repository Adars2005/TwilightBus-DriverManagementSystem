import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    const supabase = createRouteHandlerClient({ cookies });
    const body = await request.json();
    const { driver_id, vehicle_number, trip_date, from_city, to_city, batta_rate = 0, salary_rate = 0 } = body;

    try {
        // 1. Get Driver Info
        const { data: driver, error: dError } = await supabase
            .from('drivers')
            .select('payment_preference')
            .eq('id', driver_id)
            .single();

        if (dError) throw dError;

        // 2. Find or Create Route
        let route_id;
        const { data: existingRoute } = await supabase
            .from('routes')
            .select('id, batta_per_trip, salary_per_trip')
            .eq('from_city', from_city)
            .eq('to_city', to_city)
            .single();

        let current_batta = batta_rate;
        let current_salary = salary_rate;

        if (existingRoute) {
            route_id = existingRoute.id;
            current_batta = Number(existingRoute.batta_per_trip);
            current_salary = Number(existingRoute.salary_per_trip);
        } else {
            const { data: newRoute, error: nrError } = await supabase
                .from('routes')
                .insert([{
                    from_city,
                    to_city,
                    batta_per_trip: batta_rate,
                    salary_per_trip: salary_rate
                }])
                .select()
                .single();
            if (nrError) throw nrError;
            route_id = newRoute.id;
        }

        // 3. Calculate Earnings based on preference
        let batta_amount = 0;
        let salary_amount = 0;
        const total_trip_pay = Number(current_batta) + Number(current_salary);

        if (driver.payment_preference === 'BATTA_ONLY') {
            batta_amount = total_trip_pay;
            salary_amount = 0;
        } else if (driver.payment_preference === 'SALARY_ONLY') {
            batta_amount = 0;
            salary_amount = total_trip_pay;
        } else { // BOTH
            batta_amount = current_batta;
            salary_amount = current_salary;
        }

        // 4. Create Trip
        const { data: trip, error: tError } = await supabase
            .from('trips')
            .insert([{ driver_id, route_id, vehicle_number, trip_date }])
            .select()
            .single();

        if (tError) throw tError;

        // 5. Persist Earnings
        const { error: eError } = await supabase
            .from('trip_earnings')
            .insert([{
                trip_id: trip.id,
                driver_id: driver_id,
                batta_amount,
                salary_amount,
                batta_settled: false,
                salary_settled: false
            }]);

        if (eError) throw eError;

        return NextResponse.json({ success: true, trip });

    } catch (error: any) {
        console.error(error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET(request: Request) {
    const supabase = createRouteHandlerClient({ cookies });
    const { data, error } = await supabase
        .from('trips')
        .select(`
      *,
      drivers(name),
      routes(from_city, to_city),
      trip_earnings(*)
    `)
        .order('trip_date', { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
}
