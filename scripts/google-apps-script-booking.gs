/**
 * Google Apps Script — Sistema Propio de Agendamiento FastPage Pro
 * 1. Crea una Hoja de Cálculo en Google Sheets con una pestaña llamada: Citas_Meet
 * 2. Abre Extensiones -> Apps Script, pega este código y dale a "Implementar -> Nueva implementación -> Aplicación web"
 *    - Ejecutar como: Yo
 *    - Quién tiene acceso: Cualquier usuario
 * 3. Copia la URL generada y pégala en VITE_LEADS_WEBHOOK_URL de tu .env / Vercel.
 */

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    if (data.type !== 'booking') {
      return jsonResponse({ ok: true, message: 'Lead recibido' });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Citas_Meet') || ss.insertSheet('Citas_Meet');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Fecha', 'Hora_Peru', 'Nombre', 'Email', 'WhatsApp', 'Rubro', 'Meet_Link']);
    }

    // Verificar choque de horario en la BD (Google Sheets)
    var rows = sheet.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) {
      if (String(rows[i][1]) === String(data.date) && String(rows[i][2]) === String(data.time)) {
        return jsonResponse({ ok: false, message: 'Ese horario ya fue reservado. Elige otra hora.' });
      }
    }

    // Construir fecha/hora en zona horaria America/Lima (UTC-5)
    var startStr = data.date + 'T' + data.time + ':00-05:00';
    var startDate = new Date(startStr);
    var endDate = new Date(startDate.getTime() + 15 * 60 * 1000);

    // Crear evento en Google Calendar e invitar al cliente (genera Meet si el servicio avanzado Calendar está activo o usa link directo)
    var cal = CalendarApp.getDefaultCalendar();
    var event = cal.createEvent(
      'Reunión FastPage Pro • ' + data.name,
      startDate,
      endDate,
      {
        description: 'Cliente: ' + data.name + '\nWhatsApp: ' + data.whatsapp + '\nProyecto: ' + data.business,
        guests: data.email,
        sendInvites: true
      }
    );

    var meetLink = 'https://meet.google.com/new';
    try {
      // Si activas "Google Calendar API" en Servicios de Apps Script, genera enlace Meet único real automáticamente
      if (typeof Calendar !== 'undefined') {
        var evId = event.getId().split('@')[0];
        var patched = Calendar.Events.patch(
          { conferenceData: { createRequest: { requestId: 'fp-' + Date.now() } } },
          'primary',
          evId,
          { conferenceDataVersion: 1 }
        );
        if (patched && patched.hangoutLink) meetLink = patched.hangoutLink;
      }
    } catch (calErr) {}

    sheet.appendRow([new Date(), data.date, data.time, data.name, data.email, data.whatsapp, data.business, meetLink]);

    // Enviar correo de confirmación al cliente y copia al administrador
    var subject = '✅ Cita Confirmada: FastPage Pro (' + data.date + ' ' + data.time + ')';
    var htmlBody =
      '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;background:#0c0a09;color:#ffffff;border-radius:16px;">' +
      '<h2 style="color:#facc15;margin-top:0;">¡Tu reunión en FastPage Pro está confirmada!</h2>' +
      '<p>Hola <strong>' + data.name + '</strong>, gracias por agendar con nosotros.</p>' +
      '<p><strong>📅 Fecha:</strong> ' + data.date + '<br><strong>⏰ Hora:</strong> ' + data.time + ' (Hora Perú)<br><strong>💼 Proyecto:</strong> ' + data.business + '</p>' +
      '<p style="margin:20px 0;"><a href="' + meetLink + '" style="background:#facc15;color:#0c0a09;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold;">🎥 Unirse por Google Meet</a></p>' +
      '<p style="font-size:12px;color:#a8a29e;">También recibirás la invitación oficial en tu Google Calendar. Dudas: +51 933 667 414.</p>' +
      '</div>';

    MailApp.sendEmail({ to: data.email, subject: subject, htmlBody: htmlBody });

    var adminEmail = Session.getEffectiveUser().getEmail() || 'profastpage@gmail.com';
    if (adminEmail) {
      MailApp.sendEmail({
        to: adminEmail,
        subject: '📅 Nueva Cita Agendada: ' + data.name + ' (' + data.date + ' ' + data.time + ')',
        htmlBody: htmlBody + '<p><strong>WhatsApp cliente:</strong> ' + data.whatsapp + ' | <strong>Email:</strong> ' + data.email + '</p>'
      });
    }

    return jsonResponse({ ok: true, meetLink: meetLink });
  } catch (err) {
    return jsonResponse({ ok: false, message: err.toString() });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
