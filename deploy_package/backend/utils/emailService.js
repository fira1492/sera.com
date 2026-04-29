const nodemailer = require('nodemailer');
const { Resend } = require('resend');
const axios = require('axios');

const generateOTPHeader = () => `
    <div style="text-align: center; margin-bottom: 20px;">
        <h2 style="color: #4F46E5;">Sera Inventory</h2>
    </div>
`;

const generateOTPTemplate = (otp) => `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        ${generateOTPHeader()}
        <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; text-align: center;">
            <p style="color: #374151; font-size: 16px; margin-bottom: 10px;">Your verification code is:</p>
            <h1 style="color: #111827; font-size: 32px; letter-spacing: 5px; margin: 0;">${otp}</h1>
            <p style="color: #6B7280; font-size: 14px; margin-top: 20px;">This code will expire in 10 minutes.</p>
        </div>
        <div style="margin-top: 20px; text-align: center; color: #9CA3AF; font-size: 12px;">
            <p>If you didn't request this code, please ignore this email.</p>
        </div>
    </div>
`;
const sendOTP = async (email, otp) => {
    try {
        const html = generateOTPTemplate(otp);
        const subject = 'Your Verification Code - Sera Inventory';

        // 1. Try Brevo (Sendinblue) API
        if (process.env.BREVO_API_KEY) {
            console.log('Attempting to send via Brevo API...');
            try {
                const response = await axios.post(
                    'https://api.brevo.com/v3/smtp/email',
                    {
                        sender: {
                            name: "Sera Inventory",
                            email: process.env.EMAIL_FROM || "no-reply@sera-inventory.com"
                        },
                        to: [{ email: email }],
                        subject: subject,
                        htmlContent: html
                    },
                    {
                        headers: {
                            'accept': 'application/json',
                            'api-key': process.env.BREVO_API_KEY,
                            'content-type': 'application/json'
                        },
                        timeout: 5000 // 5 seconds timeout
                    }
                );
                console.log('Brevo: Email sent successfully', response.data.messageId);
                return true;
            } catch (brevoError) {
                console.error('Brevo API Error:', brevoError.response?.data || brevoError.message);
                // Fallback to next method
            }
        } else {
            console.log('Skipping Brevo: BREVO_API_KEY not found');
        }

        // 2. Try Resend if API Key exists
        if (process.env.RESEND_API_KEY) {
            console.log('Attempting to send via Resend...');
            const resend = new Resend(process.env.RESEND_API_KEY);
            try {
                const { data, error } = await Promise.race([
                    resend.emails.send({
                        from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
                        to: email,
                        subject: subject,
                        html: html
                    }),
                    new Promise((_, reject) => setTimeout(() => reject(new Error('Resend timeout')), 5000))
                ]);

                if (data) {
                    console.log('Resend: Email sent successfully', data.id);
                    return true;
                }
                if (error) {
                    console.error('Resend Error:', error);
                }
            } catch (resendError) {
                console.error('Resend Exception:', resendError.message);
            }
        } else {
            console.log('Skipping Resend: RESEND_API_KEY not found');
        }

        // 3. Fallback to Nodemailer SMTP
        console.log(`Attempting to send via SMTP (${process.env.SMTP_HOST || 'localhost'})...`);
        const smtpPort = parseInt(process.env.SMTP_PORT) || 587;
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'localhost',
            port: smtpPort,
            secure: smtpPort === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            },
            tls: {
                // Do not fail on invalid certs (common on shared hosting/localhost)
                rejectUnauthorized: false
            },
            connectionTimeout: 10000, // Increased to 10s
            greetingTimeout: 10000,
            socketTimeout: 10000
        });

        const mailOptions = {
            from: process.env.EMAIL_FROM || `"Sera Inventory" <${process.env.SMTP_USER}>`,
            to: email,
            subject: subject,
            html: html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('✅ SMTP: Message sent: %s', info.messageId);
        return true;
    } catch (error) {
        console.error('All Email Services Failed:', error);
        return false;
    }
};

module.exports = { sendOTP };
