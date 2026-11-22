const jwt = require("jsonwebtoken");

const requireAuth = (req, res, next) => {
  const { authorization } = req.headers;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authorization token required" });
  }

  // Extract the token from "Bearer <token>"
  const token = authorization.split(" ");

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the user's ID to the request object for later use
    // (Note: check whether your user.controller.js signs { id } or { userId })
    req.userId = decoded.userId || decoded.id;

    next(); // Allow the request to continue to the route handler
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

module.exports = requireAuth;