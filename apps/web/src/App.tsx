import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from './api';

type AuthResponse = { token: string; user: { id: string; email: string } };

type DashboardData = {
  aggregate: { currentKgCo2e: number; baselineMonthlyKgCo2e: number | null; byCategory: Record<string, number>; trendDeltaKgCo2e: number | null };
  recommendations: Array<{ actionKey: string; estimatedMonthlySavings: number; explanation: string; score: number }>;
  summaryText: string;
  activities: Array<{ id: string; type: string; value: number; unit: string; occurredAt: string }>;
  goal: { targetMonthlyKgCo2e: number } | null;
};

function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const data = await api<AuthResponse>(endpoint, { method: 'POST', body: JSON.stringify({ email, password }) });
      localStorage.setItem('token', data.token);
      navigate('/onboarding');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form className="bg-white p-6 rounded-xl shadow w-full max-w-md space-y-4" onSubmit={submit}>
        <h1 className="text-2xl font-semibold">{mode === 'login' ? 'Login' : 'Sign up'} to Carbon Coach</h1>
        <input className="w-full border rounded p-2" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="w-full border rounded p-2" placeholder="Password (min 8 chars)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button className="w-full bg-emerald-600 text-white rounded p-2">{mode === 'login' ? 'Login' : 'Create account'}</button>
      </form>
    </div>
  );
}

function OnboardingPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    region: 'global',
    commuteMode: 'car',
    commuteDistanceKm: 10,
    commuteDaysPerWeek: 5,
    dietPattern: 'medium_meat',
    homeEnergyProfile: 'medium',
    flightsPerYear: 2,
    shoppingFrequency: 'medium'
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await api('/baseline', { method: 'POST', body: JSON.stringify(form) });
    await api('/recommendations/generate', { method: 'POST' });
    navigate('/dashboard');
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-semibold mb-4">Baseline onboarding</h1>
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-6 rounded-xl shadow">
        <label className="space-y-1">Region<input className="w-full border rounded p-2" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></label>
        <label className="space-y-1">Commute mode<select className="w-full border rounded p-2" value={form.commuteMode} onChange={(e) => setForm({ ...form, commuteMode: e.target.value })}><option>car</option><option>bus</option><option>train</option><option>bike</option><option>walk</option></select></label>
        <label className="space-y-1">Distance km<input className="w-full border rounded p-2" type="number" value={form.commuteDistanceKm} onChange={(e) => setForm({ ...form, commuteDistanceKm: Number(e.target.value) })} /></label>
        <label className="space-y-1">Days/week<input className="w-full border rounded p-2" type="number" value={form.commuteDaysPerWeek} onChange={(e) => setForm({ ...form, commuteDaysPerWeek: Number(e.target.value) })} /></label>
        <label className="space-y-1">Diet<select className="w-full border rounded p-2" value={form.dietPattern} onChange={(e) => setForm({ ...form, dietPattern: e.target.value })}><option>high_meat</option><option>medium_meat</option><option>low_meat</option><option>vegetarian</option><option>vegan</option></select></label>
        <label className="space-y-1">Home energy<select className="w-full border rounded p-2" value={form.homeEnergyProfile} onChange={(e) => setForm({ ...form, homeEnergyProfile: e.target.value })}><option>high</option><option>medium</option><option>low</option><option>renewable</option></select></label>
        <label className="space-y-1">Flights/year<input className="w-full border rounded p-2" type="number" value={form.flightsPerYear} onChange={(e) => setForm({ ...form, flightsPerYear: Number(e.target.value) })} /></label>
        <label className="space-y-1">Shopping<select className="w-full border rounded p-2" value={form.shoppingFrequency} onChange={(e) => setForm({ ...form, shoppingFrequency: e.target.value })}><option>high</option><option>medium</option><option>low</option></select></label>
        <button className="md:col-span-2 bg-emerald-600 text-white rounded p-2">Save baseline</button>
      </form>
    </div>
  );
}

