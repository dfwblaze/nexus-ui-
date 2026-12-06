const { Telegraf, Markup } = require('telegraf');
const express = require('express');

const bot = new Telegraf(process.env.BOT_TOKEN);
const app = express();

// 1. /start command with interactive inline buttons
bot.start((ctx) => {
  const firstName = ctx.from.first_name || 'there';
  ctx.reply(
    `Welcome, ${firstName}! Choose an option below to get started:`,
    Markup.inlineKeyboard([
      [Markup.button.callback('🚀 Explore Features', 'features')],
      [Markup.button.callback('💎 Upgrade to Pro (Stars)', 'buy_pro')]
    ])
  );
});

// 2. Handle button clicks
bot.action('features', (ctx) => {
  ctx.answerCbQuery();
  ctx.reply('Here is what I can do:\n• Instant alerts\n• Automated tools\n• VIP access');
});

// 3. Example Telegram Stars invoice (100 Stars)
bot.action('buy_pro', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithInvoice({
    title: 'Pro Membership (30 Days)',
    description: 'Unlock unlimited access and VIP features.',
    payload: `pro_sub_${ctx.from.id}`,
    provider_token: '', // Leave empty for Telegram Stars
    currency: 'XTR',    // XTR is the currency code for Telegram Stars
    prices: [{ label: '1 Month Pro', amount: 100 }]
  });
});

// 4. Approve and confirm Stars payments
bot.on('pre_checkout_query', (ctx) => ctx.answerPreCheckoutQuery(true));
bot.on('successful_payment', (ctx) => {
  ctx.reply('Payment received! Your Pro access is now active.');
});

// Launch bot via polling
bot.launch();

// Keep web service port alive for cloud hosting
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Bot is running!'));
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

// Graceful shutdown
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
