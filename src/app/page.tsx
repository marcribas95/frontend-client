// Asegúrate de que este archivo esté en la ruta correcta para la página principal
// Si usas la estructura `app`, el archivo debería ser `app/page.tsx`
// Si usas `pages`, debería ser `pages/index.tsx`

// Si usas la estructura `app`:
"use client"; // Asegúrate de tener esto si la lógica de DatosUsuario es cliente-side
import DatosUsuario from '../components/DatosUsuario'; // Ajusta la ruta si es necesario

export default function Home() {
  return (
    <main className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-center text-blue-800 mb-8">
          Mi Portal Bancario
        </h1>
        <DatosUsuario />
      </div>
    </main>
  );
}

// Si usas la estructura `pages`, el código es el mismo, pero el archivo se llama `pages/index.tsx`
// No necesitas "use client" en el archivo de página padre en `app` si solo renderiza componentes estáticos o server components.