import express from "express";
import cors from "cors";

const app = express();

// Use the port Render provides, or default to 5000 for local testing
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allows your frontend to communicate with this server
app.use(express.json()); // Essential for reading JSON from the frontend fetch

// Login Route
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  console.log(`Login attempt for: ${email}`);

  // Validation logic
  if (email === "student@mess.com" || email === "admin@mess.com") {
    res.status(200).json({ 
      success: true, 
      message: "Login successful",
      user: { 
        email, 
        role: email.includes("admin") ? "admin" : "student" 
      }
    });
  } else {
    res.status(401).json({ 
      success: false, 
      message: "Invalid email address. Try student@mess.com" 
    });
  }
});

// Root route for health check
app.get("/", (req, res) => {
  res.send("MessWise Backend is running successfully! 🚀");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
