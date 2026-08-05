import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import client from '../api/client';

const emptyService = { name: '', durationMinutes: '30', price: '0' };
const emptySlot = { serviceId: '', startAt: '', endAt: '' };

function toLocalInputValue(value) {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date - offset).toISOString().slice(0, 16);
}

export default function DoctorManagement({ section }) {
  const [profile, setProfile] = useState(null);
  const [slots, setSlots] = useState([]);
  const [serviceForm, setServiceForm] = useState(emptyService);
  const [slotForm, setSlotForm] = useState(emptySlot);
  const [editingSlotId, setEditingSlotId] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile() {
    const { data } = await client.get('/doctor-profile/me');
    setProfile(data.profile);
  }

  async function loadSlots() {
    const { data } = await client.get('/slots/mine');
    setSlots(data.slots);
  }

  useEffect(() => {
    async function load() {
      try {
        if (section === 'services' || section === 'slots') await loadProfile();
        if (section === 'slots') await loadSlots();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [section]);

  async function addService(event) {
    event.preventDefault();
    try {
      const { data } = await client.post('/doctor-profile/services', serviceForm);
      setProfile(data.profile);
      setServiceForm(emptyService);
      toast.success('Service added.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to add service.');
    }
  }

  async function removeService(serviceId) {
    try {
      const { data } = await client.delete(`/doctor-profile/services/${serviceId}`);
      setProfile(data.profile);
      toast.success('Service removed.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to remove service.');
    }
  }

  async function saveSlot(event) {
    event.preventDefault();
    try {
      const payload = { ...slotForm, startAt: new Date(slotForm.startAt).toISOString(), endAt: new Date(slotForm.endAt).toISOString() };
      if (editingSlotId) {
        await client.patch(`/slots/${editingSlotId}`, payload);
        toast.success('Slot updated.');
      } else {
        await client.post('/slots', payload);
        toast.success('Slot added.');
      }
      setSlotForm(emptySlot);
      setEditingSlotId(null);
      await loadSlots();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save slot.');
    }
  }

  async function removeSlot(slotId) {
    try {
      await client.delete(`/slots/${slotId}`);
      setSlots((current) => current.filter((slot) => slot._id !== slotId));
      toast.success('Slot deleted.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete slot.');
    }
  }

  function editSlot(slot) {
    setEditingSlotId(slot._id);
    setSlotForm({ serviceId: slot.serviceId, startAt: toLocalInputValue(slot.startAt), endAt: toLocalInputValue(slot.endAt) });
  }

  if (loading) return <p>Loading...</p>;

  if (section === 'services') {
    return <>
      <h2>Add a service</h2>
      <form className="management-form" onSubmit={addService}>
        <input aria-label="Service name" placeholder="Service name" value={serviceForm.name} onChange={(event) => setServiceForm({ ...serviceForm, name: event.target.value })} required />
        <input aria-label="Duration in minutes" type="number" min="5" max="480" placeholder="Minutes" value={serviceForm.durationMinutes} onChange={(event) => setServiceForm({ ...serviceForm, durationMinutes: event.target.value })} required />
        <input aria-label="Price" type="number" min="0" step="0.01" placeholder="Price" value={serviceForm.price} onChange={(event) => setServiceForm({ ...serviceForm, price: event.target.value })} required />
        <button className="button">Add service</button>
      </form>
      <h2>Your services</h2>
      <div className="management-list">{profile?.services?.length ? profile.services.map((service) => <div className="list-item" key={service._id}><span><strong>{service.name}</strong><br />{service.durationMinutes} minutes · ₹{service.price}</span><button className="secondary-button" onClick={() => removeService(service._id)}>Delete</button></div>) : <p>No services yet. Add one above before creating slots.</p>}</div>
    </>;
  }

  if (section === 'slots') {
    const services = profile?.services || [];
    return <>
      <h2>{editingSlotId ? 'Edit slot' : 'Add an availability slot'}</h2>
      {services.length ? <form className="management-form" onSubmit={saveSlot}>
        <select aria-label="Service" value={slotForm.serviceId} onChange={(event) => setSlotForm({ ...slotForm, serviceId: event.target.value })} required><option value="">Select a service</option>{services.map((service) => <option value={service._id} key={service._id}>{service.name} ({service.durationMinutes} min)</option>)}</select>
        <label>Start<input type="datetime-local" value={slotForm.startAt} onChange={(event) => setSlotForm({ ...slotForm, startAt: event.target.value })} required /></label>
        <label>End<input type="datetime-local" value={slotForm.endAt} onChange={(event) => setSlotForm({ ...slotForm, endAt: event.target.value })} required /></label>
        <button className="button">{editingSlotId ? 'Save changes' : 'Add slot'}</button>
        {editingSlotId && <button className="secondary-button" type="button" onClick={() => { setEditingSlotId(null); setSlotForm(emptySlot); }}>Cancel</button>}
      </form> : <p>Add a service from the Services page before creating availability slots.</p>}
      <h2>Your slots</h2>
      <div className="management-list">{slots.length ? slots.map((slot) => <div className="list-item" key={slot._id}><span><strong>{new Date(slot.startAt).toLocaleString()}</strong><br />Ends {new Date(slot.endAt).toLocaleString()} · {slot.status}</span>{slot.status === 'open' && <span className="inline-actions"><button className="secondary-button" onClick={() => editSlot(slot)}>Edit</button><button className="secondary-button" onClick={() => removeSlot(slot._id)}>Delete</button></span>}</div>) : <p>No availability slots yet.</p>}</div>
    </>;
  }

  return <p>No appointments have been booked yet. Appointments will appear here once patients book your available slots.</p>;
}
