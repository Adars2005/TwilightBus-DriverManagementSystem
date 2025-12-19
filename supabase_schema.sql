-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drivers table
CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  payment_preference TEXT NOT NULL CHECK (payment_preference IN ('BATTA_ONLY', 'SALARY_ONLY', 'BOTH')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Routes table
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  from_city TEXT NOT NULL,
  to_city TEXT NOT NULL,
  batta_per_trip NUMERIC NOT NULL DEFAULT 0,
  salary_per_trip NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trips table
CREATE TABLE trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  route_id UUID REFERENCES routes(id) ON DELETE CASCADE,
  vehicle_number TEXT NOT NULL,
  trip_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trip Earnings table
CREATE TABLE trip_earnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  batta_amount NUMERIC NOT NULL DEFAULT 0,
  salary_amount NUMERIC NOT NULL DEFAULT 0,
  batta_settled BOOLEAN NOT NULL DEFAULT FALSE,
  salary_settled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Settlements table
CREATE TABLE settlements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  driver_id UUID REFERENCES drivers(id) ON DELETE CASCADE,
  settlement_type TEXT NOT NULL CHECK (settlement_type IN ('WEEKLY', 'MONTHLY')),
  total_amount NUMERIC NOT NULL,
  settlement_date TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Settlement Trips junction table (to track which trips are in which settlement)
CREATE TABLE settlement_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  settlement_id UUID REFERENCES settlements(id) ON DELETE CASCADE,
  trip_earning_id UUID REFERENCES trip_earnings(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies (Simplified for demo, usually more restrictive)
ALTER TABLE drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE trip_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlement_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all for authenticated users" ON drivers FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON routes FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON trips FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON trip_earnings FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON settlements FOR ALL TO authenticated USING (true);
CREATE POLICY "Allow all for authenticated users" ON settlement_items FOR ALL TO authenticated USING (true);
