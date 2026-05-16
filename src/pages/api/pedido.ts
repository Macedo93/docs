import type { NextApiRequest, NextApiResponse } from "next";

type OrderItem = {
  name: string;
  brand: string;
  size: string;
  price: number;
  quantity: number;
};

type OrderBody = {
  customer: {
    name: string;
    phone: string;
    address: string;
    notes?: string;
  };
  items: OrderItem[];
  total: number;
};

async function sendTelegram(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: "HTML",
    }),
  });
}

async function sendToSheets(data: Record<string, string>) {
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) return;

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { customer, items, total } = req.body as OrderBody;

  if (!customer?.name || !customer?.phone || !items?.length) {
    return res.status(400).json({ error: "Dados incompletos" });
  }

  const now = new Date().toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
  });

  const itemLines = items
    .map(
      i =>
        `• ${i.quantity}x <b>${i.name}</b> (${i.brand}) - ${i.size}ml — R$ ${(i.price * i.quantity).toFixed(2)}`,
    )
    .join("\n");

  const telegramMsg =
    `🌹 <b>NOVO PEDIDO!</b>\n\n` +
    `👤 <b>Cliente:</b> ${customer.name}\n` +
    `📱 <b>Telefone:</b> ${customer.phone}\n` +
    `📍 <b>Endereço:</b> ${customer.address}\n` +
    (customer.notes ? `📝 <b>Obs:</b> ${customer.notes}\n` : "") +
    `\n🛒 <b>Itens:</b>\n${itemLines}\n\n` +
    `💰 <b>Total: R$ ${total.toFixed(2)}</b>\n` +
    `📅 ${now}`;

  const sheetsData = {
    data: now,
    nome: customer.name,
    telefone: customer.phone,
    endereco: customer.address,
    observacoes: customer.notes ?? "",
    itens: items
      .map(i => `${i.quantity}x ${i.name} ${i.brand} ${i.size}ml`)
      .join("; "),
    total: total.toFixed(2),
  };

  await Promise.all([sendTelegram(telegramMsg), sendToSheets(sheetsData)]);

  res.status(200).json({ success: true });
}
