import { Pool } from 'pg';
import dotenv from 'dotenv';

// Carga las variables de entorno del archivo .env
dotenv.config();

export const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432', 10),
});

// Este pequeño bloque te avisará en la terminal si la conexión fue exitosa
pool.on('connect', () => {
  console.log('✅ Conectado a PostgreSQL exitosamente');
});

pool.on('error', (err) => {
  console.error('❌ Error inesperado en la base de datos', err);
  process.exit(-1);
});