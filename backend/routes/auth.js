const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

// En la vida real esto va en un archivo .env por seguridad
const SECRETO_JWT = 'clave_secreta_minimarket';

// RUTA: POST /api/auth/login
router.post('/login', (req, res) => {
  const { usuario, password } = req.body;

  // Credenciales estáticas para el MVP
  if (usuario === 'admin' && password === 'minimarket123') {
    const token = jwt.sign(
      { rol: 'administrador', usuario: 'admin' }, 
      SECRETO_JWT, 
      { expiresIn: '8h' } // El turno de trabajo
    );
    res.json({ mensaje: 'Login exitoso', token });
  } else {
    res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }
});

// MIDDLEWARE: El "patovica" para proteger rutas sensibles
const verificarToken = (req, res, next) => {
  const token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({ error: 'Acceso denegado. Se requiere token.' });
  }

  try {
    const tokenLimpio = token.split(' ')[1]; 
    const verificado = jwt.verify(tokenLimpio, SECRETO_JWT);
    req.usuario = verificado; 
    next(); 
  } catch (error) {
    res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

module.exports = { router, verificarToken };