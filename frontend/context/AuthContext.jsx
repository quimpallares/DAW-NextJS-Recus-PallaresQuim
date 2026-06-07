'use client';

import { createContext, useContext, useReducer } from 'react';
import { useRouter } from 'next/navigation';

// Estado inicial
const initialState = {
  isAuthenticated: false,
  user: null,
  token: null,
};

// Reducer con las acciones LOGIN_SUCCESS y LOGOUT
function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return {
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
      };
    case 'LOGOUT':
      return initialState;
    default:
      return state;
  }
}

// Creamos el contexto
export const AuthContext = createContext(null);

// Provider que envuelve la app
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const router = useRouter();

  function login(user, token) {
    dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token } });
  }

  function logout() {
    dispatch({ type: 'LOGOUT' });
    router.push('/login');
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook para usar el contexto fácilmente
export function useAuth() {
  return useContext(AuthContext);
}