function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activity, setActivity] = useState({ type: 'transport', value: 5, unit: 'km', metadata: '{"mode":"car"}' });
  const [goal, setGoal] = useState(250);

  const refresh = async () => {
    try {
      const [aggregate, recs, summary, activities, currentGoal] = await Promise.all([
        api<DashboardData['aggregate']>('/insights/aggregate?period=monthly'),
        api<{ recommendations: DashboardData['recommendations'] }>('/recommendations'),
        api<{ summary: { text: string } }>('/insights/weekly-summary'),
        api<{ activities: DashboardData['activities'] }>('/activities'),
        api<{ goal: DashboardData['goal'] }>('/goals/current')
      ]);

      setData({
        aggregate,
        recommendations: recs.recommendations,
        summaryText: summary.summary.text,
        activities: activities.activities,
        goal: currentGoal.goal
      });
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const categoryRows = useMemo(() => Object.entries(data?.aggregate.byCategory ?? {}), [data]);

  const logActivity = async (e: FormEvent) => {
    e.preventDefault();
    await api('/activities', {
      method: 'POST',
      body: JSON.stringify({
        type: activity.type,
        value: activity.value,
        unit: activity.unit,
        metadata: JSON.parse(activity.metadata),
        occurredAt: new Date().toISOString()
      })
    });
    await refresh();
  };

  const saveGoal = async (e: FormEvent) => {
    e.preventDefault();
    await api('/goals', { method: 'POST', body: JSON.stringify({ targetMonthlyKgCo2e: goal }) });
    await refresh();
  };

  if (!data) return <div className="p-6">{error ?? 'Loading dashboard...'}</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Carbon Coach Dashboard</h1>
        <button className="text-sm text-red-700" onClick={() => { localStorage.removeItem('token'); navigate('/login'); }}>Logout</button>
      </header>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-sm text-slate-500">Current month CO2e</p>
          <p className="text-2xl font-bold">{data.aggregate.currentKgCo2e} kg</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-sm text-slate-500">Baseline monthly CO2e</p>
          <p className="text-2xl font-bold">{data.aggregate.baselineMonthlyKgCo2e ?? '-'} kg</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <p className="text-sm text-slate-500">Trend vs baseline</p>
          <p className={`text-2xl font-bold ${(data.aggregate.trendDeltaKgCo2e ?? 0) <= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>{data.aggregate.trendDeltaKgCo2e ?? '-'} kg</p>
        </div>
      </div>

      <section className="grid md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl shadow">
          <h2 className="font-semibold mb-2">Category breakdown</h2>
          <ul className="space-y-1 text-sm">
            {categoryRows.map(([k, v]) => <li key={k} className="flex justify-between"><span>{k}</span><span>{v} kg</span></li>)}
          </ul>
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <h2 className="font-semibold mb-2">Weekly summary</h2>
          <p className="text-sm text-slate-700">{data.summaryText}</p>
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        <form onSubmit={logActivity} className="bg-white p-4 rounded-xl shadow space-y-2">
          <h2 className="font-semibold">Quick log activity</h2>
          <select className="w-full border rounded p-2" value={activity.type} onChange={(e) => setActivity({ ...activity, type: e.target.value })}><option>transport</option><option>food</option><option>home</option><option>shopping</option></select>
          <input className="w-full border rounded p-2" type="number" value={activity.value} onChange={(e) => setActivity({ ...activity, value: Number(e.target.value) })} />
          <input className="w-full border rounded p-2" value={activity.unit} onChange={(e) => setActivity({ ...activity, unit: e.target.value })} />
          <input className="w-full border rounded p-2" value={activity.metadata} onChange={(e) => setActivity({ ...activity, metadata: e.target.value })} />
          <button className="bg-emerald-600 text-white rounded p-2">Log</button>
        </form>

        <form onSubmit={saveGoal} className="bg-white p-4 rounded-xl shadow space-y-2">
          <h2 className="font-semibold">Monthly target goal</h2>
          <input className="w-full border rounded p-2" type="number" value={goal} onChange={(e) => setGoal(Number(e.target.value))} />
          <button className="bg-slate-800 text-white rounded p-2">Save goal</button>
          <p className="text-sm text-slate-600">Current goal: {data.goal?.targetMonthlyKgCo2e ?? 'None'}</p>
        </form>
      </section>

      <section className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-semibold mb-2">Top personalized recommendations</h2>
        <ul className="space-y-2">
          {data.recommendations.map((rec) => (
            <li key={rec.actionKey} className="border rounded p-3">
              <p className="font-medium">{rec.actionKey}</p>
              <p className="text-sm text-slate-600">{rec.explanation}</p>
              <p className="text-sm">Estimated savings: {rec.estimatedMonthlySavings} kg/month • Score: {rec.score}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white p-4 rounded-xl shadow">
        <h2 className="font-semibold mb-2">Recent logs</h2>
        <ul className="space-y-1 text-sm">
          {data.activities.slice(0, 8).map((a) => <li key={a.id}>{a.type} • {a.value} {a.unit} • {new Date(a.occurredAt).toLocaleString()}</li>)}
        </ul>
      </section>
    </div>
  );
}

function Protected({ children }: { children: JSX.Element }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" replace />;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/signup" element={<AuthPage mode="signup" />} />
      <Route path="/onboarding" element={<Protected><OnboardingPage /></Protected>} />
      <Route path="/dashboard" element={<Protected><DashboardPage /></Protected>} />
      <Route path="*" element={<Navigate to={localStorage.getItem('token') ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}
