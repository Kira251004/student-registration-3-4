import "dotenv/config";
import mysql from "mysql2/promise";

// Hosted databases (like TiDB Cloud) require an encrypted connection.
// Set DB_SSL=true on Render; leave it unset for local MySQL.
const useSsl = process.env.DB_SSL === "true";

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  enableKeepAlive: true, // keeps idle connections alive over the internet
  // Local MySQL and the backend run on the same computer, so it's safe to let
  // mysql2 fetch the server's public key for the password exchange
  allowPublicKeyRetrieval: true,
  ssl: useSsl ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
});

export default db;