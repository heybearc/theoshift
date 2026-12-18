function gatewayEnv(name: string): string {
  return (process.env[name] || '').trim();
}

export function mailGatewayConfigured(): boolean {
  return Boolean(gatewayEnv('MAIL_GATEWAY_URL') && gatewayEnv('MAIL_GATEWAY_API_KEY'));
}

export function mailGatewayFrom(): { fromEmail: string; fromName: string; replyTo: string } {
  const fromEmail = gatewayEnv('MAIL_GATEWAY_FROM_EMAIL') || 'theoshift@cloudigan.com';
  return {
    fromEmail,
    fromName: gatewayEnv('MAIL_GATEWAY_FROM_NAME') || 'TheoShift Team',
    replyTo: gatewayEnv('MAIL_GATEWAY_REPLY_TO') || fromEmail,
  };
}

export async function sendViaMailGateway(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<void> {
  const baseUrl = gatewayEnv('MAIL_GATEWAY_URL').replace(/\/$/, '');
  const apiKey = gatewayEnv('MAIL_GATEWAY_API_KEY');
  if (!baseUrl || !apiKey) {
    throw new Error('Mail gateway is not configured (MAIL_GATEWAY_URL / MAIL_GATEWAY_API_KEY)');
  }

  const from = mailGatewayFrom();
  const response = await fetch(`${baseUrl}/v1/send`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      to: options.to,
      subject: options.subject,
      html: options.html,
      ...(options.text ? { text: options.text } : {}),
      fromName: from.fromName,
      fromEmail: from.fromEmail,
      replyTo: from.replyTo,
      tags: { app: 'theoshift' },
    }),
  });

  const body = (await response.json().catch(() => ({}))) as { success?: boolean; error?: string };
  if (!response.ok || body.success === false) {
    throw new Error(body.error || `Mail gateway rejected the message (${response.status})`);
  }
}
