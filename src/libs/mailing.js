import { createTransport } from 'nodemailer';
import 'dotenv/config';

// Servidor SMTP configurable desde .env (por defecto IONOS Espana).
//  - Puerto 587 + STARTTLS  -> SMTP_SECURE=false (valor por defecto)
//  - Puerto 465 + SSL/TLS   -> SMTP_SECURE=true
// EMAIL_USER es la direccion del buzon (login SMTP, remitente y destinatario de los avisos).
// SMTP_PASS es la contrasena de ese buzon. (Compatibilidad: si falta SMTP_PASS se usa BREVO_API_KEY.)
const smtpPort = Number(process.env.SMTP_PORT) || 587;
const transporter = createTransport({
  host: process.env.SMTP_HOST || 'smtp.ionos.es',
  port: smtpPort,
  secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : smtpPort === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.SMTP_PASS || process.env.BREVO_API_KEY,
  },
});

const clean = (v) => String(v ?? '').replace(/[\r\n]+/g, ' ').trim();
const esc = (v) => clean(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Asunto: incluye villa y fechas de entrada/salida cuando se han elegido
const contactSubject = (body) => {
  const base = 'Contact Form from Estrella Service';
  if (!body.checkIn || !body.checkOut) return base;
  const villa = body.houseTitle ? ` - ${clean(body.houseTitle)}` : '';
  return `${base}${villa} - ${clean(body.checkIn)} -> ${clean(body.checkOut)}`;
};

export async function sendMailFromContact(body) {
  return await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER,
    subject: contactSubject(body),
    html: createEmail(body),
  });
}

const createEmail = (body) => {
  return `
   <!DOCTYPE html>
  <html lang="es">
    <style>
    html {
      background-color: #ffffff;
    }
  
    body {
      max-width: 600px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      margin: auto;
      background-color: rgb(229, 255, 246);
      padding: 40px;
      border-radius: 4px;
      margin-top: 10px;
    }
  
    h1 {
      color: #17415f;
      margin-bottom: 20px;
    }
  
    p {
      margin-bottom: 15px;
      color: #17415f;
    }
  
    a {
      color: #17415f;
      text-decoration: none;
      font-style: italic;
      font-weight: bold;
    }
  
    a:hover {
      text-decoration: underline;
    }
  
    strong {
      color: #17415f;
    }
  
    .firma {
      font-weight: bold;
      color: #ff8c00;
    }
    </style>
     <body>
    <h1>From: ${body.name}, ${body.surname}</h1>
    <p>Email: ${body.email}</p>
    ${body.checkIn && body.checkOut ? `<p><strong>${esc(body.houseTitle || 'Villa')}</strong><br>Check-in: <strong>${esc(body.checkIn)}</strong> &nbsp;&rarr;&nbsp; Check-out: <strong>${esc(body.checkOut)}</strong></p>` : ''}
    <p>${body.description}</p>
    <div>
   
    </body>
  </html>
  `;
};

export async function sendReservationNotification(body) {
  return await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: body.email,
    cc: process.env.EMAIL_USER,

    subject: 'Estrella Service - Reservation Request',
    html: createReservationEmail(body),
  });
}

const createReservationEmail = (body) => {
  return `
     <!DOCTYPE html>
  <html lang="es">
    <style>
    html {
      background-color: ;
    }
  
    body {
      max-width: 600px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      margin: auto;
      background-color: #eeeeee;
      padding: 40px;
      border-radius: 4px;
      margin-top: 10px;
    }
  
    h1 {
      color: #17415f;
      margin-bottom: 10px;
      font-size: 28px;
    }
  
    p {
      margin-bottom: 15px;
      color: #17415f;
    }
  
    a {
      color: #17415f;
      text-decoration: none;
      font-style: italic;
      font-weight: bold;
    }
  
    a:hover {
      text-decoration: underline;
    }
  
    strong {
      color: #17415f;
    }
  
    .firma {
      font-weight: bold;
      color: #cb3234;
    }
    </style>
     <body>
    <h1>Dear ${body.surname},${body.name}</h1>
    <p>We have received your reservation request for the property ${body.houseName}.</p>
    <p>Check-in: ${body.checkIn}</p>
    <p>Check-out: ${body.checkOut}</p>
    <p>Guests: ${body.guests}</p>
    <p>Phone: ${body.phone}</p>
    <p>Comments: ${body.comments}</p>
    <p>Your reference for this reservation is: ${body.refId}</p>
    <p>Our team will review your request and get back to you as soon as possible.</p>
    <p>Thank you for choosing Estrella Service.</p>
    <p>Best regards,</p>
    <p class="firma">The Estrella Service Team</p>
    
    </body>
  </html>
  `;
};

