import transporter from "../config/mailer.js";

const escapeHtml = (value = "") => {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const sendContactEmail = async (contact) => {
  const businessEmail = process.env.EMAIL_USER;

  if (!businessEmail) {
    throw new Error("EMAIL_USER is not configured.");
  }

  if (!contact?.email) {
    throw new Error("Contact email is missing.");
  }

  const name = String(contact.name || "").trim();
  const email = String(contact.email).trim().toLowerCase();
  const phone = String(contact.phone || "").trim();
  const message = String(contact.message || "").trim();

  if (!name || !email || !message) {
    throw new Error("Required contact information is missing.");
  }

  // Escape user-provided content before inserting it into HTML.
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeMessage = escapeHtml(message);

  const mailOptions = {
    from: `"Being Iban Entertainments" <${businessEmail}>`,

    // Send the confirmation to the visitor.
    to: email,

    // Replies to the confirmation go to the business.
    replyTo: businessEmail,

    subject: "Thank You for Contacting Being Iban Entertainments",

    text: `
Hello ${name},

Thank you for contacting Being Iban Entertainments.

We have successfully received your inquiry. Our team will review your message and get back to you as soon as possible.

Your submitted details:

Name: ${name}
Email: ${email}
Phone: ${phone}

Message:
${message}

Regards,
Being IBAN Entertainments
    `.trim(),

    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thank You for Contacting Us</title>
</head>

<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">

  <div style="max-width:650px;margin:40px auto;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

    <div style="background-color:#000000;padding:30px;text-align:center;">
      <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;">
        Being Iban Entertainments
      </h1>

      <p style="margin:10px 0 0;color:#aaaaaa;font-size:14px;">
        Thank you for contacting us
      </p>
    </div>

    <div style="padding:35px;">

      <h2 style="margin:0 0 20px;color:#111111;font-size:22px;">
        Hello ${safeName},
      </h2>

      <p style="color:#444444;font-size:15px;line-height:1.7;">
        Thank you for contacting
        <strong>Being Iban Entertainments</strong>.
      </p>

      <p style="color:#444444;font-size:15px;line-height:1.7;">
        We have successfully received your inquiry.
        Our team will review your message and get back
        to you as soon as possible.
      </p>

      <div style="margin-top:30px;padding:22px;background-color:#f7f7f7;border-radius:8px;border:1px solid #eeeeee;">

        <h3 style="margin:0 0 15px;color:#111111;font-size:17px;">
          Your Message
        </h3>

        <p style="margin:0;color:#555555;font-size:14px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;">${safeMessage}</p>

      </div>

      <div style="margin-top:25px;padding:22px;background-color:#ffffff;border:1px solid #eeeeee;border-radius:8px;">

        <h3 style="margin:0 0 15px;color:#111111;font-size:17px;">
          Submitted Details
        </h3>

        <p style="margin:8px 0;color:#555555;font-size:14px;overflow-wrap:anywhere;">
          <strong>Name:</strong> ${safeName}
        </p>

        <p style="margin:8px 0;color:#555555;font-size:14px;overflow-wrap:anywhere;">
          <strong>Email:</strong> ${safeEmail}
        </p>

        <p style="margin:8px 0;color:#555555;font-size:14px;overflow-wrap:anywhere;">
          <strong>Phone:</strong> ${safePhone || "Not provided"}
        </p>

      </div>

      <p style="margin-top:30px;color:#555555;font-size:14px;line-height:1.7;">
        If you need to provide additional information,
        simply reply to this email.
      </p>

    </div>

    <div style="padding:20px 30px;background-color:#f8f8f8;text-align:center;">
      <p style="margin:0;color:#999999;font-size:12px;">
        This is an automated confirmation email from
        Being Iban Entertainments.
      </p>
    </div>

  </div>

</body>
</html>
    `,
  };

  const info = await transporter.sendMail(mailOptions);

  return info;
};

export default sendContactEmail;
