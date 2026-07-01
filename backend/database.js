const { Sequelize, DataTypes } = require('sequelize');

// Inicializamos Sequelize apuntando a un archivo local de SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite', // Se creará solo aquí adentro
  logging: false // Evita textos molestos de SQL en la terminal
});

// MODELO: Productos (Estructura Expandida)
const Producto = sequelize.define('Producto', {
  codigo_barras: { type: DataTypes.STRING, unique: true, allowNull: false },
  nombre: { type: DataTypes.STRING, allowNull: false },
  precio_costo: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0.00 }, // Nuevo
  precio_actual: { type: DataTypes.DECIMAL(10, 2), allowNull: false }, // Precio de venta
  porcentaje_retiro: { type: DataTypes.DECIMAL(5, 2), allowNull: false, defaultValue: 0.00 }, // Nuevo
  stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }
}, { timestamps: false });

// MODELO: Ventas (Encabezado)
const Venta = sequelize.define('Venta', {
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  metodo_pago: { type: DataTypes.STRING, allowNull: false },
  fecha_hora: { type: DataTypes.DATE, defaultValue: Sequelize.NOW }
}, { timestamps: false });

// MODELO: Detalle de Venta
const DetalleVenta = sequelize.define('DetalleVenta', {
  cantidad: { type: DataTypes.INTEGER, allowNull: false },
  precio_unitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
}, { timestamps: false });

// --- CONFIGURACIÓN DE RELACIONES (CONSTRICCIONES Y LLAVES FORÁNEAS) ---
Venta.hasMany(DetalleVenta, { foreignKey: 'venta_id', as: 'detalles' });
DetalleVenta.belongsTo(Venta, { foreignKey: 'venta_id' });

Producto.hasMany(DetalleVenta, { foreignKey: 'producto_id' });
DetalleVenta.belongsTo(Producto, { foreignKey: 'producto_id', as: 'producto' });

module.exports = { sequelize, Producto, Venta, DetalleVenta };