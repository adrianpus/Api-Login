import { Request, Response } from 'express';
// Asegúrate de importar tu servicio correctamente
import { authService } from '../services/auth.service'; 

export const loginUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // 1. Aquí está la magia: llamamos a la función real de tu auth.service.ts
    const datosLogin = await authService.login(email, password);

    // 2. Si las credenciales son correctas, respondemos con el token de verdad
    res.status(200).json({
      mensaje: 'Login exitoso',
      token: datosLogin.token,
      usuario: datosLogin.usuario
    });

  } catch (error: any) {
    // Si la contraseña o el correo están mal, mandamos el error
    res.status(401).json({ error: error.message });
  }
};
