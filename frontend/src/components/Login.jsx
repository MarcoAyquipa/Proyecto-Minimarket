import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login({ setEsAdmin }) {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensajeError, setMensajeError] = useState(''); // Estado para errores visuales
  const navigate = useNavigate();

  const manejarLogin = async (e) => {
    e.preventDefault();
    setCargando(true);
    setMensajeError('');

    try {
      const respuesta = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password })
      });

      const data = await respuesta.json();

      if (respuesta.ok) {
        localStorage.setItem('tokenMinimarket', data.token);
        setEsAdmin(true); // Cambia el menú superior al instante
        navigate('/'); // Te redirige a la caja de forma fluida
      } else {
        setMensajeError(data.error || 'Credenciales incorrectas.');
      }
    } catch (error) {
      setMensajeError('Error al intentar conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] bg-[#f8fafc] animate-fade-in">
      <div className="bg-white p-8 rounded-3xl shadow-2xl shadow-slate-200/50 border border-slate-100 w-full max-w-md">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-slate-800">Acceso Admin</h2>
          <p className="text-slate-500 font-medium mt-2">Ingrese sus credenciales para continuar</p>
        </div>

        {/* Mensaje de error integrado, sin alert() */}
        {mensajeError && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-sm font-bold text-center">
            {mensajeError}
          </div>
        )}

        <form onSubmit={manejarLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Usuario</label>
            <input 
              type="text" required value={usuario} onChange={(e) => setUsuario(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none transition-all font-medium text-slate-700"
              placeholder="admin"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Contraseña</label>
            <input 
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-400 outline-none transition-all font-medium text-slate-700"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit" disabled={cargando}
            className={`w-full py-4 rounded-xl text-white font-black text-lg transition-all duration-300 transform ${
              cargando ? 'bg-slate-300 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-xl shadow-blue-500/30 hover:-translate-y-1'
            }`}
          >
            {cargando ? 'Verificando...' : 'Ingresar al Sistema'}
          </button>
        </form>
      </div>
    </div>
  );
}