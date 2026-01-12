const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
//env variable load
dotenv.config();
const { connectDB } = require("./src/config/database");
const userRoutes = require("./src/routes/userRoutes");
const errorHandler = require("./src/middlewares/errorHandler");
const User = require("./src/models/User");

//initialize express
const app = express();
const PORT = process.env.PORT || 5000;

//middleware to parse JSON
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.urlencoded({ extended: true }));

// routes
app.use("/api/users", userRoutes);

// test route
app.get("/", (req, res) => {
  res.send("API is running...");
});

// Error handling middleware
app.use(errorHandler);

//connect to database and start server
connectDB()
  .then(async () => {
    // Create indexes
    await User.createIndexes();

    app.listen(PORT, () => {
      console.log(`✅ Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Failed to connect to database:", err);
  });
