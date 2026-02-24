import jwt from "jsonwebtoken";

export default function (req, res, next) {
  // Get token from Authorization header (format: "Bearer <token>" or just "<token>")
  const authHeader =
    req.headers["authorization"] || req.headers["authorisation"];
  const token =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

  if (!token)
    return res
      .status(401)
      .json({ message: "Access denied - No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ message: "Invalid token" });
  }
}
