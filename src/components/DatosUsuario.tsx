'use client';

import { useState, useEffect } from 'react';

interface Usuario {
  id: string;
  nombre: string;
  email: string;
  numero_cuenta: string;
  saldo_disponible: number;
  ultima_actualizacion: string;
}

const usuarioMock: Usuario = {
  id: '1',
  nombre: 'Ana García López',
  email: 'ana.garcia@email.com',
  numero_cuenta: 'ES12 3456 7890 1234 5678',
  saldo_disponible: 4750.50,
  ultima_actualizacion: new Date().toISOString(),
};

// Usar la variable de entorno para la URL base de la API
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '/api';

export default function DatosUsuario() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsuario = async () => {
      try {
        console.log('🔗 Conectando a:', `${API_BASE_URL}/usuario`);
        const respuesta = await fetch(`${API_BASE_URL}/usuario`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        console.log('📊 Respuesta HTTP:', respuesta.status, respuesta.statusText);

        if (!respuesta.ok) {
          throw new Error(`Error ${respuesta.status}: ${respuesta.statusText}`);
        }

        const datos = await respuesta.json();
        console.log('✅ Datos recibidos:', datos);
        setUsuario(datos);
        setError(null);
      } catch (error) {
        console.error('❌ Error obteniendo datos de la API:', error);
        setError('No se pudieron cargar los datos en tiempo real. Mostrando datos de ejemplo.');
        setUsuario(usuarioMock);
      } finally {
        setCargando(false);
      }
    };

    fetchUsuario();
  }, []);

  if (cargando) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-6 text-center">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
          <div className="h-8 bg-gray-200 rounded w-1/4 mx-auto"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
        </div>
        <p className="mt-4 text-gray-600">Cargando datos del usuario...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-6">
      {error && (
        <div className="mb-6 p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg">
          <div className="flex items-center">
            <span className="text-xl mr-2">⚠️</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">Datos Personales</h2>
        <div className="space-y-3">
          <p><strong className="text-gray-700">Nombre:</strong> <span className="ml-2">{usuario?.nombre}</span></p>
          <p><strong className="text-gray-700">Email:</strong> <span className="ml-2">{usuario?.email}</span></p>
          <p><strong className="text-gray-700">Número de Cuenta:</strong> <span className="ml-2 font-mono">{usuario?.numero_cuenta}</span></p>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">Saldo Disponible</h2>
        <p className="text-4xl font-bold text-green-600 mb-2">{usuario?.saldo_disponible.toFixed(2)} €</p>
        <p className="text-sm text-gray-500">
          Actualizado: {usuario ? new Date(usuario.ultima_actualizacion).toLocaleString('es-ES') : 'N/A'}
        </p>
      </section>

      <div className="mt-6 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          💡 <strong>Nota:</strong> Los datos se cargan desde {error ? 'ejemplo' : 'la base de datos PostgreSQL'}
        </p>
      </div>
    </div>
  );
}