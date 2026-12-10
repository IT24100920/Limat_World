const Busboy = require('busboy');
const nodemailer = require('nodemailer');

const MAX_CV_SIZE = 4 * 1024 * 1024;
const CV_TYPES = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};

function respond(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function parseForm(req) {
  return new Promise((resolve, reject) => {
    let parser;
    try {
      parser = Busboy({
        headers: req.headers,
        limits: { files: 1, fileSize: MAX_CV_SIZE, fields: 30, fieldSize: 32000 }
      });
    } catch (error) {
      const inputError = new Error('Please submit the form again.');
      inputError.statusCode = 400;
      reject(inputError);
      return;
    }

    const fields = {};
    let attachment = null;
    let fileError = '';
    let settled = false;
    const fail = message => {
      if (settled) return;
      settled = true;
      const inputError = new Error(message);
      inputError.statusCode = 400;
      reject(inputError);
    };

    parser.on('field', (name, value, info) => {
      if (info.valueTruncated) fileError = 'A form field is too long.';
      fields[name] = value;
    });
    parser.on('file', (name, stream, info) => {
      const chunks = [];
      const filename = info.filename || '';
      const extension = filename.toLowerCase().match(/\.[^.]+$/)?.[0] || '';
      let size = 0;
      if (name !== 'cv' || !filename || !CV_TYPES[extension]) {
        fileError = 'Please attach a PDF, DOC or DOCX CV no larger than 4 MB.';
      }
      stream.on('limit', () => { fileError = 'The CV must be 4 MB or smaller.'; });
      stream.on('data', chunk => {
        size += chunk.length;
        if (size <= MAX_CV_SIZE) chunks.push(chunk);
      });
      stream.on('end', () => {
        if (filename && size <= MAX_CV_SIZE && CV_TYPES[extension]) {
          attachment = {
            filename: filename.replace(/[\\/\r\n"]/g, '_').slice(0, 180),
            content: Buffer.concat(chunks),
            contentType: CV_TYPES[extension]
          };
        }
      });
    });
    parser.on('filesLimit', () => { fileError = 'Only one CV file can be attached.'; });
    parser.on('fieldsLimit', () => { fileError = 'Too many form fields were submitted.'; });
    parser.on('error', () => fail('The form data could not be read. Please try again.'));
    parser.on('close', () => {
      if (settled) return;
      settled = true;
      if (fileError) {
        const inputError = new Error(fileError);
        inputError.statusCode = 400;
        reject(inputError);
      }
      else resolve({ fields, attachment });
    });
    req.on('error', () => fail('The form data could not be read. Please try again.'));
    req.pipe(parser);
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, { ok: false, error: 'Only POST requests are accepted.' });
  }
  if (!/^multipart\/form-data\b/i.test(req.headers['content-type'] || '')) {
    return respond(res, 400, { ok: false, error: 'Please submit the form using the website form.' });
  }

  try {
    const { fields, attachment } = await parseForm(req);
    if (fields.website && fields.website.trim()) return respond(res, 200, { ok: true });

    const formType = fields.formType;
    if (!['contact', 'careers'].includes(formType)) {
      return respond(res, 400, { ok: false, error: 'This form type is not supported.' });
    }
    if (formType === 'contact' && attachment) {
      return respond(res, 400, { ok: false, error: 'CV attachments are only accepted with career applications.' });
    }

    const name = (fields.name || '').trim().replace(/[\r\n]+/g, ' ');
    const email = (fields.email || '').trim();
    const message = (fields.message || '').trim();
    if (!name || !email) {
      return respond(res, 400, { ok: false, error: 'Please complete your name and email.' });
    }
    if (name.length > 200 || email.length > 320 || message.length > 20000) {
      return respond(res, 400, { ok: false, error: 'Some form fields are too long. Please shorten them and try again.' });
    }
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
      return respond(res, 400, { ok: false, error: 'Please enter a valid email address.' });
    }

    const { SMTP_USER, SMTP_PASS, MAIL_TO } = process.env;
    if (!SMTP_USER || !SMTP_PASS || !MAIL_TO) {
      console.error('Form email is not configured: SMTP_USER, SMTP_PASS or MAIL_TO is missing.');
      return respond(res, 500, { ok: false, error: 'Email is not configured yet. Please try again later.' });
    }

    const labels = {
      name: 'Name', email: 'Email', phone: 'Phone', service: 'Service interested in',
      position: 'Position or area', message: 'Message'
    };
    const rows = Object.entries(fields)
      .filter(([key]) => !['formType', 'website'].includes(key))
      .map(([key, value]) => `<tr><th style="padding:8px;text-align:left;border:1px solid #d9e2ef">${escapeHtml(labels[key] || key)}</th><td style="padding:8px;border:1px solid #d9e2ef;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`)
      .join('');
    const isCareer = formType === 'careers';
    const subject = `${isCareer ? 'New internship application' : 'New website enquiry'} – ${name}`;
    const messageOptions = {
      from: { name: 'LimaT World Website', address: SMTP_USER },
      to: MAIL_TO,
      replyTo: email,
      subject,
      html: `<table style="border-collapse:collapse;width:100%;max-width:680px;font:14px Arial,sans-serif"><tbody>${rows}</tbody></table>`,
      attachments: attachment ? [attachment] : []
    };

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });
    await transporter.sendMail(messageOptions);
    return respond(res, 200, { ok: true });
  } catch (error) {
    if (error.statusCode === 400) {
      return respond(res, 400, { ok: false, error: error.message });
    }
    console.error('Unable to send website form email:', error);
    return respond(res, 500, { ok: false, error: 'We could not send your message right now. Please try again later.' });
  }
};
