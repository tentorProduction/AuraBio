import resend from './resend';

const SENDER = 'aurabio.app <support@aurabio.app>';
const REPLY_TO = 'support@aurabio.app';
const FONT = "'Comfortaa', system-ui, -apple-system, sans-serif";

function shell(inner: string) {
  return `
  <div style="margin:0;padding:0;background:#050507;">
    <link href="https://fonts.googleapis.com/css2?family=Comfortaa:wght@300&display=swap" rel="stylesheet">
    <div style="background:#050507;padding:36px 16px;">
      <div style="max-width:400px;margin:0 auto;">
        <div style="background:#0c0c0c;border:1px solid #1c1c1e;border-radius:20px;padding:36px 28px;text-align:center;">
          ${inner}
        </div>
        <p style="text-align:center;font-family:${FONT};font-weight:300;font-size:9px;letter-spacing:0.16em;color:#2e2e2e;margin:18px 0 0;">© ${new Date().getFullYear()} AuraBio.app</p>
      </div>
    </div>
  </div>`;
}

async function send(to: string, subject: string, inner: string, devHint: string) {
  // Without a mail key, a copy running on localhost prints the link or code instead.
  if (!process.env.RESEND_API_KEY && /\/\/localhost\b/.test(process.env.NEXT_PUBLIC_APP_URL ?? '')) {
    console.log(`[mail] ${to}: ${devHint}`);
    return;
  }
  const { error } = await resend.emails.send({ from: SENDER, replyTo: REPLY_TO, to, subject: `${subject} — aurabio.app`, html: shell(inner) });
  if (error) {
    console.error('[mail] send failed:', error.message);
    throw new Error(error.message);
  }
}

const text = (margin: string, style: string, body: string) =>
  `<p style="margin:${margin};font-family:${FONT};font-weight:300;${style}">${body}</p>`;
const brand = (gap: number) => text(`0 0 ${gap}px`, 'font-size:13px;letter-spacing:0.22em;color:#3b82f6;', 'aurabio.app');
const title = (margin: string, spacing: string, body: string) =>
  text(margin, `font-size:13px;letter-spacing:${spacing};color:#999;text-transform:lowercase;`, body);

const linkEmail = (heading: string, note: string, link: string, label: string) => `
  ${brand(28)}
  ${title('0 0 8px', '0.14em', heading)}
  ${text('0 0 26px', 'font-size:13px;color:#888;line-height:1.7;', note)}
  <a href="${link}" style="display:inline-block;padding:11px 24px;border-radius:999px;background:#111113;border:1px solid #242426;color:#999;text-decoration:none;font-family:${FONT};font-weight:300;font-size:11px;letter-spacing:0.1em;">${label}</a>
  ${text('22px 0 0', 'font-size:12px;color:#666;line-height:1.6;', 'if you didn&apos;t request this, just ignore it')}`;

const appLink = (path: string, token: string) => `${process.env.NEXT_PUBLIC_APP_URL}${path}?token=${token}`;

export const sendVerificationEmail = (email: string, token: string) => {
  const link = appLink('/auth/new-verification', token);
  return send(email, 'Verify your account', linkEmail('verify your email', 'tap the button below to confirm your address', link, 'verify email'), link);
};

export const sendPasswordResetEmail = (email: string, token: string) => {
  const link = appLink('/auth/new-password', token);
  return send(email, 'Reset your password', linkEmail('reset your password', 'we received a request to reset your password', link, 'reset password'), link);
};

export const sendTwoFactorTokenEmail = (email: string, token: string) =>
  send(email, 'Your code', `
    ${brand(26)}
    ${title('0 0 6px', '0.16em', 'your security code')}
    ${text('0 0 6px', 'font-size:13px;letter-spacing:0.05em;color:#777;', 'use the code below to continue')}
    <div style="margin:20px auto 0;max-width:260px;background:#111113;border:1px solid #1e1e20;border-radius:14px;padding:18px 16px;">
      ${text('0', 'font-size:28px;letter-spacing:10px;color:#e9e9ea;text-align:center;', token)}
    </div>
    ${text('20px 0 0', 'font-size:12px;color:#666;letter-spacing:0.04em;line-height:1.6;', 'expires in 5 minutes · ignore if you didn&apos;t request it')}`, token);
