'use client';

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function Header() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="bg-blue-700 text-white shadow-md">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-wide hover:text-blue-200 transition">
          ✈️ FlightBoard
        </Link>

        <nav className="flex items-center gap-4 text-sm">
          {isAuthenticated ? (
            <>
              <span className="text-blue-200">Hola, {user?.name || user?.email}</span>
              <button
                onClick={logout}
                className="bg-white text-blue-700 font-semibold px-3 py-1 rounded hover:bg-blue-100 transition cursor-pointer"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="bg-white text-blue-700 font-semibold px-3 py-1 rounded hover:bg-blue-100 transition cursor-pointer"
            >
              Iniciar sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
