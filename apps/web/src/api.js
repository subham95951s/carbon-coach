const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
export async function api(path, options = {}) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `JWT ${token}` } : {}),
            ...(options.headers || {})
        }
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || 'Request failed');
    }
    if (response.status === 204)
        return {};
    return response.json();
}
