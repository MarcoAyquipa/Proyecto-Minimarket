const express = require('express');
const router = express.Router();
const { Producto } = require('../database');
const { verificarToken } = require('./auth');

// POST: Cargar nuevo producto con variables financieras
router.post('/', verificarToken, async (req, res) => {
  try {
    const { codigo_barras, nombre, precio_costo, precio_actual, porcentaje_retiro, stock } = req.body;
    const nuevo = await Producto.create({
      codigo_barras,
      nombre,
      precio_costo: parseFloat(precio_costo),
      precio_actual: parseFloat(precio_actual),
      porcentaje_retiro: parseFloat(porcentaje_retiro),
      stock: parseInt(stock)
    });
    res.status(201).json(nuevo);
  } catch (error) {
    res.status(500).json({ error: 'Error al guardar. Verifique duplicados.' });
  }
});

// GET: Obtener todo el catálogo
router.get('/todos', verificarToken, async (req, res) => {
  try {
    const lista = await Producto.findAll({ order: [['id', 'DESC']] });
    res.json(lista);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar catálogo.' });
  }
});

// GET: Buscar por código para la caja
router.get('/:codigo', async (req, res) => {
  try {
    const prod = await Producto.findOne({ where: { codigo_barras: req.params.codigo } });
    if (prod) {
      res.json({ 
        id: prod.id, 
        nombre: prod.nombre, 
        precio: prod.precio_actual, 
        precio_costo: prod.precio_costo,
        stock: prod.stock 
      });
    } else {
      res.status(404).json({ error: 'No encontrado' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Error en servidor.' });
  }
});

module.exports = router;