const API = import.meta.env.VITE_API || 'http://localhost:4000';

export async function login(email:string, password:string) {
  const r = await fetch(`${API}/api/auth/login`, {
    method: 'POST', headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ email, password })
  });
  const data = await r.json();
  if (data.token) localStorage.setItem('jwt', data.token);
  return data;
}