import jwt from "jsonwebtoken";

// Checks the "Authorization: Bearer <token>" header on protected routes
export default function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  // No header, or it doesn't start with "Bearer "
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1]; // the part after "Bearer "

  try {
    // Checks the signature and the expiry time; throws an error if either fails
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Token expired. Please sign in again."
        : "Invalid token.";
    return res.status(401).json({ message });
  }
}