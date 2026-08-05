import { useState } from 'react';
import client from '../api/client';
import { toast } from 'react-hot-toast';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'patient'
  });

  function updateField(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await client.post('/auth/register', formData);
      toast.success('Account created. You can now log in.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to create account');
    }
  }

  return (
    <section className="form-card">
      <h1>Create account</h1>

      <form onSubmit={handleSubmit}>
        <label>Name<input name="name" value={formData.name} onChange={updateField} required /></label>
        <label>Email<input name="email" type="email" value={formData.email} onChange={updateField} required /></label>
        <label>Phone<input name="phone" value={formData.phone} onChange={updateField} required /></label>
        <label>Password<input name="password" type="password" value={formData.password} onChange={updateField} required /></label>

        <label>
          Register as
          <select name="role" value={formData.role} onChange={updateField}>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
        </label>

        <button className="button">Create account</button>
      </form>
    </section>
  );
}