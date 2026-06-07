'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

const STATUS_LABELS = {
  'on-time': { label: 'A tiempo', color: 'bg-green-100 text-green-700' },
  delayed: { label: 'Retrasado', color: 'bg-yellow-100 text-yellow-700' },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-700' },
  boarding: { label: 'Embarcando', color: 'bg-blue-100 text-blue-700' },
  departed: { label: 'Despegado', color: 'bg-gray-100 text-gray-700' },
};

export default function FlightsListClient({ initialFlights }) {
  // useState: lista base, filtros, búsqueda, loading, error
  const [flights, setFlights] = useState(initialFlights);
  const [originFilter, setOriginFilter] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // useContext: para saber si está logueado y tener el token
  const { isAuthenticated, token } = useAuth();

  // useEffect: recarga la lista desde la API cuando cambian los filtros
  useEffect(() => {
    async function fetchFlights() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/api/v1/flights?limit=100`);
        if (!res.ok) throw new Error('Error al cargar los vuelos');
        const json = await res.json();
        const data = Array.isArray(json) ? json : (json.data ?? []);
        setFlights(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    // Solo recarga si hay algún filtro activo (si no, usamos los initialFlights del server)
    if (originFilter || destinationFilter || search) {
      fetchFlights();
    } else {
      setFlights(initialFlights);
    }
  }, [originFilter, destinationFilter, search, initialFlights]);

  // useMemo: calcula la lista filtrada sin volver a llamar a la API
  const filteredFlights = useMemo(() => {
    return flights.filter((flight) => {
      const matchOrigin = flight.origin.toLowerCase().includes(originFilter.toLowerCase());
      const matchDestination = flight.destination.toLowerCase().includes(destinationFilter.toLowerCase());
      const matchSearch = flight.id.toLowerCase().includes(search.toLowerCase()) ||
        flight.origin.toLowerCase().includes(search.toLowerCase()) ||
        flight.destination.toLowerCase().includes(search.toLowerCase());
      return matchOrigin && matchDestination && matchSearch;
    });
  }, [flights, originFilter, destinationFilter, search]);

  async function handleDelete(id) {
    if (!confirm('¿Seguro que quieres eliminar este vuelo?')) return;
    try {
      const res = await fetch(`${API_BASE}/api/v1/flights/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Error al eliminar');
      setFlights((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      {/* Filtros de búsqueda */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <input
          type="text"
          placeholder="Buscar (origen, destino, ID...)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          type="text"
          placeholder="Filtrar por origen (ej: MAD)"
          value={originFilter}
          onChange={(e) => setOriginFilter(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
        <input
          type="text"
          placeholder="Filtrar por destino (ej: BCN)"
          value={destinationFilter}
          onChange={(e) => setDestinationFilter(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        />
      </div>

      {/* Estados de carga y error */}
      {loading && <p className="text-center text-gray-500 py-4">Cargando vuelos...</p>}
      {error && <p className="text-center text-red-500 py-4">{error}</p>}

      {/* Lista de vuelos */}
      {!loading && !error && filteredFlights.length === 0 && (
        <p className="text-center text-gray-400 py-8">No se encontraron vuelos.</p>
      )}

      <div className="grid gap-3">
        {filteredFlights.map((flight) => {
          const statusInfo = STATUS_LABELS[flight.status] ?? { label: flight.status, color: 'bg-gray-100 text-gray-600' };
          return (
            <div key={flight.id} className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between shadow-sm hover:shadow-md transition">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-gray-800 text-lg">
                    {flight.origin} → {flight.destination}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusInfo.color}`}>
                    {statusInfo.label}
                  </span>
                </div>
                <p className="text-sm text-gray-500">
                  Salida: {new Date(flight.time_departure).toISOString().replace('T', ' ').slice(0, 16)}
                </p>
              </div>

              <div className="flex items-center gap-2 ml-4">
                <Link
                  href={`/flights/${flight.id}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  Ver detalle
                </Link>

                {isAuthenticated && (
                  <button
                    onClick={() => handleDelete(flight.id)}
                    className="text-sm text-red-500 hover:text-red-700 font-medium ml-2 cursor-pointer"
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
