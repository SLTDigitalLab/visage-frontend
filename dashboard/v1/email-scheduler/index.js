const cron = require('node-cron');
const nodemailer = require('nodemailer');
const { jsPDF } = require('jspdf');
require('jspdf-autotable');
const fs = require('fs');
const axios = require('axios');
require('dotenv').config(); // For secure credentials

// Configure Nodemailer with your email provider details
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, // Set this in your .env file
        pass: process.env.EMAIL_PASS  // Use an app password if 2FA is enabled
    }
});

// Convert image to base64
async function getImageBase64(url) {
    try {
        const response = await axios.get(url, { responseType: 'arraybuffer' });
        return `data:image/png;base64,${Buffer.from(response.data).toString('base64')}`;
    } catch (error) {
        console.error('Error fetching image:', error);
        return null; // Handle missing images gracefully
    }
}

// Function to generate the PDF
async function generatePDF() {
    const doc = new jsPDF();

    // Example data: Replace this with your actual grid data
    const headers = [['No', 'Name', 'Enter or Exit', 'Time', 'Location']];
    const data = [
        [1, 'John Doe', 'Enter', '8:00 AM', 'Main Gate'],
        [2, 'Jane Smith', 'Exit', '5:00 PM', 'Main Gate']
    ];

    // Load logos once
    const leftLogo = await getImageBase64(
        'https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcSbaxxGzOSbF-3cQN7cNt0J9S3EPRkcAxh8OHHH9FSrvwF4Xckz'
    );
    const rightLogo = await getImageBase64(
        'https://visage.sltdigitallab.lk/NewUI/new/assets/logo.png'
    );

    // Add autoTable
    doc.autoTable({
        head: headers,
        body: data,
        didDrawPage: (data) => {
            const pageWidth = doc.internal.pageSize.width;
            const pageHeight = doc.internal.pageSize.height;

            // Add header (only on first page)
            if (doc.internal.getNumberOfPages() === 1) {
                doc.setFontSize(16);
                doc.text('Attendance Records', pageWidth / 2, 9, { align: 'center' });

                // Add generated date and time
                doc.setFontSize(10);
                const generatedOn = `Generated on: ${new Date().toLocaleString()}`;
                doc.text(generatedOn, pageWidth / 2, 13, { align: 'center' });
            }

            // Footer with logos and page number
            if (leftLogo) {
                doc.addImage(leftLogo, 'PNG', 10, pageHeight - 20, 20, 10);
            }
            if (rightLogo) {
                doc.addImage(rightLogo, 'PNG', pageWidth - 30, pageHeight - 20, 20, 10);
            }
            const pageNumber = `Page ${doc.internal.getNumberOfPages()}`;
            doc.text(pageNumber, pageWidth / 2, pageHeight - 10, { align: 'center' });
        }
    });

    // Save PDF
    const pdfPath = './Last_Activities_Log.pdf';
    doc.save(pdfPath);

    return pdfPath;
}

// Function to send email with PDF attachment
async function sendEmail(pdfPath) {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: 'suhailanusrath@gmail.com', // Replace with supervisor's email
        subject: 'Daily Attendance Records',
        text: 'Please find attached the daily attendance records.',
        attachments: [
            {
                filename: 'Last_Activities_Log.pdf',
                path: pdfPath
            }
        ]
    };

    return new Promise((resolve, reject) => {
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error('Error sending email:', error);
                reject(error);
            } else {
                console.log('Email sent:', info.response);
                resolve(info.response);
            }
        });
    });
}

// Schedule the task to run every day at 8:45 a.m.
cron.schedule('25 10 * * *', async () => {
    try {
        console.log('Generating and sending PDF...');
        const pdfPath = await generatePDF();
        await sendEmail(pdfPath);

        // Delete the PDF file after sending
        fs.unlink(pdfPath, (err) => {
            if (err) {
                console.error('Error deleting PDF file:', err);
            } else {
                console.log('PDF file deleted after sending.');
            }
        });
    } catch (error) {
        console.error('Error in scheduled task:', error);
    }
});

console.log('Scheduler is set to send PDF every day at 8:45 a.m.');