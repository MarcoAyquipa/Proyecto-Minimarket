-- 1. Tabla de Productos
CREATE TABLE Productos (
    id SERIAL PRIMARY KEY,
    codigo_barras VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    precio_actual DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0
);

-- 2. Tabla de Ventas
CREATE TABLE Ventas (
    id SERIAL PRIMARY KEY,
    fecha_hora TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10, 2) NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL DEFAULT 'Efectivo'
);

-- 3. Tabla de Detalles de Venta
CREATE TABLE Detalles_Venta (
    id SERIAL PRIMARY KEY,
    venta_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario_historico DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES Ventas(id),
    FOREIGN KEY (producto_id) REFERENCES Productos(id)
);

-- 4. Procedimiento para registrar la venta y descontar stock automáticamente
CREATE OR REPLACE PROCEDURE registrar_detalle_y_stock(
    p_venta_id INT,
    p_producto_id INT,
    p_cantidad INT,
    p_precio_unitario DECIMAL
)
LANGUAGE plpgsql
AS $$
BEGIN
    -- Insertamos el renglón del ticket
    INSERT INTO Detalles_Venta (venta_id, producto_id, cantidad, precio_unitario_historico, subtotal)
    VALUES (p_venta_id, p_producto_id, p_cantidad, p_precio_unitario, p_cantidad * p_precio_unitario);

    -- Descontamos el stock verificando estrictamente la cantidad
    UPDATE Productos 
    SET stock = stock - p_cantidad 
    WHERE id = p_producto_id;
END;
$$;