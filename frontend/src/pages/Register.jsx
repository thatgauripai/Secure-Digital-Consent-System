import { useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('data_owner');
  const [message, setMessage] = useState('');

  const handleRegister = async () => {
  try {
    await api.post('/auth/register', {
      email,
      password,
      role,
      username: email // Add this
    });

    setMessage('Registration successful. Please login.');
    setTimeout(() => navigate('/'), 1500);
  } catch (err) {
    console.error('Registration error:', err.response?.data);
    setMessage('Registration failed: ' + (err.response?.data?.message || err.message));
  }
};

  return (
    <div>
      <h2>User Registration</h2>

      <input
        type="email"
        placeholder="Email"
        onChange={e => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        onChange={e => setPassword(e.target.value)}
      />

      <select onChange={e => setRole(e.target.value)}>
        <option value="data_owner">Data Owner</option>
        <option value="data_requester">Data Requester</option>
        <option value="admin">Admin</option>
      </select>

      <button onClick={handleRegister}>Register</button>

      {message && <p>{message}</p>}
    </div>
  );
}
