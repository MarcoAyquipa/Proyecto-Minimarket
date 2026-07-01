import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';

import PuntoDeVenta from './components/PuntoDeVenta';
import GestorCatalogo from './components/GestorCatalogo';
import Login from './components/Login';
import CierreDeCaja from './components/CierreDeCaja';

export default function App() {
  const [esAdmin, setEsAdmin] = useState(false);
  
  // Estados para controlar las tarjetas de interfaz (remplazan alerts de logout)
  const [mostrarConfirmarLogout, setMostrarConfirmarLogout] = useState(false);
  const [notificacion, setNotificacion] = useState({ mostrar: false, texto: '' });

  useEffect(() => {
    const token = localStorage.getItem('tokenMinimarket');
    if (token) setEsAdmin(true);
  }, []);

  // Función para lanzar la notificación flotante al cerrar sesión
  const lanzarNotificacion = (texto) => {
    setNotificacion({ mostrar: true, texto });
    setTimeout(() => {
      setNotificacion({ mostrar: false, texto: '' });
    }, 3000);
  };

  // Abre la tarjeta de confirmación en lugar del confirm() del navegador
  const solicitarCerrarSesion = () => {
    setMostrarConfirmarLogout(true);
  };

  // Ejecuta la salida real si el usuario confirma en la tarjeta
  const confirmarCerrarSesion = () => {
    localStorage.removeItem('tokenMinimarket');
    setEsAdmin(false);
    setMostrarConfirmarLogout(false);
    lanzarNotificacion('Sesión cerrada correctamente.');
    
    // Redirección limpia al home de la caja
    window.location.href = '/';
  };

  // Componente interno para manejar los botones activos del menú
  const NavLink = ({ to, children }) => {
    const location = useLocation();
    const activo = location.pathname === to;
    return (
      <Link 
        to={to} 
        className={`px-4 py-2 rounded-full font-semibold transition-all duration-300 ${
          activo 
            ? 'bg-blue-500 text-white shadow-md' 
            : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }`}
      >
        {children}
      </Link>
    );
  };

  const MenuSuperior = () => (
    <nav className="bg-gradient-to-r from-slate-900 to-slate-800 p-4 shadow-xl border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-8">
          <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 tracking-tight">
            🏪 MiniMarket
          </h2>
          
          <div className="flex gap-2">
            <NavLink to="/">Caja Principal</NavLink>
            {esAdmin && (
              <>
                <NavLink to="/catalogo">Catálogo</NavLink>
                <NavLink to="/cierre">Cierre de Caja</NavLink>
              </>
            )}
          </div>
        </div>

        <div>
          {!esAdmin ? (
            <Link to="/login" className="bg-white/10 hover:bg-white/20 text-white px-5 py-2 rounded-full font-bold backdrop-blur-sm transition-all border border-white/10">
              Acceso Admin
            </Link>
          ) : (
            <button 
              onClick={solicitarCerrarSesion} 
              className="bg-rose-500/10 hover:bg-rose-500 hover:shadow-[0_0_15px_rgba(244,63,94,0.5)] text-rose-400 hover:text-white px-5 py-2 rounded-full font-bold transition-all border border-rose-500/20 cursor-pointer"
            >
              Cerrar Sesión
            </button>
          )}
        </div>
      </div>
    </nav>
  );

  const RutaProtegida = ({ children }) => esAdmin ? children : <Navigate to="/login" />;

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f8fafc] font-sans selection:bg-blue-200 relative">
        <MenuSuperior />
        
        {/* A. TARJETA FLOTANTE DE NOTIFICACIÓN (TOAST DE ÉXITO) */}
        {notificacion.mostrar && (
          <div className="fixed top-24 right-6 z-50 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in max-w-sm">
            <span className="text-xl">ℹ️</span>
            <p className="font-bold text-sm">{notificacion.texto}</p>
          </div>
        )}

        {/* B. TARJETA MODAL PARA CONFIRMAR EL CIERRE DE SESIÓN */}
        {mostrarConfirmarLogout && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 max-w-sm w-full animate-scale-up">
              <h3 className="text-xl font-black text-slate-800 mb-2">¿Cerrar sesión?</h3>
              <p className="text-slate-500 text-sm mb-6 font-medium">Perderá el acceso temporal al panel de administración y al visor de cierres de caja.</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setMostrarConfirmarLogout(false)} 
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmarCerrarSesion} 
                  className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-500/20 transition-colors cursor-pointer"
                >
                  Sí, salir
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="max-w-7xl mx-auto py-6">
          <Routes>
            <Route path="/" element={<PuntoDeVenta />} />
            <Route path="/login" element={!esAdmin ? <Login setEsAdmin={setEsAdmin} /> : <Navigate to="/" />} />
            <Route path="/catalogo" element={<RutaProtegida><GestorCatalogo /></RutaProtegida>} />
            <Route path="/cierre" element={<RutaProtegida><CierreDeCaja /></RutaProtegida>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}