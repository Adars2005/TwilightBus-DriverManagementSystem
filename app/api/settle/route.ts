import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    const supabase = createRouteHandlerClient({ cookies });
    const body = await request.json();
    const { driver_id, type } = body; // type is 'WEEKLY' or 'MONTHLY'

    try {
        // 1. Get all unsettled items for this driver and type
        const query = supabase
            .from('trip_earnings')
            .select('*')
            .eq('driver_id', driver_id);

        if (type === 'WEEKLY') {
            query.eq('batta_settled', false);
        } else {
            query.eq('salary_settled', false);
        }

        const { data: items, error: iError } = await query;
        if (iError) throw iError;

        if (!items || items.length === 0) {
            return NextResponse.json({ success: false, error: 'No pending items found' }, { status: 400 });
        }

        // 2. Calculate Total
        let total_amount = 0;
        items.forEach(item => {
            total_amount += Number(type === 'WEEKLY' ? item.batta_amount : item.salary_amount);
        });

        if (total_amount <= 0) {
            return NextResponse.json({ success: false, error: 'Nothing to settle (zero amount)' }, { status: 400 });
        }

        // 3. Create Settlement Record
        const { data: settlement, error: sError } = await supabase
            .from('settlements')
            .insert([{
                driver_id,
                settlement_type: type,
                total_amount,
                settlement_date: new Date().toISOString()
            }])
            .select()
            .single();

        if (sError) throw sError;

        // 4. Create Settlement Items (Audit Trail)
        const itemsToInsert = items.map(item => ({
            settlement_id: settlement.id,
            trip_earning_id: item.id,
            amount: type === 'WEEKLY' ? item.batta_amount : item.salary_amount
        }));

        const { error: siError } = await supabase
            .from('settlement_items')
            .insert(itemsToInsert);

        if (siError) throw siError;

        // 5. Mark items as settled
        const updatePayload = type === 'WEEKLY'
            ? { batta_settled: true }
            : { salary_settled: true };

        const { error: uError } = await supabase
            .from('trip_earnings')
            .update(updatePayload)
            .in('id', items.map(i => i.id));

        if (uError) throw uError;

        return NextResponse.json({ success: true, settlement });

    } catch (error: any) {
        console.error(error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const driver_id = searchParams.get('driver_id');
    const supabase = createRouteHandlerClient({ cookies });

    if (!driver_id) {
        // Return all settlements or handle error
        const { data, error } = await supabase
            .from('settlements')
            .select('*, drivers(name)')
            .order('settlement_date', { ascending: false });
        if (error) return NextResponse.json({ error: error.message }, { status: 500 });
        return NextResponse.json(data);
    }

    // Get pending amounts for a specific driver
    const { data: pending, error: pError } = await supabase
        .from('trip_earnings')
        .select('*')
        .eq('driver_id', driver_id);

    if (pError) return NextResponse.json({ error: pError.message }, { status: 500 });

    let weekly = 0;
    let monthly = 0;
    pending.forEach(p => {
        if (!p.batta_settled) weekly += Number(p.batta_amount);
        if (!p.salary_settled) monthly += Number(p.salary_amount);
    });

    return NextResponse.json({ weekly, monthly, items: pending });
}
