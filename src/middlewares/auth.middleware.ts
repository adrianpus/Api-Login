// src/middlewares/auth.middleware.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Como TypeScript es estricto, le avisamos que nuestra petición (Request) 
// ahora va a incluir una propiedad extra llamada "usuario"
export interface AuthRequest extends Request {
  usuario?: any;
}

export const verificarToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  // 1. Buscamos el token en los "Headers" de la petición
  const authHeader = req.header('Authorization');

  // 2. Si no hay header, o no empieza con "Bearer ", le negamos el paso
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Acceso denegado. No hay token o el formato es incorrecto.' });
    return;
  }

  // 3. El header viene así: "Bearer eyJhbGciOi...", así que lo partimos y tomamos solo el token
  const token = authHeader.split(' ')[1]!;

  // Le demostramos a TypeScript que si no hay token, la función se detiene aquí
  if (!token) {
    res.status(401).json({ error: 'Formato de token inválido.' });
    return;
  }

  try {
    // 4. Intentamos abrir el candado usando nuestra palabra secreta del .env
    const secretKey = process.env.JWT_SECRET || 'robloxuwu';
    
    // Si la firma es falsa o el token ya expiró, esta línea lanzará un error y saltará al 'catch'
    // Para cuando el código llega a esta línea, TypeScript ya sabe que 'token' es un string seguro
      const payload = jwt.verify(token, secretKey);

    // 5. Si todo salió bien, guardamos los datos del usuario (su ID y email) dentro de la petición
    req.usuario = payload;

    // 6. ¡Le abrimos la puerta! next() le dice a Express que continúe a la ruta final
    next();
    
  } catch (error) {
    res.status(401).json({ error: 'Token inválido o expirado. Vuelve a iniciar sesión.' });
  }
};