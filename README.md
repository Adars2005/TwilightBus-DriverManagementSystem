# Driver Payments Module

A production-ready Driver Payments system built with Next.js, Supabase, and Tailwind CSS. This module handles driver registrations, route configurations, trip tracking, and structured payment settlements (Weekly Batta and Monthly Salary).

## 🚀 Features

- **Driver Management**: Register drivers and configure their payment preferences (`BATTA_ONLY`, `SALARY_ONLY`, or `BOTH`).
- **Route Configuration**: Define trip-specific Batta and Salary rates.
- **Trip Recording**: Earnings are automatically split and persisted based on driver preferences at the time of trip creation.
- **Settlement Engine**:
  - **Weekly Settlements**: Process Batta payments.
  - **Monthly Settlements**: Process Salary payments.
  - **Audit Trail**: Every settlement tracks the specific trips it covers.
- **History & Auditing**: View past settlements and drill down into included trip details.
- **Dashboard**: Real-time overview of pending Batta, pending Salary, and total settled amounts.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router)
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## 🧠 Settlement Logic

The system follows strict business rules for payment treatment:

1.  **BATTA_ONLY**: Entire trip amount (Batta + Salary) is treated as Batta. Paid during **Weekly** settlements.
2.  **SALARY_ONLY**: Entire trip amount (Batta + Salary) is treated as Salary. Paid during **Monthly** settlements.
3.  **BOTH**: Batta and Salary are treated exactly as configured in the route. Batta is paid **Weekly**, and Salary is paid **Monthly**.

### Implementation Details:
- **Immutability**: Once a trip is created, its earnings split is calculated and stored. Subsequent changes to driver preferences or route rates do not affect past trips.
- **Idempotency**: Settlement APIs ensure items are only settled once by checking the `batta_settled` and `salary_settled` flags before processing.

## 📋 Database Schema

Refer to `supabase_schema.sql` for the full table definitions, including:
- `drivers`: Profile and preference storage.
- `routes`: Route-specific rates.
- `trips`: Event log of completed trips.
- `trip_earnings`: Calculated and persisted earnings per trip.
- `settlements`: Record of payment batches.
- `settlement_items`: Mapping of settlements to specific trip earnings.

## 🚦 How to Test

### 1. Setup Database
Execute the contents of `supabase_schema.sql` in your Supabase SQL Editor.

### 2. Environment Variables
Create a `.env.local` file with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Run Locally
```bash
npm install
npm run dev
```

### 4. Test Scenario (Matching Example)
1.  **Create Route**: Hyderabad → Tirupathi | Batta = 500 | Salary = 700.
2.  **Create Driver 1**: Name = "Driver 1" | Preference = `BATTA_ONLY`.
3.  **Create Driver 3**: Name = "Driver 3" | Preference = `BOTH`.
4.  **Add Trips**: Add 3 trips for each driver on this route.
5.  **Verify Settlements**:
    - Go to **Settlements**.
    - Select **Driver 1**: Weekly total should be ₹3,600 (1200 * 3). Monthly should be ₹0.
    - Select **Driver 3**: Weekly total should be ₹1,500 (500 * 3). Monthly should be ₹2,100 (700 * 3).
6.  **Execute Settlement**: Click "Run Settlement" and verify the history in the **History** tab.
