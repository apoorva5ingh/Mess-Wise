import express from "express";
import cors from "cors";

const app = express();
const PORT = 5000;

// Middleware
app.use(cors()); // Allows your frontend at port 3000 to talk to port 5000
app.use(express.json()); // Allows the server to read JSON data from the frontend

// Login Route
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  console.log(`Login attempt for: ${email}`);

  // Matching logic based on your UI hints
  if (email === "student@mess.com" || email === "admin@mess.com") {
    // In a real app, you'd check a password here. For now, we allow any password.
    res.status(200).json({ 
      success: true, 
      message: "Login successful",
      user: { email, role: email.includes("admin") ? "admin" : "student" }
    });
  } else {
    res.status(401).json({ 
      success: false, 
      message: "Invalid email address" 
    });
  }
});

// Root route so you don't get "Cannot GET /"
app.get("/", (req, res) => {
  res.send("MessWise Backend is running successfully!");
});

app.listen(PORT, () => {
  console.log(`
🚀 Server is flying at http://localhost:${PORT}
👉 Login endpoint: http://localhost:${PORT}/api/login
  `);
});