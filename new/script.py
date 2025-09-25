import schedule
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
from email.mime.text import MIMEText
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
import datetime
import time

# Function to generate the PDF
def generate_pdf():
    pdf_path = 'Last_Activities_Log.pdf'
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4

    # Add header text
    c.setFont("Helvetica-Bold", 16)
    c.drawCentredString(width / 2, height - 50, "Attendance Records")

    # Add "Generated on" date and time
    generated_on = f"Generated on: {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
    c.setFont("Helvetica", 10)
    c.drawCentredString(width / 2, height - 70, generated_on)

    # Sample data for the table
    data = [
        ["No", "Name", "Enter/Exit", "Time", "Location"],
        [1, "John Doe", "Enter", "08:00 AM", "Office"],
        [2, "Jane Smith", "Exit", "05:00 PM", "Office"]
    ]

    # Draw table
    y_position = height - 100
    for row in data:
        x_position = 50
        for item in row:
            c.drawString(x_position, y_position, str(item))
            x_position += 100  # Adjust spacing as needed
        y_position -= 20  # Move to next row

    c.save()
    return pdf_path

# Function to send email with the PDF attached
def send_email(pdf_path):
    sender_email = "suhailanusrath@gmail.com"
    receiver_email = "ict20942@fot.sjp.ac.lk"
    subject = "Daily Attendance Records"
    body = "Please find attached the daily attendance records."

    # Create the email message
    msg = MIMEMultipart()
    msg['From'] = sender_email
    msg['To'] = receiver_email
    msg['Subject'] = subject
    msg.attach(MIMEText(body, 'plain'))

    # Attach the PDF file
    with open(pdf_path, 'rb') as f:
        pdf_attachment = MIMEApplication(f.read(), _subtype="pdf")
        pdf_attachment.add_header('Content-Disposition', 'attachment', filename="Last_Activities_Log.pdf")
        msg.attach(pdf_attachment)

    # Send the email
    with smtplib.SMTP('smtp.gmail.com', 587) as server:
        server.starttls()
        server.login(sender_email, 'RKN!aab#')
        server.sendmail(sender_email, receiver_email, msg.as_string())

# Function to generate PDF and send the email
def job():
    pdf_path = generate_pdf()
    send_email(pdf_path)

# Schedule the job to run every day at 8:45 a.m.
schedule.every().day.at("13:24").do(job)

print("Scheduler is set to send PDF every day at 8:45 a.m.")

# Run the scheduler
while True:
    schedule.run_pending()
    time.sleep(60)  # Check every minute
