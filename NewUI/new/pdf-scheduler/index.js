
const express = require('express');
const multer = require('multer');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const upload = multer({ dest: 'uploads/' }); // Temporary upload folder

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Route to handle PDF and email
app.post('/send-pdf', upload.single('pdf'), async (req, res) => {
    const { email } = req.body;
    const pdfPath = req.file.path;

    if (!email || !req.file) {
        return res.status(400).json({ success: false, message: 'Email or PDF missing.' });
    }

    try {
        // Configure Nodemailer
        const transporter = nodemailer.createTransport({
            service: 'gmail', // Use your email provider
            auth: {
                user: 'ajaska2000@gmail.com', // Replace with your email
                pass: 'drka hgbq jksi omgv', // Replace with your email password
            },
        });

        // Email options
        const mailOptions = {
            from: 'ajaska2000@gmail.com',
            to: email,
            subject: 'Attendance Log PDF',
            text: 'Please find attached the attendance log.',
            attachments: [
                {
                    filename: 'AttendanceLog.pdf',
                    path: pdfPath,
                },
            ],
        };

        // Send email
        await transporter.sendMail(mailOptions);

        // Cleanup uploaded PDF
        fs.unlinkSync(pdfPath);

        res.json({ success: true, message: 'Email sent successfully.' });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ success: false, message: 'Failed to send email.' });
    }
});

// Start the server
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Server is running on https://localhost:${PORT}`);
});