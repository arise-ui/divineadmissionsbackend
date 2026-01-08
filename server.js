const express = require("express");
const nodemailer = require("nodemailer");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(bodyParser.json());

// Log file for submissions
const LOG_FILE = path.join(__dirname, "email_log.json");
function logSubmission(submission) {
  let log = [];
  if (fs.existsSync(LOG_FILE)) {
    log = JSON.parse(fs.readFileSync(LOG_FILE));
  }
  log.push(submission);
  fs.writeFileSync(LOG_FILE, JSON.stringify(log, null, 2));
}

// Configure email (Gmail)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "your.email@gmail.com", // your Gmail
    pass: "your-app-password", // App Password
  },
});

// Handle submissions
app.post("/submit", async (req, res) => {
  try {
    const { childName, parentName, parentEmail, grade } = req.body;
    if (!parentEmail)
      return res
        .status(400)
        .send({ status: "error", message: "Parent email is required." });

    const timestamp = new Date().toLocaleString();

    // Email to school
    const schoolMessage = `New Admission Submission\n\nTimestamp: ${timestamp}\nChild Name: ${childName}\nParent Name: ${parentName}\nParent Email: ${parentEmail}\nGrade: ${grade}`;

    await transporter.sendMail({
      from: "your.email@gmail.com",
      to: "fnmulac@gmail.com",
      subject: "New Admission Submission",
      text: schoolMessage,
    });

    // Email to parent (HTML)
    const htmlMessage = `<div style="font-family:Arial,sans-serif;background:#F5F7FA;padding:20px;">
        <div style="max-width:600px;margin:auto;background:#fff;padding:20px;border-radius:12px;">
          <div style="text-align:center;">
            <img src="https://arise-ui.github.io/Divine-Favour-Junior-Academy/images/logo.png" style="width:80px;border-radius:50%;">
            <h2 style="color:#1E3A8A;">Divine Favour Junior Academy</h2>
          </div>
          <p>Dear <strong>${parentName}</strong>,</p>
          <p>Thank you for submitting an admission application. Summary:</p>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="border:1px solid #ddd;padding:8px;"><b>Child Name</b></td><td style="border:1px solid #ddd;padding:8px;">${childName}</td></tr>
            <tr><td style="border:1px solid #ddd;padding:8px;"><b>Grade</b></td><td style="border:1px solid #ddd;padding:8px;">${grade}</td></tr>
            <tr><td style="border:1px solid #ddd;padding:8px;"><b>Submitted On</b></td><td style="border:1px solid #ddd;padding:8px;">${timestamp}</td></tr>
          </table>
          <p>Our admissions office will contact you shortly.</p>
          <p>Regards,<br><b>Admissions Office</b></p>
        </div>
      </div>`;

    await transporter.sendMail({
      from: "your.email@gmail.com",
      to: parentEmail,
      subject: "Admission Application Received – Divine Favour Junior Academy",
      html: htmlMessage,
    });

    // Log submission
    logSubmission({
      childName,
      parentName,
      parentEmail,
      grade,
      timestamp,
      status: "emails sent",
    });

    res.send({
      status: "success",
      message: "Submission received and emails sent!",
    });
  } catch (err) {
    console.error(err);
    res.status(500).send({ status: "error", message: "Server error" });
  }
});

// Optional: View submissions
app.get("/submissions", (req, res) => {
  let log = [];
  if (fs.existsSync(LOG_FILE)) log = JSON.parse(fs.readFileSync(LOG_FILE));
  res.json(log);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
