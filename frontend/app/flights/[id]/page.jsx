// Server Component — carga el detalle del vuelo en el servidor
import FlightActions from '@/components/FlightActions';
import Link from 'next/link';

const API_BASE = process.env.API_BASE_URL || 'http://localhost:4000';

// ISR opcional en el detalle
export const revalidate = 60;

async function getFlight(id) {
  const res = await fetch(`${API_BASE}/api/v1/flights/${id}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) return null;
  const json = await res.json();
  return json.data ?? json;
}

const STATUS_LABELS = {
  'on-time': { label: 'A tiempo', color: 'text-green-700 bg-green-100' },
  delayed: { label: 'Retrasado', color: 'text-yellow-700 bg-yellow-100' },
  cancelled: { label: 'Cancelado', color: 'text-red-700 bg-red-100' },
  boarding: { label: 'Embarcando', color: 'text-blue-700 bg-blue-100' },
  departed: { label: 'Despegado', color: 'text-gray-700 bg-gray-100' },
};

export default async function FlightDetailPage({ params }) {
  const { id } = await params;
  const flight = await getFlight(id);

  if (!flight) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">Vuelo no encontrado.</p>
        <Link href="/" className="text-blue-600 hover:underline mt-4 inline-block">
          ← Volver al listado
        </Link>
      </div>
    );
  }

  const statusInfo = STATUS_LABELS[flight.status] ?? { label: flight.status, color: 'bg-gray-100 text-gray-700' };

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
        ← Volver al listado
      </Link>

      <div className="bg-white border border-gray-200 rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-800">
            {flight.origin} → {flight.destination}
          </h1>
          <span className={`text-sm font-semibold px-3 py-1 rounded-full ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <dt className="font-medium text-gray-500">ID del vuelo</dt>
            <dd className="font-mono text-xs mt-0.5 break-all">{flight.id}</dd>
          </div>
          <div>
            <dt className="font-medium text-gray-500">Hora de salida</dt>
            <dd className="mt-0.5">{new Date(flight.time_departure).toLocaleString('es-ES')}</dd>
          </div>
          <div>
            <dt className="font-medium text-gray-500">Origen</dt>
            <dd className="mt-0.5 font-semibold">{flight.origin}</dd>
          </div>
          <div>
            <dt className="font-medium text-gray-500">Destino</dt>
            <dd className="mt-0.5 font-semibold">{flight.destination}</dd>
          </div>
        </dl>

        {/* FlightActions es un Client Component — solo se muestra si está logueado */}
        <FlightActions flight={flight} />
      </div>
    </div>
  );
}
