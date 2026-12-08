const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
export const TOKEN_KEY = "sik_token";

export class ApiError extends Error {
    constructor(message: string, public status: number) { super(message); }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    const res = await fetch(`${API}${path}`, {
        ...init,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...init.headers,
        },
    });

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const message = Array.isArray(body.message) ? body.message.join(', ') : body.message;

        if (res.status === 401 && !path.startsWith('/auth/login')) {
            localStorage.removeItem(TOKEN_KEY);
            window.location.replace('/login');
        }

        throw new ApiError(message ?? 'An error occurred', res.status);
    }

    const text = await res.text();
    return (text ? JSON.parse(text) : undefined) as T;
}