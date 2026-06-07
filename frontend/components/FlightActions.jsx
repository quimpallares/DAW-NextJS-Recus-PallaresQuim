'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

const STATUS_OPTIONS = ['on-time', 'delayed', 'cancelled', 'boarding', 'departed'];

export default function FlightActions({ flight }) {
  // useContext: obtiene el token del contexto de auth
  const { isAuthenticated, token } = useAuth();
  const router = useRouter();

  // useState: campos del formulario + estados loading/error/success
  const [form, setForm] = useState({
    origin: flight.origin,
    destination: flight.destination,
    time_departure: flight.time_departure?.slice(0, 16) ?? '',
    status: flight.status,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // useEffect: limpia el mensaje de éxito tras 3 segundos
  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(null), 3000);
    return () => clearTimeout(timer);
  }, [success]);

  if (!isAuthenticated) return null;

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleEdit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/v1/flights/${flight.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          time_departure: new Date(form.time_departure).toISOString(),
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.message || 'Error al editar el vuelo');
      }

      setSuccess('Vuelo actualizado correctamente');
      setShowForm(false);
      // Recargamos la página para mostrar los datos actualizados
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm('¿Seguro que quieres eliminar este vuelo?')) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/api/v1/flights/${flight.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Error al eliminar el vuelo');

      // Redirige a la lista después de eliminar
      router.push('/');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 border-t pt-6">
      <h2 className="text-lg font-semibold text-gray-700 mb-3">Acciones (admin)</h2>

      {success && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2 mb-3">
          {success}
        </p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 mb-3">
          {error}
        </p>
      )}

      <div className="flex gap-3 mb-4">
        <button
          onClick={() => setShowForm((v) => !v)}
          className="bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          {showForm ? 'Cancelar' : 'Editar vuelo'}
        </button>
        <button
          onClick={handleDelete}
          disabled={loading}
          className="bg-red-500 text-white text-sm font-semibold px-4 py-2 rounded hover:bg-red-600 transition disabled:opacity-50"
        >
          Eliminar vuelo
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleEdit} className="bg-gray-50 border border-gray-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Origen</label>
            <input
              name="origin"
              value={form.origin}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Destino</label>
            <input
              name="destination"
              value={form.destination}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora de salida</label>
            <input
              type="datetime-local"
              name="time_departure"
              value={form.time_departure}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 text-white text-sm font-semibold px-6 py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
