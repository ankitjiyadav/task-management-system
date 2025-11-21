const nodemailer = require('nodemailer');


const transporter = nodemailer.createTransport({
host: process.env.EMAIL_HOST,
port: process.env.EMAIL_PORT,
secure: false,
auth: {
user: process.env.EMAIL_USER,
pass: process.env.EMAIL_PASS
}
});


module.exports = async function sendMail(to, subject, text) {
if (!process.env.EMAIL_USER) return; // skip if not configured
try {
await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, text });
} catch (err) {
console.warn('Mail send failed', err.message);
}
};