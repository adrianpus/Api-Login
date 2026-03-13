// src/services/auth.service.ts
import { pool } from '../config/db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const authService = {
  
  async registrarUsuario(email: string, passwordPlana: string) {
    // 1. Encriptar la contraseña (el '10' es el nivel de seguridad o 'salt rounds')
    const saltRounds = 10;
    const passwordEncriptada = await bcrypt.hash(passwordPlana, saltRounds);

    // 2. Preparar la consulta SQL para insertar los datos
    // Usamos $1 y $2 por seguridad, para evitar inyecciones SQL
    const query = `
      INSERT INTO usuarios (email, password)
      VALUES ($1, $2)
      RETURNING id, email, created_at; 
    `;
    const values = [email, passwordEncriptada];

    try {
      // 3. Ejecutar la consulta en PostgreSQL
      const resultado = await pool.query(query, values);
      
      // Devolvemos el usuario recién creado (nota que el RETURNING arriba excluye la contraseña)
      return resultado.rows[0];
      
    } catch (error: any) {
      // Si el correo ya existe, PostgreSQL lanza un error con el código '23505'
      if (error.code === '23505') {
        throw new Error('Este correo ya está registrado');
      }
      throw new Error('Error interno al guardar en la base de datos');
    }
  },

  async login(email: string, passwordPlana: string) {
    // 1. Buscamos al usuario por su correo
    const query = 'SELECT * FROM usuarios WHERE email = $1';
    const resultado = await pool.query(query, [email]);
    const usuario = resultado.rows[0];

    // Si no encontramos a nadie con ese correo, lanzamos error
    if (!usuario) {
      throw new Error('Credenciales incorrectas'); 
    }

    // 2. Comparamos la contraseña que envió con la encriptada de la base de datos
    const passwordCorrecta = await bcrypt.compare(passwordPlana, usuario.password);

    if (!passwordCorrecta) {
      // Usamos el mismo mensaje genérico por seguridad (para no revelar si falló el correo o la contraseña)
      throw new Error('Credenciales incorrectas'); 
    }

    // 3. ¡Todo es correcto! Generamos el JWT
    // Guardamos el ID y el email dentro del token (el "payload")
    const payload = {
      id: usuario.id,
      email: usuario.email
    };

    // Firmamos el token usando la clave secreta del .env
    const secretKey = process.env.JWT_SECRET || 'robloxuwu';
    const token = jwt.sign(payload, secretKey, { expiresIn: '1h' }); // El token caduca en 1 hora

    // Devolvemos el token y los datos del usuario (¡sin la contraseña!)
    return {
      token,
      usuario: {
        id: usuario.id,
        email: usuario.email
      }
    };
  }

};