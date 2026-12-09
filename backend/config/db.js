import "dotenv/config";
import mysql from "mysql2/promise";

// A pool keeps a few connections open and reuses them for every request
const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  // MySQL and the backend run on the same computer, so it's safe to let
  // mysql2 fetch the server's public key for the password exchange
  allowPublicKeyRetrieval: true,
});

export default db;