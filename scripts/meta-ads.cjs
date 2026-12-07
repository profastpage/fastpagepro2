// FastPage Pro - Meta Marketing API Automation Suite
// Conexión oficial y en tiempo real a Meta Ads

const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...values] = trimmed.split('=');
        if (key && values.length) {
          process.env[key.trim()] = values.join('=').trim();
        }
      }
    }
  }
}

loadEnv();

const ACCESS_TOKEN = process.env.META_ACCESS_TOKEN;
const AD_ACCOUNT_ID = process.env.META_AD_ACCOUNT_ID || 'act_1591277635233096';
const API_VERSION = 'v21.0';
const BASE_URL = `https://graph.facebook.com/${API_VERSION}`;

async function metaFetch(endpoint, method = 'GET', body = null) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('access_token', ACCESS_TOKEN);

  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url.toString(), options);
  const data = await response.json();

  if (data.error) {
    throw new Error(`Meta API Error (${data.error.code}): ${data.error.message}`);
  }

  return data;
}

async function getAccountStatus() {
  const data = await metaFetch(`/${AD_ACCOUNT_ID}?fields=name,account_status,currency,amount_spent`);
  console.log('\n📊 ESTADO DE LA CUENTA PUBLICITARIA:');
  console.log(`• Cuenta: ${data.name}`);
  console.log(`• ID: ${data.id}`);
  console.log(`• Moneda: ${data.currency}`);
  console.log(`• Estado: ${data.account_status === 1 ? '✅ Activa y Operativa' : '⚠️ Estado ' + data.account_status}`);
  console.log(`• Inversión Histórica: S/ ${(data.amount_spent / 100).toFixed(2)} PEN\n`);
}

async function listCampaigns() {
  const data = await metaFetch(`/${AD_ACCOUNT_ID}/campaigns?fields=id,name,status,objective,daily_budget&limit=20`);
  console.log('\n🚀 CAMPAÑAS EN TU CUENTA:');
  data.data.forEach((camp, index) => {
    const budget = camp.daily_budget ? `S/ ${(camp.daily_budget / 100).toFixed(2)}/día` : 'Presupuesto a nivel de AdSet';
    const statusIcon = camp.status === 'ACTIVE' ? '🟢 ACTIVA' : '⏸️ PAUSADA';
    console.log(`${index + 1}. [${statusIcon}] ${camp.name}`);
    console.log(`   ID: ${camp.id} | Presupuesto: ${budget}`);
  });
  console.log('');
}

async function getInsights(datePreset = 'last_7d') {
  const data = await metaFetch(`/${AD_ACCOUNT_ID}/insights?date_preset=${datePreset}&fields=spend,impressions,clicks,cpc,cpm,actions`);
  console.log(`\n📈 RENDIMIENTO PUBLICITARIO (${datePreset.toUpperCase()}):`);
  if (!data.data || data.data.length === 0) {
    console.log('No se registraron datos en este periodo.');
    return;
  }

  const row = data.data[0];
  console.log(`• Gasto Invertido: S/ ${parseFloat(row.spend).toFixed(2)} PEN`);
  console.log(`• Impresiones: ${row.impressions}`);
  console.log(`• Clics en el anuncio: ${row.clicks}`);
  console.log(`• Costo por Clic (CPC): S/ ${parseFloat(row.cpc || 0).toFixed(2)} PEN`);
  console.log(`• CPM (Costo por mil): S/ ${parseFloat(row.cpm || 0).toFixed(2)} PEN`);

  if (row.actions) {
    const waConversations = row.actions.find(a => a.action_type === 'onsite_conversion.total_messaging_connection' || a.action_type === 'messaging_conversation_started_7d');
    if (waConversations) {
      const chats = parseInt(waConversations.value, 10);
      const costPerChat = (parseFloat(row.spend) / chats).toFixed(2);
      console.log(`\n🔥 RESULTADOS DE CONVERSIÓN:`);
      console.log(`• Conversaciones de WhatsApp generadas: ${chats} chats`);
      console.log(`• Costo real por chat de WhatsApp: S/ ${costPerChat} PEN`);
    }
  }
  console.log('');
}

async function setCampaignStatus(campaignId, newStatus) {
  const data = await metaFetch(`/${campaignId}`, 'POST', { status: newStatus });
  if (data.success) {
    console.log(`\n✅ Campaña ${campaignId} actualizada con éxito a estado: ${newStatus}\n`);
  }
}

async function setCampaignBudget(campaignId, dailyBudgetSoles) {
  const budgetCents = Math.round(parseFloat(dailyBudgetSoles) * 100);
  const data = await metaFetch(`/${campaignId}`, 'POST', { daily_budget: budgetCents });
  if (data.success) {
    console.log(`\n✅ Presupuesto de campaña ${campaignId} actualizado a: S/ ${dailyBudgetSoles} PEN diarios\n`);
  }
}

async function main() {
  const command = process.argv[2] || 'status';
  const param1 = process.argv[3];
  const param2 = process.argv[4];

  try {
    switch (command) {
      case 'status':
        await getAccountStatus();
        break;
      case 'campaigns':
        await listCampaigns();
        break;
      case 'insights':
        await getInsights(param1 || 'last_7d');
        break;
      case 'today':
        await getInsights('today');
        break;
      case 'yesterday':
        await getInsights('yesterday');
        break;
      case 'pause':
        if (!param1) throw new Error('Debes indicar el ID de la campaña. Ej: node scripts/meta-ads.cjs pause 120250015366500446');
        await setCampaignStatus(param1, 'PAUSED');
        break;
      case 'activate':
        if (!param1) throw new Error('Debes indicar el ID de la campaña. Ej: node scripts/meta-ads.cjs activate 120250015366500446');
        await setCampaignStatus(param1, 'ACTIVE');
        break;
      case 'budget':
        if (!param1 || !param2) throw new Error('Uso: node scripts/meta-ads.cjs budget <campaignId> <soles>');
        await setCampaignBudget(param1, param2);
        break;
      case 'all':
        await getAccountStatus();
        await listCampaigns();
        await getInsights('last_7d');
        break;
      default:
        console.log(`Comandos disponibles: status, campaigns, insights [preset], today, yesterday, pause <id>, activate <id>, budget <id> <soles>, all`);
    }
  } catch (error) {
    console.error('❌ Error en operación Meta Ads:', error.message);
  }
}

main();
