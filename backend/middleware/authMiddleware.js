
import jwt from "jsonwebtoken";

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const queryToken = req.query.token;

    if ((!authHeader || !authHeader.startsWith("Bearer ")) && !queryToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
    }

    const token = authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : queryToken;

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "jalaraksha-development-only-secret"
    );

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

export default authMiddleware;
