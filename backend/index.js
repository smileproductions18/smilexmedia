require("dotenv").config();
const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const PDFDocument = require("pdfkit");
const nodemailer = require("nodemailer");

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

const jwt = require("jsonwebtoken");

// Submit a new form response
app.post("/api/submissions", async (req, res) => {
  if (!db) return res.status(500).json({ error: "Firebase not initialized" });

  const { name, email, phone, service, date, message } = req.body;
  if (!name || !email || !phone || !service || !date || !message) {
    return res.status(400).json({ error: "All fields are mandatory" });
  }

  try {
    const newDocRef = await db.collection("submissions").add({
      name,
      email,
      phone,
      service,
      date,
      message,
      price: null,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    res.status(201).json({ success: true, id: newDocRef.id });
  } catch (error) {
    console.error("Error saving submission:", error);
    res.status(500).json({ error: "Failed to save submission" });
  }
});

// Admin Login
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;

  if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "24h" });
    return res.json({ token });
  }

  return res.status(401).json({ error: "Invalid credentials" });
});

// Middleware to verify JWT
const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(403).json({ error: "No token provided" });

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err || decoded.role !== "admin") return res.status(401).json({ error: "Unauthorized" });
    next();
  });
};

// Get all submissions (Admin Only)
app.get("/api/admin/submissions", verifyAdmin, async (req, res) => {
  if (!db) return res.status(500).json({ error: "Firebase not initialized" });

  try {
    const snapshot = await db.collection("submissions").orderBy("createdAt", "desc").get();
    const submissions = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate().toISOString() || new Date().toISOString()
    }));
    res.json(submissions);
  } catch (error) {
    console.error("Error fetching submissions:", error);
    res.status(500).json({ error: "Failed to fetch submissions" });
  }
});

// Update submission price (Admin Only)
app.patch("/api/admin/submissions/:id/price", verifyAdmin, async (req, res) => {
  if (!db) return res.status(500).json({ error: "Firebase not initialized" });

  const { id } = req.params;
  const { price } = req.body;

  try {
    await db.collection("submissions").doc(id).update({ price });
    res.json({ success: true });
  } catch (error) {
    console.error("Error updating price:", error);
    res.status(500).json({ error: "Failed to update price" });
  }
});

// Configure NodeMailer Transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "465"),
  secure: true, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Helper to wrap the PDF generation stream into a Promise
const generatePDFBuffer = async (data) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];

    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    // --- PDF Construction ---

    // Header: Company Info
    doc.fillColor('#d91c1c').fontSize(24).text('SMILEXMEDIA', { align: 'right' });
    doc.fillColor('#666666').fontSize(10)
      .text('Bangalore, Karnataka, India', { align: 'right' })
      .text('+91 98765 43210', { align: 'right' })
      .text('enquire@smileproductions.in', { align: 'right' });

    // Document Type Header
    doc.moveDown(2);
    doc.fillColor('#000000').fontSize(20).text(data.type, { align: 'left' });
    doc.fontSize(10).text(`Date: ${new Date().toLocaleDateString()}`);

    // Client Info
    doc.moveDown(2);
    doc.fontSize(12).text('BILL TO:');
    doc.fontSize(10).text(data.client.name)
      .text(data.client.email)
      .text(data.client.phone)
      .text(`Event Date: ${data.client.eventDate}`);

    doc.moveDown(3);

    // Table Header
    const tableTop = doc.y;
    doc.fontSize(10).fillColor('#000000');
    doc.text('DESCRIPTION', 50, tableTop, { width: 250 });
    doc.text('QTY', 300, tableTop);
    doc.text('RATE (INR)', 350, tableTop);
    doc.text('AMOUNT (INR)', 450, tableTop);

    // Divider Line
    doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).strokeColor('#cccccc').stroke();

    // Table Rows
    let y = tableTop + 25;
    data.items.forEach((item) => {
      doc.text(item.description, 50, y, { width: 250 });
      doc.text(item.quantity.toString(), 300, y);
      doc.text(Number(item.rate).toFixed(2), 350, y);
      doc.text((item.quantity * item.rate).toFixed(2), 450, y);
      y += 20;
    });

    // Divider Line before Totals
    doc.moveTo(50, y).lineTo(550, y).strokeColor('#cccccc').stroke();
    y += 15;

    // Totals
    doc.text('Subtotal:', 350, y);
    doc.text(Number(data.subtotal).toFixed(2), 450, y);
    y += 20;

    doc.text(`Tax (${data.taxRate}%):`, 350, y);
    doc.text(Number(data.taxAmount).toFixed(2), 450, y);
    y += 20;

    doc.fontSize(12).text('TOTAL:', 350, y);
    doc.text(Number(data.total).toFixed(2), 450, y);

    // Notes
    if (data.notes) {
      doc.moveDown(3);
      doc.fontSize(10).fillColor('#666666').text('Notes / Terms:');
      doc.text(data.notes);
    }

    // Footer
    doc.fontSize(8).text(
      'Thank you for choosing SmilexMedia. For any inquiries, please contact us.',
      50, 700, { align: 'center', width: 500 }
    );

    // Finalize PDF file
    doc.end();
  });
};

// Generate and handle Quotation PDF (Admin Only)
app.post("/api/admin/quotations", verifyAdmin, async (req, res) => {
  const data = req.body;

  try {
    const pdfBuffer = await generatePDFBuffer(data);

    if (data.action === "download") {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=SmilexMedia_${data.type}_${data.client.name}.pdf`);
      return res.send(pdfBuffer);
    }

    if (data.action === "email") {
      if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
        return res.status(400).json({ error: "SMTP credentials are not configured on the server." });
      }

      const mailOptions = {
        from: `"SmilexMedia" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
        to: data.client.email,
        subject: `Your ${data.type} from SmilexMedia`,
        text: `Dear ${data.client.name},\n\nPlease find your attached ${data.type} regarding your upcoming event on ${data.client.eventDate}.\n\nBest Regards,\nSmilexMedia Team\nenquire@smileproductions.in`,
        attachments: [
          {
            filename: `SmilexMedia_${data.type}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf'
          }
        ]
      };

      await transporter.sendMail(mailOptions);
      return res.json({ success: true, message: "Email sent successfully" });
    }

    return res.status(400).json({ error: "Invalid action parameter" });

  } catch (error) {
    console.error("PDF Generation/Email Error:", error);
    res.status(500).json({ error: "Failed to process quotation request" });
  }
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
