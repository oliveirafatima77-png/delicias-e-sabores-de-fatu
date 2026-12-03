const SENHA = 'ALTERAR-PARA-SUA-SENHA';
const FUSO = 'Atlantic/Cape_Verde';

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const enc = ss.getSheetByName('Encomendas') || ss.insertSheet('Encomendas');
  const d = JSON.parse(e.postData.contents);
  if (enc.getLastRow() === 0) {
    enc.appendRow(['Pedido','Data','Nome','Telefone','E-mail','Entrega','Morada','Observações','Pagamento','Referência','Itens','Total (esc)','Estado']);
  }
  enc.appendRow([d.numero, d.data, d.nome, d.telefone, d.email, d.entrega, d.morada, d.obs, d.pagamento, d.referencia, d.itens, d.total, 'Novo']);
  atualizarVendas(ss);
  return ContentService.createTextOutput('ok');
}

function chave(nome, tamanho) {
  return String(nome).trim() + '|' + String(tamanho).trim();
}

function lerItens(texto) {
  const mapa = {};
  String(texto || '').split(';').forEach(parte => {
    const m = parte.trim().match(/^(\d+)x (.*) \(([^()]*)\)$/);
    if (!m) return;
    const nome = m[2].replace(/\s*\(tira\)/, '').replace('Bolacha Maria', 'Bolacha').trim();
    const k = chave(nome, m[3]);
    mapa[k] = (mapa[k] || 0) + Number(m[1]);
  });
  return mapa;
}

function atualizarVendas(ss) {
  const enc = ss.getSheetByName('Encomendas');
  const inv = ss.getSheetByName('Inventário');
  if (!enc || !inv || inv.getLastRow() < 2) return;
  const totais = {};
  enc.getDataRange().getValues().slice(1).forEach(r => {
    if (String(r[12]).trim() === 'Cancelado') return;
    const m = lerItens(r[10]);
    Object.keys(m).forEach(k => { totais[k] = (totais[k] || 0) + m[k]; });
  });
  const n = inv.getLastRow() - 1;
  const linhas = inv.getRange(2, 1, n, 2).getValues();
  const vendas = linhas.map(([p, t]) => [totais[chave(p, t)] || 0]);
  inv.getRange(2, 5, n, 1).setValues(vendas);
}

function doGet(e) {
  if (!e.parameter || e.parameter.senha !== SENHA) {
    return HtmlService.createHtmlOutput('<p style="font-family:sans-serif;padding:20px">Acesso restrito. Abra o endereço com a senha.</p>');
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const inv = ss.getSheetByName('Inventário').getDataRange().getValues().slice(1).filter(r => r[0]);
  const enc = ss.getSheetByName('Encomendas').getDataRange().getValues().slice(1).filter(r => r[0]);
  const hoje = Utilities.formatDate(new Date(), FUSO, 'dd/MM/yyyy');
  const repor = inv.filter(r => String(r[7]) === 'Repor').length;
  const encHoje = enc.filter(r => String(r[1]).startsWith(hoje));
  const totalHoje = encHoje.reduce((s, r) => s + Number(r[11] || 0), 0);
  const porConfirmar = enc.filter(r => String(r[12]).trim() === 'Novo').length;
  const recentes = enc.slice(-10).reverse();

  const cardsStock = inv.map(r => {
    const baixo = String(r[7]) === 'Repor';
    return `<div class="item ${baixo ? 'repor' : ''}" data-repor="${baixo}">
      <div class="nome">${r[0]}</div><div class="tam">${r[1]}</div>
      <div class="linha"><span class="qtd">${r[5]}</span>
      <span class="estado ${baixo ? 'repor' : 'ok'}">${baixo ? 'Repor' : 'OK'}</span></div></div>`;
  }).join('');

  const cardsEnc = recentes.map(r => `<div class="enc">
      <div class="topo"><strong>${r[2]}</strong><span class="data">${r[1]}</span></div>
      <div class="itens">${r[10]}</div>
      <div class="total">${r[11]} esc · ${r[5]} · ${r[8]} · ${r[12]}</div></div>`).join('');

  const html = `<!doctype html><html lang="pt"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{margin:0;background:#f6f1e7;color:#14323a;font:15px/1.5 Arial,sans-serif}
header{background:#0f4c5c;color:#fff;padding:18px 16px}
header h1{margin:0;font-size:20px}
main{max-width:1000px;margin:0 auto;padding:16px;display:grid;gap:22px}
.resumo{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.caixa{background:#fff;border:1px solid #e2ddd0;border-radius:14px;padding:14px}
.caixa small{color:#5d6f74}
.caixa strong{display:block;font-size:26px;margin-top:4px}
.filtro button{border:1px solid #e2ddd0;background:#fff;border-radius:999px;padding:8px 14px;font-size:14px;cursor:pointer;margin-right:6px}
.filtro button.ativo{background:#0f4c5c;color:#fff;border-color:#0f4c5c}
.lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:12px}
.item{background:#fff;border:1px solid #e2ddd0;border-radius:14px;padding:14px}
.item.repor{border-color:#f1b8b1;background:#fdecea}
.nome{font-weight:600}.tam{color:#5d6f74;font-size:13px}
.linha{display:flex;justify-content:space-between;align-items:end;margin-top:6px}
.qtd{font-size:26px;font-weight:700}
.estado{font-size:12px;font-weight:700;padding:4px 10px;border-radius:999px}
.estado.ok{background:#e6f4ec;color:#1f7a4a}.estado.repor{background:#fdecea;color:#c0392b}
.enc{background:#fff;border:1px solid #e2ddd0;border-radius:14px;padding:12px 14px;margin-bottom:10px}
.topo{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.data{color:#5d6f74;font-size:13px}
.itens{color:#5d6f74;font-size:13px;margin:4px 0}
.total{font-weight:700;color:#0f4c5c}
</style></head><body>
<header><h1>Painel da loja</h1></header>
<main>
<section class="resumo">
  <div class="caixa"><small>Produtos a repor</small><strong>${repor}</strong></div>
  <div class="caixa"><small>Encomendas hoje</small><strong>${encHoje.length}</strong></div>
  <div class="caixa"><small>Total de hoje</small><strong>${totalHoje} esc</strong></div>
  <div class="caixa"><small>Por confirmar</small><strong>${porConfirmar}</strong></div>
</section>
<section>
  <div class="filtro"><button class="ativo" data-f="todos">Todos</button><button data-f="repor">Só repor</button></div>
  <div class="lista">${cardsStock}</div>
</section>
<section><h2>Encomendas recentes</h2>${cardsEnc}</section>
</main>
<script>
document.querySelectorAll('.filtro button').forEach(b => b.onclick = () => {
  document.querySelectorAll('.filtro button').forEach(x => x.classList.remove('ativo'));
  b.classList.add('ativo');
  document.querySelectorAll('.item').forEach(i => {
    i.style.display = (b.dataset.f === 'repor' && i.dataset.repor !== 'true') ? 'none' : '';
  });
});
</script></body></html>`;

  return HtmlService.createHtmlOutput(html)
    .setTitle('Painel da loja')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
