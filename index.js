const express = require("express");
const connectDB = require("./config/db");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

const bookRoutes = require('./routes/bookRoutes');
app.use('/books', bookRoutes);

// Connect DB
connectDB();

app.get("/", (req, res) => {
  res.send("Library Book Management API running");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
