import React, { useState, useEffect, useRef } from 'react';

export default function PuntoDeVenta() {
  const [carrito, setCarrito] = useState([]);
  const [codigoBuscado, setCodigoBuscado] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [metodoPago, setMetodoPago] = useState('Efectivo');
  const [montoEntregado, setMontoEntregado] = useState('');
  
  // Estados para reemplazar las ventanas emergentes
  const [notificacion, setNotificacion] = useState({ mostrar: false, texto: '', tipo: 'exito' });
  const [mostrarConfirmarAnular, setMostrarConfirmarAnular] = useState(false);

  const inputBuscadorRef = useRef(null);

  // Función para lanzar una tarjeta de notificación temporal
  const mostrarTarjetaNotificacion = (texto, tipo = 'exito') => {
    setNotificacion({ mostrar: true, texto, tipo });
    setTimeout(() => {
      setNotificacion(actual => ({ ...actual, mostrar: false }));
    }, 3000); // Se oculta sola tras 3 segundos
  };

  const manejarBusqueda = async (e) => {
    e.preventDefault();
    if (!codigoBuscado.trim()) return;

    try {
      const respuesta = await fetch(`http://localhost:3000/api/productos/${codigoBuscado}`);
      
      if (respuesta.ok) {
        const productoReal = await respuesta.json();
        
        if (productoReal.stock <= 0) {
          mostrarTarjetaNotificacion(`Atención: "${productoReal.nombre}" figura sin stock.`, 'alerta');
        }

        setCarrito((actual) => {
          const existe = actual.find(item => item.id === productoReal.id);
          if (existe) {
            return actual.map(item => 
              item.id === productoReal.id ? { ...item, cantidad: item.cantidad + 1 } : item
            );
          }
          return [...actual, { ...productoReal, cantidad: 1 }];
        });
      } else {
        mostrarTarjetaNotificacion('Producto no encontrado en el inventario.', 'error');
      }
    } catch (error) {
      mostrarTarjetaNotificacion('Error de red al buscar el producto.', 'error');
    } finally {
      setCodigoBuscado('');
      if (inputBuscadorRef.current) inputBuscadorRef.current.focus();
    }
  };

  const eliminarDelCarrito = (id) => {
    setCarrito(actual => actual.filter(item => item.id !== id));
    mostrarTarjetaNotificacion('Producto removido de la lista.', 'info');
  };

  const anularTicketCompleto = () => {
    setCarrito([]);
    setMostrarConfirmarAnular(false);
    mostrarTarjetaNotificacion('Ticket anulado por completo.', 'info');
  };

  const totalVenta = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);
  const vuelto = montoEntregado ? parseFloat(montoEntregado) - totalVenta : 0;

  const manejarConfirmacionVenta = async () => {
    if (carrito.length === 0) return;
    setProcesando(true);

    const payloadVenta = {
      total: totalVenta,
      metodo_pago: metodoPago,
      detalles: carrito.map(item => ({
        producto_id: item.id,
        cantidad: item.cantidad,
        precio_unitario: item.precio
      }))
    };

    try {
      const respuesta = await fetch('http://localhost:3000/api/ventas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadVenta)
      });

      if (respuesta.ok) {
        mostrarTarjetaNotificacion('¡Venta procesada y stock actualizado con éxito!', 'exito');
        setCarrito([]);
        setMetodoPago('Efectivo');
        setMontoEntregado('');
      } else {
        const errorData = await respuesta.json();
        mostrarTarjetaNotificacion(`Error: ${errorData.error}`, 'error');
      }
    } catch (error) {
      mostrarTarjetaNotificacion('Error crítico de conexión con el servidor.', 'error');
    } finally {
      setProcesando(false);
      if (inputBuscadorRef.current) inputBuscadorRef.current.focus();
    }
  };

  useEffect(() => {
    const escucharTeclado = (evento) => {
      if (evento.key === 'F12') {
        evento.preventDefault();
        if (carrito.length > 0 && !procesando && !(metodoPago === 'Efectivo' && vuelto < 0)) manejarConfirmacionVenta();
      }
      if (evento.key === 'Escape') {
        evento.preventDefault();
        if (carrito.length > 0) setMostrarConfirmarAnular(true);
      }
      if (evento.key === 'F2') {
        evento.preventDefault();
        if (inputBuscadorRef.current) inputBuscadorRef.current.focus();
      }
    };
    window.addEventListener('keydown', escucharTeclado);
    return () => window.removeEventListener('keydown', escucharTeclado);
  }, [carrito, procesando, metodoPago, vuelto]);

  return (
    <div className="p-4 sm:p-6 relative">
      
      {/* 1. TARJETA FLOTANTE DE NOTIFICACIÓN (TOAST COMPONENT) */}
      {notificacion.mostrar && (
        <div className={`fixed top-24 right-6 z-50 p-4 rounded-2xl shadow-2xl border flex items-center gap-3 animate-fade-in transition-all duration-300 max-w-md ${
          notificacion.tipo === 'exito' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
          notificacion.tipo === 'error' ? 'bg-rose-50 border-rose-200 text-rose-700' :
          notificacion.tipo === 'alerta' ? 'bg-amber-50 border-amber-200 text-amber-800' :
          'bg-blue-50 border-blue-200 text-blue-800'
        }`}>
          <span className="text-xl">
            {notificacion.tipo === 'exito' ? '✅' : notificacion.tipo === 'error' ? '❌' : '⚠️'}
          </span>
          <p className="font-bold text-sm">{notificacion.texto}</p>
        </div>
      )}

      {/* 2. TARJETA MODAL DE CONFIRMACIÓN (REEMPLAZA A WINDOW.CONFIRM) */}
      {mostrarConfirmarAnular && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 max-w-sm w-full animate-scale-up">
            <h3 className="text-xl font-black text-slate-800 mb-2">¿Anular ticket actual?</h3>
            <p className="text-slate-500 text-sm mb-6 font-medium">Esta acción vaciará por completo la lista actual de productos en la caja.</p>
            <div className="flex gap-3">
              <button onClick={() => setMostrarConfirmarAnular(false)} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-colors">
                Cancelar
              </button>
              <button onClick={anularTicketCompleto} className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl shadow-lg shadow-rose-500/20 transition-colors">
                Sí, vaciar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Banner de Atajos */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-4 rounded-2xl mb-6 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
        <span className="text-blue-800 font-bold flex items-center gap-2">🕹️ Atajos de Sistema</span>
        <div className="flex flex-wrap justify-center gap-3">
          <span className="text-sm text-blue-700"><kbd className="bg-white border border-blue-200 px-3 py-1 rounded-lg shadow-sm font-mono font-bold text-blue-600">F2</kbd> Buscar</span>
          <span className="text-sm text-blue-700"><kbd className="bg-white border border-blue-200 px-3 py-1 rounded-lg shadow-sm font-mono font-bold text-blue-600">ESC</kbd> Anular</span>
          <span className="text-sm text-blue-700"><kbd className="bg-white border border-blue-200 px-3 py-1 rounded-lg shadow-sm font-mono font-bold text-blue-600">F12</kbd> Cobrar</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Tabla y buscador (Mismo diseño premium anterior) */}
        <div className="xl:col-span-2 flex flex-col gap-6">
          <form onSubmit={manejarBusqueda} className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">🔍</div>
            <input 
              ref={inputBuscadorRef} type="text" placeholder="Escanear código o buscar producto..." value={codigoBuscado} onChange={(e) => setCodigoBuscado(e.target.value)} autoFocus
              className="w-full pl-12 pr-32 py-4 text-xl bg-white border-2 border-transparent shadow-md rounded-2xl focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all font-medium text-slate-700"
            />
            <button type="submit" className="absolute right-2 top-2 bottom-2 px-6 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl shadow-sm transition-colors">
              Agregar
            </button>
          </form>

          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex-1 min-h-[450px]">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/80 border-b border-slate-100">
                <tr>
                  <th className="py-4 px-6 font-bold text-slate-400 tracking-wider text-xs">Producto</th>
                  <th className="py-4 px-6 font-bold text-slate-400 tracking-wider text-xs text-right">Precio</th>
                  <th className="py-4 px-6 font-bold text-slate-400 tracking-wider text-xs text-center">Cant</th>
                  <th className="py-4 px-6 font-bold text-slate-400 tracking-wider text-xs text-right">Subtotal</th>
                  <th className="py-4 px-6 font-bold text-slate-400 tracking-wider text-xs text-center">X</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {carrito.length === 0 ? (
                  <tr><td colSpan="5" className="py-20 text-center text-slate-400 font-medium text-lg">El ticket está vacío</td></tr>
                ) : (
                  carrito.map((item) => (
                    <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-700">{item.nombre}</td>
                      <td className="py-4 px-6 text-right text-slate-500 font-medium">${item.precio}</td>
                      <td className="py-4 px-6 text-center">
                        <span className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-lg font-bold border border-slate-200">{item.cantidad}</span>
                      </td>
                      <td className="py-4 px-6 text-right font-black text-slate-800 text-lg">${item.precio * item.cantidad}</td>
                      <td className="py-4 px-6 text-center">
                        <button onClick={() => eliminarDelCarrito(item.id)} className="text-slate-300 hover:bg-rose-500 hover:text-white w-8 h-8 rounded-full flex items-center justify-center mx-auto transition-all">✕</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Panel de Cobro Derecho */}
        <div className="xl:col-span-1">
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sticky top-24 flex flex-col">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Resumen de Venta</h2>
            
            <div className="mb-6">
              <label className="block text-sm font-bold text-slate-700 mb-3">Método de Pago</label>
              <div className="grid grid-cols-2 gap-3">
                {['Efectivo', 'Mercado Pago', 'Débito', 'Crédito'].map((metodo) => (
                  <button
                    key={metodo} type="button" onClick={() => setMetodoPago(metodo)}
                    className={`py-3 px-2 text-sm font-bold rounded-xl border-2 transition-all ${
                      metodoPago === metodo ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold' : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {metodo}
                  </button>
                ))}
              </div>
            </div>

            {metodoPago === 'Efectivo' && (
              <div className="bg-slate-50 p-4 rounded-2xl mb-6 border border-slate-200">
                <label className="block text-sm font-bold text-slate-700 mb-2">Abona con:</label>
                <input
                  type="number" value={montoEntregado} onChange={(e) => setMontoEntregado(e.target.value)}
                  className="w-full px-4 py-2.5 text-xl font-black bg-white border-2 border-slate-200 rounded-xl outline-none focus:border-emerald-400 text-slate-700"
                  placeholder="0.00"
                />
                <div className="flex justify-between items-center mt-3 text-sm">
                  <span className="font-bold text-slate-500">Vuelto:</span>
                  {vuelto < 0 ? (
                    <span className="font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded">Faltan ${Math.abs(vuelto)}</span>
                  ) : (
                    <span className="font-black text-emerald-500 text-xl">${vuelto}</span>
                  )}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100">
              <p className="text-slate-400 font-bold text-xs mb-1">Total a cobrar</p>
              <div className="text-4xl font-black text-slate-800 mb-6">${totalVenta}</div>

              <button 
                onClick={manejarConfirmacionVenta}
                disabled={procesando || carrito.length === 0 || (metodoPago === 'Efectivo' && vuelto < 0)}
                className={`w-full py-4 text-lg font-black rounded-2xl transition-all flex justify-center items-center gap-2 ${
                  procesando || carrito.length === 0 || (metodoPago === 'Efectivo' && vuelto < 0)
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-500/20 hover:-translate-y-0.5'
                }`}
              >
                {procesando ? 'Procesando...' : '💳 CONFIRMAR VENTA'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}