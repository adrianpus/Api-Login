import { Router, Response } from 'express';
import { loginUsuario } from '../controllers/auth.controller';

// 1. Importamos a tu "guardia de seguridad" y la interfaz
import { verificarToken, AuthRequest } from '../middlewares/auth.middleware'; 

const router = Router();

// --- RUTAS PÚBLICAS ---
// router.post('/register', loginUsuario.register);
router.post('/login', loginUsuario);

// --- RUTAS PROTEGIDAS (ZONA VIP) ---
// 2. Agregamos la ruta '/perfil' y le ponemos el verificarToken en medio
router.get('/perfil', verificarToken, (req: AuthRequest, res: Response): void => {
  res.status(200).json({
    mensaje: '¡Bienvenido a la zona VIP protegida!',
    datosDelToken: req.usuario // Aquí vienen el ID y correo del token
  });
});

export default router;