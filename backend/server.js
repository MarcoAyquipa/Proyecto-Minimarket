const express = require('express');
const cors = require('cors');
const { sequelize, Producto } = require('./database'); // <- PASO 3: Importamos la base de datos

const app = express();

// Middlewares principales
app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/api/estado', (req, res) => {
  res.json({ mensaje: 'Servidor del Minimarket operativo.' });
});

// Importación de rutas
const { router: authRoutes } = require('./routes/auth');
const ventasRoutes = require('./routes/ventas');
const productosRoutes = require('./routes/productos');

app.use('/api/auth', authRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/productos', productosRoutes);

const PUERTO = 3000;

// <- PASO 3: Sincronizamos los modelos con SQLite antes de escuchar peticiones
sequelize.sync({ force: true }).then(async () => {
  console.log('Base de datos SQLite sincronizada exitosamente.');

  // Cargamos los productos iniciales solo si la tabla está vacía
  const conteo = await Producto.count();
  if (conteo === 0) {
    await Producto.bulkCreate([
      { codigo_barras: '779123456789', nombre: 'Yerba Mate 1Kg', precio_actual: 3500.00, stock: 20 },
      { codigo_barras: '779987654321', nombre: 'Gaseosa Cola 2L', precio_actual: 2200.00, stock: 15 },
      { codigo_barras: '111', nombre: 'Pan Lactal', precio_actual: 1800.00, stock: 8 }
    ]);
    console.log('🌱 Productos de prueba cargados en SQLite.');
  }

  // Ahora que la base de datos está lista, encendemos el servidor
  app.listen(PUERTO, () => {
    console.log(`Servidor iniciado y escuchando en el puerto ${PUERTO}`);
  });
}).catch(err => {
  console.error('Error crítico al sincronizar la base de datos:', err);
});