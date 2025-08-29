import { useState } from 'react';
import { login } from './api';

export default function App() {
  const [email, setEmail] = useState('me@example.com');
  const [password, setPassword] = useState('Passw0rd!');
  const [msg, setMsg] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const { token, error } = await login(email, password);
    if (error) return setMsg(error);
    setMsg('Logged in');
  }

  return (
    <div style={{maxWidth:420, margin:'3rem auto', fontFamily:'sans-serif'}}>
      <h1>Secure Files — Login</h1>
      <form onSubmit={handleLogin}>
        <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit">Login</button>
      </form>
      <p>{msg}</p>
    </div>
  );
}