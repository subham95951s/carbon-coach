import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { api } from './api';
function AuthPage({ mode }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const submit = async (e) => {
        e.preventDefault();
        try {
            const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
            const data = await api(endpoint, { method: 'POST', body: JSON.stringify({ email, password }) });
            localStorage.setItem('token', data.token);
            navigate('/onboarding');
        }
        catch (err) {
            setError(err.message);
        }
    };
    return (_jsx("div", { className: "min-h-screen flex items-center justify-center p-4", children: _jsxs("form", { className: "bg-white p-6 rounded-xl shadow w-full max-w-md space-y-4", onSubmit: submit, children: [_jsxs("h1", { className: "text-2xl font-semibold", children: [mode === 'login' ? 'Login' : 'Sign up', " to Carbon Coach"] }), _jsx("input", { className: "w-full border rounded p-2", placeholder: "Email", type: "email", value: email, onChange: (e) => setEmail(e.target.value), required: true }), _jsx("input", { className: "w-full border rounded p-2", placeholder: "Password (min 8 chars)", type: "password", value: password, onChange: (e) => setPassword(e.target.value), required: true, minLength: 8 }), error && _jsx("p", { className: "text-red-600 text-sm", children: error }), _jsx("button", { className: "w-full bg-emerald-600 text-white rounded p-2", children: mode === 'login' ? 'Login' : 'Create account' })] }) }));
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
    const submit = async (e) => {
        e.preventDefault();
        await api('/baseline', { method: 'POST', body: JSON.stringify(form) });
        await api('/recommendations/generate', { method: 'POST' });
        navigate('/dashboard');
    };
    return (_jsxs("div", { className: "max-w-3xl mx-auto p-6", children: [_jsx("h1", { className: "text-2xl font-semibold mb-4", children: "Baseline onboarding" }), _jsxs("form", { onSubmit: submit, className: "grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-6 rounded-xl shadow", children: [_jsxs("label", { className: "space-y-1", children: ["Region", _jsx("input", { className: "w-full border rounded p-2", value: form.region, onChange: (e) => setForm({ ...form, region: e.target.value }) })] }), _jsxs("label", { className: "space-y-1", children: ["Commute mode", _jsxs("select", { className: "w-full border rounded p-2", value: form.commuteMode, onChange: (e) => setForm({ ...form, commuteMode: e.target.value }), children: [_jsx("option", { children: "car" }), _jsx("option", { children: "bus" }), _jsx("option", { children: "train" }), _jsx("option", { children: "bike" }), _jsx("option", { children: "walk" })] })] }), _jsxs("label", { className: "space-y-1", children: ["Distance km", _jsx("input", { className: "w-full border rounded p-2", type: "number", value: form.commuteDistanceKm, onChange: (e) => setForm({ ...form, commuteDistanceKm: Number(e.target.value) }) })] }), _jsxs("label", { className: "space-y-1", children: ["Days/week", _jsx("input", { className: "w-full border rounded p-2", type: "number", value: form.commuteDaysPerWeek, onChange: (e) => setForm({ ...form, commuteDaysPerWeek: Number(e.target.value) }) })] }), _jsxs("label", { className: "space-y-1", children: ["Diet", _jsxs("select", { className: "w-full border rounded p-2", value: form.dietPattern, onChange: (e) => setForm({ ...form, dietPattern: e.target.value }), children: [_jsx("option", { children: "high_meat" }), _jsx("option", { children: "medium_meat" }), _jsx("option", { children: "low_meat" }), _jsx("option", { children: "vegetarian" }), _jsx("option", { children: "vegan" })] })] }), _jsxs("label", { className: "space-y-1", children: ["Home energy", _jsxs("select", { className: "w-full border rounded p-2", value: form.homeEnergyProfile, onChange: (e) => setForm({ ...form, homeEnergyProfile: e.target.value }), children: [_jsx("option", { children: "high" }), _jsx("option", { children: "medium" }), _jsx("option", { children: "low" }), _jsx("option", { children: "renewable" })] })] }), _jsxs("label", { className: "space-y-1", children: ["Flights/year", _jsx("input", { className: "w-full border rounded p-2", type: "number", value: form.flightsPerYear, onChange: (e) => setForm({ ...form, flightsPerYear: Number(e.target.value) }) })] }), _jsxs("label", { className: "space-y-1", children: ["Shopping", _jsxs("select", { className: "w-full border rounded p-2", value: form.shoppingFrequency, onChange: (e) => setForm({ ...form, shoppingFrequency: e.target.value }), children: [_jsx("option", { children: "high" }), _jsx("option", { children: "medium" }), _jsx("option", { children: "low" })] })] }), _jsx("button", { className: "md:col-span-2 bg-emerald-600 text-white rounded p-2", children: "Save baseline" })] })] }));
}
function DashboardPage() {
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [activity, setActivity] = useState({ type: 'transport', value: 5, unit: 'km', metadata: '{"mode":"car"}' });
    const [goal, setGoal] = useState(250);
    const refresh = async () => {
        try {
            const [aggregate, recs, summary, activities, currentGoal] = await Promise.all([
                api('/insights/aggregate?period=monthly'),
                api('/recommendations'),
                api('/insights/weekly-summary'),
                api('/activities'),
                api('/goals/current')
            ]);
            setData({
                aggregate,
                recommendations: recs.recommendations,
                summaryText: summary.summary.text,
                activities: activities.activities,
                goal: currentGoal.goal
            });
            setError(null);
        }
        catch (err) {
            setError(err.message);
        }
    };
    useEffect(() => {
        refresh();
    }, []);
    const categoryRows = useMemo(() => Object.entries(data?.aggregate.byCategory ?? {}), [data]);
    const logActivity = async (e) => {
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
    const saveGoal = async (e) => {
        e.preventDefault();
        await api('/goals', { method: 'POST', body: JSON.stringify({ targetMonthlyKgCo2e: goal }) });
        await refresh();
    };
    if (!data)
        return _jsx("div", { className: "p-6", children: error ?? 'Loading dashboard...' });
    return (_jsxs("div", { className: "max-w-6xl mx-auto p-6 space-y-6", children: [_jsxs("header", { className: "flex items-center justify-between", children: [_jsx("h1", { className: "text-2xl font-semibold", children: "Carbon Coach Dashboard" }), _jsx("button", { className: "text-sm text-red-700", onClick: () => { localStorage.removeItem('token'); location.href = '/login'; }, children: "Logout" })] }), _jsxs("div", { className: "grid md:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-white p-4 rounded-xl shadow", children: [_jsx("p", { className: "text-sm text-slate-500", children: "Current month CO2e" }), _jsxs("p", { className: "text-2xl font-bold", children: [data.aggregate.currentKgCo2e, " kg"] })] }), _jsxs("div", { className: "bg-white p-4 rounded-xl shadow", children: [_jsx("p", { className: "text-sm text-slate-500", children: "Baseline monthly CO2e" }), _jsxs("p", { className: "text-2xl font-bold", children: [data.aggregate.baselineMonthlyKgCo2e ?? '-', " kg"] })] }), _jsxs("div", { className: "bg-white p-4 rounded-xl shadow", children: [_jsx("p", { className: "text-sm text-slate-500", children: "Trend vs baseline" }), _jsxs("p", { className: `text-2xl font-bold ${(data.aggregate.trendDeltaKgCo2e ?? 0) <= 0 ? 'text-emerald-600' : 'text-amber-600'}`, children: [data.aggregate.trendDeltaKgCo2e ?? '-', " kg"] })] })] }), _jsxs("section", { className: "grid md:grid-cols-2 gap-4", children: [_jsxs("div", { className: "bg-white p-4 rounded-xl shadow", children: [_jsx("h2", { className: "font-semibold mb-2", children: "Category breakdown" }), _jsx("ul", { className: "space-y-1 text-sm", children: categoryRows.map(([k, v]) => _jsxs("li", { className: "flex justify-between", children: [_jsx("span", { children: k }), _jsxs("span", { children: [v, " kg"] })] }, k)) })] }), _jsxs("div", { className: "bg-white p-4 rounded-xl shadow", children: [_jsx("h2", { className: "font-semibold mb-2", children: "Weekly summary" }), _jsx("p", { className: "text-sm text-slate-700", children: data.summaryText })] })] }), _jsxs("section", { className: "grid md:grid-cols-2 gap-4", children: [_jsxs("form", { onSubmit: logActivity, className: "bg-white p-4 rounded-xl shadow space-y-2", children: [_jsx("h2", { className: "font-semibold", children: "Quick log activity" }), _jsxs("select", { className: "w-full border rounded p-2", value: activity.type, onChange: (e) => setActivity({ ...activity, type: e.target.value }), children: [_jsx("option", { children: "transport" }), _jsx("option", { children: "food" }), _jsx("option", { children: "home" }), _jsx("option", { children: "shopping" })] }), _jsx("input", { className: "w-full border rounded p-2", type: "number", value: activity.value, onChange: (e) => setActivity({ ...activity, value: Number(e.target.value) }) }), _jsx("input", { className: "w-full border rounded p-2", value: activity.unit, onChange: (e) => setActivity({ ...activity, unit: e.target.value }) }), _jsx("input", { className: "w-full border rounded p-2", value: activity.metadata, onChange: (e) => setActivity({ ...activity, metadata: e.target.value }) }), _jsx("button", { className: "bg-emerald-600 text-white rounded p-2", children: "Log" })] }), _jsxs("form", { onSubmit: saveGoal, className: "bg-white p-4 rounded-xl shadow space-y-2", children: [_jsx("h2", { className: "font-semibold", children: "Monthly target goal" }), _jsx("input", { className: "w-full border rounded p-2", type: "number", value: goal, onChange: (e) => setGoal(Number(e.target.value)) }), _jsx("button", { className: "bg-slate-800 text-white rounded p-2", children: "Save goal" }), _jsxs("p", { className: "text-sm text-slate-600", children: ["Current goal: ", data.goal?.targetMonthlyKgCo2e ?? 'None'] })] })] }), _jsxs("section", { className: "bg-white p-4 rounded-xl shadow", children: [_jsx("h2", { className: "font-semibold mb-2", children: "Top personalized recommendations" }), _jsx("ul", { className: "space-y-2", children: data.recommendations.map((rec) => (_jsxs("li", { className: "border rounded p-3", children: [_jsx("p", { className: "font-medium", children: rec.actionKey }), _jsx("p", { className: "text-sm text-slate-600", children: rec.explanation }), _jsxs("p", { className: "text-sm", children: ["Estimated savings: ", rec.estimatedMonthlySavings, " kg/month \u2022 Score: ", rec.score] })] }, rec.actionKey))) })] }), _jsxs("section", { className: "bg-white p-4 rounded-xl shadow", children: [_jsx("h2", { className: "font-semibold mb-2", children: "Recent logs" }), _jsx("ul", { className: "space-y-1 text-sm", children: data.activities.slice(0, 8).map((a) => _jsxs("li", { children: [a.type, " \u2022 ", a.value, " ", a.unit, " \u2022 ", new Date(a.occurredAt).toLocaleString()] }, a.id)) })] })] }));
}
function Protected({ children }) {
    return localStorage.getItem('token') ? children : _jsx(Navigate, { to: "/login", replace: true });
}
export function App() {
    return (_jsxs(Routes, { children: [_jsx(Route, { path: "/login", element: _jsx(AuthPage, { mode: "login" }) }), _jsx(Route, { path: "/signup", element: _jsx(AuthPage, { mode: "signup" }) }), _jsx(Route, { path: "/onboarding", element: _jsx(Protected, { children: _jsx(OnboardingPage, {}) }) }), _jsx(Route, { path: "/dashboard", element: _jsx(Protected, { children: _jsx(DashboardPage, {}) }) }), _jsx(Route, { path: "*", element: _jsx(Navigate, { to: localStorage.getItem('token') ? '/dashboard' : '/login', replace: true }) })] }));
}
