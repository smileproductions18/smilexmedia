require("dotenv").config();
const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");

// Initialize Express App
const app = express();
app.use(cors());
app.use(express.json());

// Initialize Firebase Admin SDK
try {
  // Check if we have the service account key in environment variables
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY
    );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log("Firebase Admin Initialized Successfully");
  } else {
    console.warn(
      "FIREBASE_SERVICE_ACCOUNT_KEY is missing in .env file. Firebase is NOT initialized."
    );
  }
} catch (error) {
  console.error("Failed to initialize Firebase Admin:", error);
}

const db = admin.apps.length ? admin.firestore() : null;

// Basic health check route
app.get("/api/status", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend server is running.",
    firebaseInitialized: !!admin.apps.length,
  });
});

// Example route to get data from a Firestore collection
app.get("/api/example", async (req, res) => {
  if (!db) {
    return res.status(500).json({ error: "Firebase not initialized" });
  }

  try {
    const snapshot = await db.collection("exampleCollection").limit(10).get();
    const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    res.json(data);
  } catch (error) {
    console.error("Error fetching data:", error);
    res.status(500).json({ error: "Failed to fetch data" });
  }
});

// Example route to add data to a Firestore collection
app.post("/api/example", async (req, res) => {
  if (!db) {
    return res.status(500).json({ error: "Firebase not initialized" });
  }

  const { data } = req.body;
  
  if (!data) {
    return res.status(400).json({ error: "Missing 'data' in request body" });
  }

  try {
    const newDocRef = await db.collection("exampleCollection").add({ data, createdAt: admin.firestore.FieldValue.serverTimestamp() });
    res.status(201).json({ id: newDocRef.id, message: "Data added successfully" });
  } catch (error) {
    console.error("Error adding data:", error);
    res.status(500).json({ error: "Failed to add data" });
  }
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
