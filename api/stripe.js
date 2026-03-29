export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  const event = req.body;

  // Handle the event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const email = session.customer_email || 'unknown';
    const amount = (session.amount_total / 100).toFixed(2);
    const items = session.display_items?.map(i => i.description || i.price?.product).join(', ') || 'Leads package';
    const text = `💰 Sale!\nCustomer: ${email}\nAmount: $${amount}\nProduct: ${items}`;
    await sendTelegram(text);
  }

  res.json({ received: true });
}

async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text })
    });
  } catch (e) {
    console.error('Telegram send failed:', e.message);
  }
}
