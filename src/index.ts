import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { authService } from './services/auth.service';
import { pool } from './config/db'; // Asegúrate de importar tu pool arriba
import { loginUsuario } from './controllers/auth.controller'; // Ajusta la ruta a donde tengas tu controlador
import { verificarToken, AuthRequest } from './middlewares/auth.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware IMPORTANTÍSIMO: Permite que Express entienda el formato JSON que mandes desde Postman
app.use(express.json());

// --- AQUÍ EMPIEZAN TUS ENDPOINTS ---

// 1. Endpoint de prueba básico (GET)
app.get('/api/ping', (req: Request, res: Response) => {
  res.json({ mensaje: 'El servidor está funcionando correctamente 🚀' });
});

// 2. Endpoint para Registrar usuario (POST)
app.post('/api/registro', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    
    // Pequeña validación para asegurar que nos mandan todo
    if (!email || !password) {
      res.status(400).json({ error: 'El email y el password son obligatorios' });
      return;
    }

    // Llamamos a tu servicio que hace todo el trabajo pesado
    const nuevoUsuario = await authService.registrarUsuario(email, password);
    
    res.status(201).json({ 
      mensaje: '¡Usuario creado exitosamente!', 
      usuario: nuevoUsuario 
    });

  } catch (error: any) {
    // Si algo sale mal (como un correo repetido), le avisamos a Postman
    res.status(400).json({ error: error.message });
  }
});

// Endpoint para ver todos los usuarios (Solo para desarrollo, ¡no dejar en producción!)
app.get('/api/usuarios', async (req: Request, res: Response) => {
  try {
    const resultado = await pool.query('SELECT id, email, created_at FROM usuarios');
    res.status(200).json(resultado.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al consultar la base de datos' });
  }
});

// Endpoint para Iniciar Sesión (POST)
app.post('/api/login', loginUsuario);

// Fíjate cómo ponemos "verificarToken" en medio de la ruta y la función final
console.log("👀 Express está leyendo la ruta de perfil..."); // <-- Agrega esto

app.get('/api/perfil', verificarToken, (req: AuthRequest, res: Response) => {
  res.status(200).json({
    mensaje: '¡Bienvenido a la zona VIP protegida!',
    datosDelToken: req.usuario
  });
});

// Encendemos el servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});