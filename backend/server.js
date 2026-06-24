const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB connection (FOR DOCKER COMPOSE)
mongoose.connect("mongodb://mongodb:27017/descdb")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

// Schema
const citizenSchema = new mongoose.Schema({
  name: String,
  email: String,
  city: String
});

const Citizen = mongoose.model("Citizen", citizenSchema);

// Home route
app.get("/", (req, res) => {
  res.send("DESC API is running successfully");
});

// GET all citizens
app.get("/api/citizens", async (req,res)=>{
  const citizens = await Citizen.find();
  res.json(citizens);
});

// POST add citizen
app.post("/api/citizens", async (req, res) => {
  try {
    const citizen = new Citizen(req.body);
    await citizen.save();
    res.status(201).json(citizen);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE citizen
app.delete("/api/citizens/:id", async (req,res)=>{
  await Citizen.findByIdAndDelete(req.params.id);
  res.json({message:"Deleted"});
});
app.put("/api/citizens/:id", async (req, res) => {
  try {
    const updated = await Citizen.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Start server
app.listen(5000, () => {
  console.log("Server running on port 5000");
});