export async function sendReservationModification(body) {
  return await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: body.email,
    cc: process.env.EMAIL_USER,

    subject: 'Estrella Service - Reservation Request',
    html: createModificationEmail(body),
  });
}

const createModificationEmail = (body) => {
  const text = body.accepted
    ? 'Your reservation has been accepted. Please fill guests details on your Users panel, My Reservations. .'
    : 'Your reservation has been canceled, please contact us for more information.';

  return `
     <!DOCTYPE html>
  <html lang="es">
    <style>
    html {
      background-color: ;
    }
  
    body {
      max-width: 600px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      margin: auto;
      background-color: #eeeeee;
      padding: 40px;
      border-radius: 4px;
      margin-top: 10px;
    }
  
    h1 {
      color: #17415f;
      margin-bottom: 10px;
      font-size: 28px;
    }
  
    p {
      margin-bottom: 15px;
      color: #17415f;
    }
  
    a {
      color: #17415f;
      text-decoration: none;
      font-style: italic;
      font-weight: bold;
    }
  
    a:hover {
      text-decoration: underline;
    }
  
    strong {
      color: #17415f;
    }
  
    .firma {
      font-weight: bold;
      color: #cb3234;
    }
    </style>
     <body>
    <h1>Dear ${body.surname},${body.name}</h1>
    <p>We have Managed your reservation request for the property ${body.houseName}.</p>
    <p>Check-in: ${body.checkIn}</p>
    <p>Check-out: ${body.checkOut}</p>
    <p>Guests: ${body.guests}</p>
    <p>Phone: ${body.phone}</p>
    <p>Comments: ${body.comments}</p>
    <p>Your reference for this reservation is: ${body.refId}</p>
    <p>${text}</p>
    <p>Thank you for choosing Estrella Service.</p>
    <p>Best regards,</p>
    <p class="firma">The Estrella Service Team</p>
    
    </body>
  </html>
  `;
};

export async function sendNewPassword(email, password) {
  return await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Nueva contraseña de Estrella Service',
    html: createChangePassword(password),
  });
}

export const createChangePassword = (password) => {
  return `
  <!DOCTYPE html>
  <html lang="es">
  <style>
  html {
    background-color: #ffffff;
  }

  body {
    max-width: 600px;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    margin: auto;
    background-color: rgb(229, 255, 246);
    padding: 40px;
    border-radius: 4px;
    margin-top: 10px;
  }

  h1 {
    color: #17415f;
    margin-bottom: 20px;
  }

  p {
    margin-bottom: 15px;
    color: #17415f;
  }

  a {
    color: #17415f;
    text-decoration: none;
    font-style: italic;
    font-weight: bold;
  }

  a:hover {
    text-decoration: underline;
  }

  strong {
    color: #17415f;
  }

  .firma {
    font-weight: bold;
    color: #ff8c00;
  }
</style>
    <body>
    <h1>Tu nueva contraseña de Estrella Service</h1>
    <p>Esta es tu nueva contraseña para acceder a Estrella Service:${password} , una vez hayas accedido de nuevo, puedes cambiarla en cualquier momento desde la página de tu perfil.</p>
    <p>Vuelve al inicio de sesión <a href="https://www.estrellaservice.com" target="_blank" rel="noopener noreferrer">haciendo clic aquí</a>.</p>
    <br/>
      <p class="firma">The Estrella Service Team</p>
  </body>
  </html>`;
};
