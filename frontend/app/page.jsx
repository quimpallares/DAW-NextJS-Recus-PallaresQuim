// Server Component con ISR — llama a GET /flights en el servidor
import FlightsListClient from '@/components/FlightsListClient';

const API_BASE = process.env.API_BASE_URL || 'http://localhost:4000';

// ISR: revalida cada 60 segundos
export const revalidate = 60;

async function getFlights() {
  const res = await fetch(`${API_BASE}/api/v1/flights?limit=100`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    // Si la API no responde, devolvemos array vacío en lugar de romper la página
    return [];
  }

  const json = await res.json();
  return Array.isArray(json) ? json : (json.data ?? []);
}

export default async function HomePage() {
  const flights = await getFlights();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">✈️ FlightBoard</h1>
        <p className="text-gray-500 mt-1">
          {flights.length} vuelo{flights.length !== 1 ? 's' : ''} disponible{flights.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Pasamos los datos del servidor al componente cliente */}
      <FlightsListClient initialFlights={flights} />
    </div>
  );
}
