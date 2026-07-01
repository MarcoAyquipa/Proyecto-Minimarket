import React, { useState, useEffect } from 'react';

export default function GestorCatalogo() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [formData, setFormData] = useState({
    codigo_barras: '',
    nombre: '',
    precio_costo: '',
    margen_ganancia: '',
    precio_actual: '',
    porcentaje_retiro: '0',
    stock: ''
  });
  const [notificacion, setNotificacion] = useState({ mostrar: false, texto: '' });

  const lanzarNotificacion = (texto) => {
    setNotificacion({ mostrar: true, texto });
    setTimeout(() => setNotificacion({ mostrar: false, texto: '' }), 3000);
  };

  const cargarCatalogo = async () => {
    try {
      const token = localStorage.getItem('tokenMinimarket');
      const respuesta = await fetch('http://localhost:3000/api/productos/todos', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (respuesta.ok) {
        const data = await respuesta.json();
        setProductos(data);
      }
    } catch (error) {
      lanzarNotificacion('Error al cargar el inventario.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCatalogo();
  }, []);

// Función inteligente bidireccional
  const manejarCambio = (e) => {
    const { name, value } = e.target;
    let nuevosDatos = { ...formData, [name]: value };

    const costo = parseFloat(nuevosDatos.precio_costo) || 0;

    // Si modifica el % de ganancia, calculamos el precio de venta exacto
    if (name === 'margen_ganancia') {
      const margen = parseFloat(value) || 0;
      if (costo > 0) {
        nuevosDatos.precio_actual = (costo * (1 + (margen / 100))).toFixed(2);
      }
    } 
    // Si modifica el precio de venta (ej: para redondear), recalculamos el % real
    else if (name === 'precio_actual') {
      const venta = parseFloat(value) || 0;
      if (costo > 0 && venta >= costo) {
        nuevosDatos.margen_ganancia = (((venta - costo) / costo) * 100).toFixed(2);
      }
    }
    // Si modifica el costo, actualizamos la venta manteniendo el % que ya estaba escrito
    else if (name === 'precio_costo') {
      const margen = parseFloat(nuevosDatos.margen_ganancia) || 0;
      if (margen > 0) {
        nuevosDatos.precio_actual = (parseFloat(value) * (1 + (margen / 100))).toFixed(2);
      }
    }

    setFormData(nuevosDatos);
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('tokenMinimarket');
      const respuesta = await fetch('http://localhost:3000/api/productos', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify(formData)
      });

      if (respuesta.ok) {
        lanzarNotificacion('Producto registrado con éxito.');
        setFormData({ codigo_barras: '', nombre: '', precio_costo: '',margen_ganancia:'', precio_actual: '', porcentaje_retiro: '0', stock: '' });
        cargarCatalogo();
      } else {
        lanzarNotificacion('Error al guardar el producto.');
      }
    } catch (error) {
      lanzarNotificacion('Error de conexión.');
    }
  };

  // Cálculos dinámicos en caliente para el formulario
  const costo = parseFloat(formData.precio_costo) || 0;
  const venta = parseFloat(formData.precio_actual) || 0;
  const margenPesos = venta > costo ? venta - costo : 0;
  const margenPorcentaje = costo > 0 ? (margenPesos / costo) * 100 : 0;

  return (
    <div className="p-6 relative">
      
      {notificacion.mostrar && (
        <div className="fixed top-24 right-6 z-50 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl shadow-2xl font-bold text-sm">
          ✅ {notificacion.texto}
        </div>
      )}

      <header className="mb-6">
        <h1 className="text-3xl font-black text-slate-800">Catálogo e Inventario analítico</h1>
        <p className="text-slate-500 font-medium mt-1">Gestión avanzada de márgenes y proyecciones de rentabilidad</p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* FORMULARIO AVANZADO */}
        <div className="xl:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100">
            <h2 className="text-lg font-bold text-slate-700 mb-5 border-b border-slate-100 pb-3">Nuevo Ítem</h2>
            
            <form onSubmit={guardarProducto} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Código de Barras</label>
                <input type="text" name="codigo_barras" required value={formData.codigo_barras} onChange={manejarCambio} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 font-medium text-slate-700" />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Descripción del Producto</label>
                <input type="text" name="nombre" required value={formData.nombre} onChange={manejarCambio} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 font-medium text-slate-700" placeholder="Ej: Galletitas de Agua 200g" />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Costo ($)</label>
                  <input type="number" step="0.01" name="precio_costo" required value={formData.precio_costo} onChange={manejarCambio} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 font-bold text-slate-700" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">% Ganancia</label>
                  <input type="number" step="0.01" name="margen_ganancia" value={formData.margen_ganancia} onChange={manejarCambio} className="w-full px-3 py-2 bg-indigo-50 border border-indigo-200 rounded-xl outline-none focus:border-indigo-500 font-bold text-indigo-700" placeholder="Ej: 30" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Venta Final ($)</label>
                  <input type="number" step="0.01" name="precio_actual" required value={formData.precio_actual} onChange={manejarCambio} className="w-full px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl outline-none focus:border-emerald-500 font-bold text-emerald-700" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">% Retiro Dueño</label>
                  <input type="number" min="0" max="100" name="porcentaje_retiro" required value={formData.porcentaje_retiro} onChange={manejarCambio} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 font-bold text-slate-700" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Stock Inicial</label>
                  <input type="number" name="stock" required value={formData.stock} onChange={manejarCambio} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 font-bold text-slate-700" />
                </div>
              </div>

              {/* Monitoreo en vivo del margen */}
              {costo > 0 && venta > 0 && (
                <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl grid grid-cols-2 text-center text-xs">
                  <div>
                    <p className="text-slate-400 font-bold">Margen neto</p>
                    <p className="text-lg font-black text-blue-600">${margenPesos.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 font-bold">Rendimiento</p>
                    <p className="text-lg font-black text-indigo-600">+{margenPorcentaje.toFixed(1)}%</p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">% Retiro Ganancia</label>
                  <input type="number" min="0" max="100" name="porcentaje_retiro" required value={formData.porcentaje_retiro} onChange={manejarCambio} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 font-bold text-slate-700" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Stock Inicial</label>
                  <input type="number" name="stock" required value={formData.stock} onChange={manejarCambio} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-blue-400 font-bold text-slate-700" />
                </div>
              </div>

              <button type="submit" className="w-full py-3.5 mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black rounded-xl shadow-lg shadow-blue-500/20 transition-all transform hover:-translate-y-0.5">
                💾 Registrar en Inventario
              </button>
            </form>
          </div>
        </div>

        {/* TABLA INVENTARIO */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col h-full">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 sticky top-0 border-b border-slate-100">
                <tr>
                  <th className="py-4 px-4 font-bold text-slate-400 text-xs uppercase">Producto</th>
                  <th className="py-4 px-4 font-bold text-slate-400 text-xs uppercase text-right">Costo</th>
                  <th className="py-4 px-4 font-bold text-slate-400 text-xs uppercase text-right">Venta</th>
                  <th className="py-4 px-4 font-bold text-slate-400 text-xs uppercase text-center">Margen</th>
                  <th className="py-4 px-4 font-bold text-slate-400 text-xs uppercase text-center">% Retiro</th>
                  <th className="py-4 px-4 font-bold text-slate-400 text-xs uppercase text-center">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {cargando ? (
                  <tr><td colSpan="6" className="py-12 text-center text-slate-400 font-medium">Procesando datos...</td></tr>
                ) : (
                  productos.map((prod) => {
                    const mPesos = prod.precio_actual - prod.precio_costo;
                    const mPorc = prod.precio_costo > 0 ? (mPesos / prod.precio_costo) * 100 : 0;
                    return (
                      <tr key={prod.id} className="hover:bg-slate-50/80 transition-colors text-sm">
                        <td className="py-4 px-4">
                          <p className="font-bold text-slate-700">{prod.nombre}</p>
                          <p className="text-xs text-slate-400 font-mono">{prod.codigo_barras}</p>
                        </td>
                        <td className="py-4 px-4 text-right text-slate-500 font-medium">${parseFloat(prod.precio_costo).toFixed(2)}</td>
                        <td className="py-4 px-4 text-right font-bold text-slate-700">${parseFloat(prod.precio_actual).toFixed(2)}</td>
                        <td className="py-4 px-4 text-center">
                          <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md font-bold">
                            +{mPorc.toFixed(0)}%
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center text-slate-600 font-bold">{parseInt(prod.porcentaje_retiro)}%</td>
                        <td className="py-4 px-4 text-center">
                          <span className={`px-2 py-1 rounded-md font-bold text-xs ${prod.stock <= 5 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                            {prod.stock} u.
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}