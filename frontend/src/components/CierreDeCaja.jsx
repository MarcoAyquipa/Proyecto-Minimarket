import React, { useState, useEffect } from 'react';

export default function CierreDeCaja() {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorSesion, setErrorSesion] = useState(false);

  useEffect(() => {
    const cargarMétricasDelNegocio = async () => {
      try {
        const token = localStorage.getItem('tokenMinimarket');
        
        // 1. Traer ventas de hoy
        const resVentas = await fetch('http://localhost:3000/api/ventas/hoy', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        // 2. Traer todos los productos para auditar el capital global
        const resProductos = await fetch('http://localhost:3000/api/productos/todos', {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (resVentas.ok && resProductos.ok) {
          const dataVentas = await resVentas.json();
          const dataProd = await resProductos.json();
          setVentas(dataVentas);
          setProductos(dataProd);
        } else if (resVentas.status === 401 || resVentas.status === 403) {
          setErrorSesion(true);
        } else {
          alert('Error interno al compilar los reportes.');
        }
      } catch (error) {
        setErrorSesion(true);
      } finally {
        setCargando(false);
      }
    };

    cargarMétricasDelNegocio();
  }, []);

  if (errorSesion) {
    return (
      <div className="p-10 text-center">
        <div className="bg-rose-50 text-rose-700 p-8 rounded-2xl border border-rose-200 inline-block font-bold">
          Acceso Denegado o Sesión Expirada.
        </div>
      </div>
    );
  }

  // --- CÁLCULOS DE CAJA DIARIA ---
  const totalesCaja = ventas.reduce((acc, venta) => {
    acc.totalGeneral += parseFloat(venta.total);
    if (venta.metodo_pago === 'Efectivo') acc.efectivo += parseFloat(venta.total);
    if (venta.metodo_pago === 'Mercado Pago') acc.mercadoPago += parseFloat(venta.total);
    if (['Débito', 'Crédito'].includes(venta.metodo_pago)) acc.tarjeta += parseFloat(venta.total);
    return acc;
  }, { totalGeneral: 0, efectivo: 0, mercadoPago: 0, tarjeta: 0 });

  // --- CÁLCULOS MACROECONÓMICOS DEL INVENTARIO GLOBAL ---
  const macroIndicadores = productos.reduce((acc, prod) => {
    const stock = parseInt(prod.stock) || 0;
    const costo = parseFloat(prod.precio_costo) || 0;
    const venta = parseFloat(prod.precio_actual) || 0;
    const porcRetiro = parseFloat(prod.porcentaje_retiro) || 0;

    const inversionItem = costo * stock;
    const gananciaItemEsperada = (venta - costo) * stock;
    
    // De la ganancia de este ítem, calculamos cuánto se retira y cuánto se reinvierte
    const retiroItem = gananciaItemEsperada * (porcRetiro / 100);
    const reinversionGananciaItem = gananciaItemEsperada - retiroItem;

    acc.inversionTotal += inversionItem;
    acc.gananciaEsperadaTotal += gananciaItemEsperada;
    
    // La reinversión total del negocio es recuperar la inversión inicial de costo + la ganancia retenida
    acc.reinversionNegocioTotal += inversionItem + reinversionGananciaItem;

    return acc;
  }, { inversionTotal: 0, gananciaEsperadaTotal: 0, reinversionNegocioTotal: 0 });

  return (
    <div className="p-6">
      <header className="mb-8">
        <h1 className="text-3xl font-black text-slate-800">Cierre de Caja e Indicadores Globales</h1>
        <p className="text-slate-500 font-medium mt-1">Auditoría en tiempo real del flujo financiero y activos del comercio</p>
      </header>

      {cargando ? (
        <div className="text-center py-10 text-xl font-bold text-slate-400">Compilando libro contable...</div>
      ) : (
        <>
          {/* SECCIÓN A: AUDITORÍA DE PATRIMONIO E INVERSIONES GLOBALES */}
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Estado de Capital e Inversión (Activos Metálicos)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl shadow-xl text-white">
              <h3 className="text-slate-400 text-xs font-bold uppercase mb-1">Inversión Total Inmovilizada</h3>
              <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-300">
                ${macroIndicadores.inversionTotal.toFixed(2)}
              </p>
              <p className="text-[10px] text-slate-400 mt-2">Capital neto invertido en la compra de mercadería disponible</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100">
              <h3 className="text-slate-400 text-xs font-bold uppercase mb-1">Ganancia Total Esperada</h3>
              <p className="text-3xl font-black text-emerald-600">
                ${macroIndicadores.gananciaEsperadaTotal.toFixed(2)}
              </p>
              <p className="text-[10px] text-slate-400 mt-2">Utilidad neta proyectada tras liquidar el stock actual</p>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100">
              <h3 className="text-slate-400 text-xs font-bold uppercase mb-1">Fondo Obligatorio de Reinversión</h3>
              <p className="text-3xl font-black text-indigo-600">
                ${macroIndicadores.reinversionNegocioTotal.toFixed(2)}
              </p>
              <p className="text-[10px] text-slate-400 mt-2">Capital de resguardo (Costo + Utilidad Retenida) para recomprar stock</p>
            </div>
          </div>

          {/* SECCIÓN B: FLUJO DE CAJA DIARIO TRADICIONAL */}
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Movimiento de Caja Diaria</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-5 rounded-2xl shadow-md border border-slate-100">
              <h4 className="text-slate-400 text-xs font-bold uppercase mb-1">Total Ventas</h4>
              <p className="text-2xl font-black text-slate-800">${totalesCaja.totalGeneral.toFixed(2)}</p>
            </div>
            <div className="bg-emerald-50/60 p-5 rounded-2xl shadow-sm border border-emerald-100">
              <h4 className="text-emerald-800 text-xs font-bold uppercase mb-1">Efectivo Físico</h4>
              <p className="text-2xl font-black text-emerald-600">${totalesCaja.efectivo.toFixed(2)}</p>
            </div>
            <div className="bg-blue-50/60 p-5 rounded-2xl shadow-sm border border-blue-100">
              <h4 className="text-blue-800 text-xs font-bold uppercase mb-1">Mercado Pago</h4>
              <p className="text-2xl font-black text-blue-600">${totalesCaja.mercadoPago.toFixed(2)}</p>
            </div>
            <div className="bg-purple-50/60 p-5 rounded-2xl shadow-sm border border-purple-100">
              <h4 className="text-purple-800 text-xs font-bold uppercase mb-1">Tarjetas</h4>
              <p className="text-2xl font-black text-purple-600">${totalesCaja.tarjeta.toFixed(2)}</p>
            </div>
          </div>

          {/* TABLA DE HISTORIAL */}
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="py-4 px-6 font-bold text-slate-400 text-xs uppercase">Nro. Ticket</th>
                  <th className="py-4 px-6 font-bold text-slate-400 text-xs uppercase">Hora</th>
                  <th className="py-4 px-6 font-bold text-slate-400 text-xs uppercase text-center">Método</th>
                  <th className="py-4 px-6 font-bold text-slate-400 text-xs uppercase text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-sm">
                {ventas.length === 0 ? (
                  <tr><td colSpan="4" className="py-8 text-center text-slate-400 italic font-medium">No se registran transacciones el día de hoy.</td></tr>
                ) : (
                  ventas.map((venta) => (
                    <tr key={venta.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-700">#{venta.id}</td>
                      <td className="py-4 px-6 text-slate-500">
                        {new Date(venta.fecha_hora).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} Hs.
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          venta.metodo_pago === 'Efectivo' ? 'bg-emerald-50 text-emerald-700' :
                          venta.metodo_pago === 'Mercado Pago' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
                        }`}>{venta.metodo_pago}</span>
                      </td>
                      <td className="py-4 px-6 text-right font-black text-slate-800">${parseFloat(venta.total).toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}