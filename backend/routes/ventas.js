const express = require('express');
const router = express.Router();
const { sequelize, Venta, DetalleVenta, Producto } = require('../database');
const { verificarToken } = require('./auth');
const { Op } = require('sequelize');

// POST: Registrar venta y descontar stock
router.post('/', async (req, res) => {
  const { total, metodo_pago, detalles } = req.body;
  
  // Iniciamos la transacción controlada por Sequelize
  const t = await sequelize.transaction();

  try {
    // 1. Crear el encabezado de la venta
    const nuevaVenta = await Venta.create({ total, metodo_pago }, { transaction: t });

    // 2. Procesar los detalles y actualizar el stock de forma segura
    for (let item of detalles) {
      const prod = await Producto.findByPk(item.producto_id, { transaction: t });

      if (!prod) {
        throw new Error(`Producto con ID ${item.producto_id} no existe.`);
      }

      // Validación de stock rigurosa en backend
      if (prod.stock < item.cantidad) {
        throw new Error(`Stock insuficiente para "${prod.nombre}". Disponible: ${prod.stock}`);
      }

      // Descontamos la cantidad exacta
      prod.stock -= item.cantidad;
      await prod.save({ transaction: t });

      // Guardamos la línea de detalle
      await DetalleVenta.create({
        venta_id: nuevaVenta.id,
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario
      }, { transaction: t });
    }

    // Si todo salió bien, guardamos los cambios de forma definitiva
    await t.commit();
    res.status(201).json({ mensaje: 'Venta procesada exitosamente', id_venta: nuevaVenta.id });

  } catch (error) {
    // Si algo falló (como la falta de stock), deshacemos todo inmediatamente
    await t.rollback();
    console.error('Rollback ejecutado debido a:', error.message);
    res.status(400).json({ error: error.message || 'Error al procesar la transacción.' });
  }
});

// GET: Ver ventas de hoy para el Cierre de Caja
router.get('/hoy', verificarToken, async (req, res) => {
  try {
    // Buscamos transacciones del día actual usando fechas puras de JavaScript
    const hoyInicio = new Date();
    hoyInicio.setHours(0, 0, 0, 0);

    const hoyFin = new Date();
    hoyFin.setHours(23, 59, 59, 999);

    const ventasHoy = await Venta.findAll({
      where: {
        fecha_hora: {
          [Op.between]: [hoyInicio, hoyFin]
        }
      },
      order: [['fecha_hora', 'DESC']]
    });

    res.json(ventasHoy);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al generar el reporte del día.' });
  }
});

module.exports = router;