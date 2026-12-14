// Interface web do ARA 403: a estufa vista de cima, como uma planta de jardim.
// Cada módulo é um canteiro irregular de terra cercado de madeira:
// com teste, vira muda verde com flores; sem teste, terra seca rachada;
// teste órfão vira canteiro de palha. O regador mostra a cobertura e o
// termômetro, o risco a céu aberto. HTML/CSS/JS embutidos, sem CDN,
// sem fonte externa, sem rede — SVG e CSS desenhados à mão.

export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 403 — Cobertura Viva</title>
<style>
  :root{
    --terra:#5d3a1a; --terra-escura:#3f2712; --madeira:#7a4a24; --madeira-clara:#a9713c;
    --verde:#2e6b2a; --verde-vivo:#4c9a3f; --folha:#79b657;
    --palha:#d9a441; --seco:#c49a63; --papel:#f7efdb; --tinta:#2c2114; --cinza:#5f5138;
    --creme:#fff8e6; --agua:#3d7ea6;
  }
  *{box-sizing:border-box}
  body{margin:0;font-family:Verdana,Geneva,sans-serif;color:var(--tinta);
    background:
      radial-gradient(circle at 12px 12px, rgba(122,74,36,.16) 2px, transparent 2.6px),
      radial-gradient(circle at 34px 30px, rgba(46,107,42,.12) 2px, transparent 2.6px),
      #e6d9b8;
    background-size:46px 46px,58px 58px,auto}
  :focus-visible{outline:3px solid #144d12;outline-offset:2px;border-radius:4px}
  .estufa{max-width:1260px;margin:18px auto 26px;padding:0 16px}

  /* ---------- placa de madeira + mangueira de entrada ---------- */
  header{display:flex;gap:22px;flex-wrap:wrap;align-items:stretch}
  .placa{position:relative;flex:1 1 430px;border-radius:10px;padding:20px 26px 16px;color:var(--creme);
    background:repeating-linear-gradient(0deg,#6e4423 0 44px,#65401f 44px 47px,#75502a 47px 91px,#5d3a1a 91px 94px);
    border:4px solid var(--terra-escura);box-shadow:0 6px 0 rgba(63,39,18,.45)}
  .placa::before,.placa::after{content:"";position:absolute;top:10px;width:11px;height:11px;border-radius:50%;
    background:radial-gradient(circle at 35% 35%,#e8e2d2,#8d8574 70%);box-shadow:inset 0 0 2px #4c4638}
  .placa::before{left:12px}.placa::after{right:12px}
  h1{font-family:Georgia,'Times New Roman',serif;font-size:36px;margin:2px 0 0;letter-spacing:.01em}
  h1 .num{color:#b7dd8e}
  .slogan{font-family:Georgia,serif;font-style:italic;font-size:18px;color:#f3d9a4;margin:3px 0 8px}
  .sub{font-size:12.5px;line-height:1.6;color:#f1e6cb;max-width:560px;margin:0}
  .mangueira{flex:1 1 380px;display:flex;flex-direction:column;justify-content:center;gap:10px;
    background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(223,233,210,.75));
    border:3px solid #8aa873;border-radius:14px;padding:16px 18px}
  .mangueira label{font-family:Georgia,serif;font-size:15px;font-weight:bold;color:var(--terra)}
  .cano{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  .cano input{flex:1;min-width:230px;padding:12px 16px;border:3px solid var(--verde);border-radius:999px;
    font-family:Consolas,'DejaVu Sans Mono',monospace;font-size:13px;background:var(--creme);color:var(--tinta);
    box-shadow:inset 0 3px 6px rgba(46,107,42,.25)}
  button{padding:11px 18px;border:3px solid var(--terra-escura);border-radius:999px;background:var(--verde);
    color:#fff;font-family:Verdana,sans-serif;font-size:13px;font-weight:bold;cursor:pointer;
    box-shadow:0 3px 0 var(--terra-escura)}
  button:hover{background:#26591f}
  button:active{transform:translateY(2px);box-shadow:0 1px 0 var(--terra-escura)}
  button.secundario{background:#b0622f}
  button.secundario:hover{background:#96501f}
  .erro{display:none;background:#f9e2c8;border:2px solid #96501f;color:#5d2f0e;
    padding:10px 14px;border-radius:10px;font-size:13px}

  /* ---------- planta da estufa + ferramentas ---------- */
  .jardim{display:grid;grid-template-columns:minmax(0,1fr) 238px;gap:20px;margin-top:22px;align-items:start}
  .planta{border:6px solid #6d8a58;border-radius:26px;padding:18px 20px 22px;
    background:
      radial-gradient(circle at 20px 18px, rgba(255,248,230,.20) 2px, transparent 2.8px),
      linear-gradient(90deg,transparent 49.4%,rgba(230,217,184,.55) 49.4%,rgba(230,217,184,.55) 50.6%,transparent 50.6%),
      #4a2f1b;
    background-size:38px 38px,auto,auto;
    box-shadow:inset 0 0 0 3px rgba(255,248,230,.25),0 8px 0 rgba(63,39,18,.35)}
  .planta-topo{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
  .planta-topo h2{font-family:Georgia,serif;font-size:23px;color:var(--creme);margin:0}
  .planta-topo h2 small{display:block;font-family:Verdana,sans-serif;font-size:11px;font-weight:normal;
    color:#e4d3ab;margin-top:3px}
  .legenda{display:flex;gap:8px;flex-wrap:wrap}
  .legenda span{background:var(--creme);color:var(--tinta);border:2px solid var(--madeira);
    border-radius:3px 12px 3px 12px;padding:4px 10px 4px 7px;font-size:11.5px;font-weight:bold;
    display:inline-flex;align-items:center;gap:6px}
  .legenda svg{width:20px;height:20px;flex:none}

  .canteiros{display:grid;grid-template-columns:repeat(12,1fr);gap:20px 18px}
  .canteiro{position:relative;min-height:178px;border:7px solid var(--madeira);overflow:hidden;
    box-shadow:inset 0 0 0 3px rgba(63,39,18,.55),0 5px 0 rgba(0,0,0,.35)}
  .canteiro.forma-0{border-radius:52% 38% 44% 40%/34% 46% 38% 44%}
  .canteiro.forma-1{border-radius:38% 54% 40% 50%/48% 36% 52% 34%}
  .canteiro.forma-2{border-radius:44% 40% 56% 36%/38% 52% 36% 50%}
  .canteiro.forma-3{border-radius:36% 48% 38% 56%/52% 40% 46% 36%}
  .tam-7{grid-column:span 7}.tam-6{grid-column:span 6}.tam-5{grid-column:span 5}.tam-4{grid-column:span 4}
  .canteiro.coberto{background:radial-gradient(circle at 30% 35%,#4c8a3c,#33512a 75%)}
  .canteiro.descoberto{background:radial-gradient(circle at 35% 30%,#d3ac74,#a87c48 80%)}
  .canteiro.descoberto.alto{background:radial-gradient(circle at 35% 30%,#bd8a52,#8a5c2e 82%)}
  .canteiro.orfao{background:repeating-linear-gradient(48deg,#e3b856 0 9px,#cfa243 9px 18px)}
  .canteiro>svg.cena{position:absolute;inset:0;width:100%;height:100%}
  .plaquinha{position:absolute;top:12px;left:14px;max-width:calc(100% - 28px);transform:rotate(-2deg);
    background:linear-gradient(180deg,#f3dfae,#e7cb8d);border:2px solid var(--madeira);border-radius:4px;
    padding:5px 10px;font-family:Consolas,'DejaVu Sans Mono',monospace;font-size:12.5px;font-weight:bold;
    color:var(--terra-escura);word-break:break-all;box-shadow:0 3px 4px rgba(0,0,0,.35)}
  .plaquinha::after{content:"";position:absolute;left:16px;top:100%;width:7px;height:20px;
    background:var(--madeira);border-radius:0 0 3px 3px}
  .detalhe{position:absolute;left:14px;right:14px;bottom:11px;background:rgba(255,248,230,.94);
    border-radius:12px;padding:6px 11px;font-size:11.5px;line-height:1.5;color:var(--tinta);
    white-space:pre-line}
  .detalhe b{color:var(--terra)}

  /* ---------- regador, termômetro, pacotes de semente ---------- */
  .ferramentas{display:flex;flex-direction:column;gap:18px}
  .ferramenta{background:var(--papel);border:3px solid var(--madeira);border-radius:18px 6px 18px 6px;
    padding:14px 16px 12px;box-shadow:0 5px 0 rgba(63,39,18,.35)}
  .ferramenta h3{font-family:Georgia,serif;font-size:16px;margin:0 0 4px;color:var(--terra)}
  .ferramenta .valor{font-family:Georgia,serif;font-size:31px;font-weight:bold;color:var(--verde);line-height:1.1}
  .ferramenta .nota-curta{font-size:11.5px;color:var(--cinza);line-height:1.5}
  .regador-cena{display:flex;align-items:flex-end;gap:10px}
  .regador-cena svg{width:118px;height:96px;flex:none}
  .gota{animation:pingar 1.6s ease-in infinite}
  .gota.g2{animation-delay:.5s}.gota.g3{animation-delay:1s}
  @keyframes pingar{0%{opacity:0;transform:translateY(0)}35%{opacity:1}100%{opacity:0;transform:translateY(13px)}}
  @media (prefers-reduced-motion:reduce){.gota{animation:none}}
  .termo{display:flex;gap:14px;align-items:stretch}
  .termo-tubo{position:relative;width:34px;height:168px;margin:4px 0 26px 10px;border:3px solid #7d7461;
    border-radius:17px 17px 10px 10px;background:#fdfaf0;overflow:visible}
  .termo-nivel{position:absolute;left:3px;right:3px;bottom:3px;height:0%;border-radius:12px;
    background:linear-gradient(180deg,#e08a3c,#b33a1e);transition:height .5s ease}
  .termo-bulbo{position:absolute;left:50%;bottom:-24px;transform:translateX(-50%);width:44px;height:44px;
    border-radius:50%;background:#b33a1e;border:3px solid #7d7461}
  .termo-escala{display:flex;flex-direction:column;justify-content:space-between;font-size:10.5px;
    color:var(--cinza);padding:2px 0 30px}
  .pacotes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .pacote{border:2px solid var(--madeira);border-radius:4px;padding:16px 8px 9px;text-align:center;position:relative;
    background:var(--creme)}
  .pacote::before{content:"";position:absolute;top:0;left:0;right:0;height:9px;border-bottom:2px dashed var(--madeira-clara)}
  .pacote:nth-child(odd){transform:rotate(-1.6deg)}
  .pacote:nth-child(even){transform:rotate(1.4deg)}
  .pacote.verde{background:#e2efcf}.pacote.seco{background:#f3ddba}.pacote.palha{background:#f7e7bd}
  .pacote .n{font-family:Georgia,serif;font-size:24px;font-weight:bold;line-height:1}
  .pacote .r{font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:var(--cinza);margin-top:3px}

  /* ---------- fila da rega + fileiras ---------- */
  .embaixo{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:20px;margin-top:24px;align-items:start}
  .folha{background:var(--papel);border:3px solid var(--madeira);border-radius:6px 20px 6px 20px;
    padding:16px 20px 14px;box-shadow:0 5px 0 rgba(63,39,18,.3)}
  .folha h2{font-family:Georgia,serif;font-size:21px;color:var(--terra);margin:0 0 4px}
  .folha .intro{font-size:12px;color:var(--cinza);margin:0 0 12px;line-height:1.55}
  ol.regas{list-style:none;margin:0;padding:0}
  ol.regas li{display:grid;grid-template-columns:30px minmax(0,1fr) auto;gap:10px;align-items:center;
    padding:10px 2px;border-top:2px dashed #cbb27e}
  ol.regas li:first-child{border-top:none}
  .gota-num{width:27px;height:27px;border-radius:50% 50% 50% 4px;transform:rotate(45deg);
    background:var(--agua);color:#fff;display:grid;place-items:center}
  .gota-num span{transform:rotate(-45deg);font-size:12px;font-weight:bold}
  .rega-nome{font-family:Consolas,'DejaVu Sans Mono',monospace;font-size:12.5px;font-weight:bold;word-break:break-all}
  .rega-dados{font-size:11.5px;color:var(--cinza);margin-top:2px}
  .secura{height:9px;border-radius:99px;background:#e9dcc0;margin-top:6px;overflow:hidden}
  .secura i{display:block;height:100%;border-radius:99px;background:repeating-linear-gradient(90deg,#b0622f 0 10px,#96501f 10px 20px)}
  .selo{display:inline-block;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:bold;
    border:2px solid var(--terra-escura);white-space:nowrap}
  .selo.critico{background:#8f2d12;color:#ffe9d6}.selo.alto{background:#b0622f;color:#fff}
  .selo.medio{background:var(--palha);color:#3d2c08}.selo.baixo{background:#dce8cb;color:#26591f}
  .fileira{padding:10px 2px;border-top:2px dashed #cbb27e}
  .fileira:first-of-type{border-top:none}
  .fileira .dir{font-family:Consolas,'DejaVu Sans Mono',monospace;font-size:12.5px;font-weight:bold}
  .fileira .dados{font-size:11.5px;color:var(--cinza);margin:2px 0 6px}
  .sulco{display:flex;height:16px;border:2px solid var(--madeira);border-radius:99px;overflow:hidden;background:#a87c48}
  .sulco i{display:block;height:100%;background:repeating-linear-gradient(90deg,#4c9a3f 0 9px,#3e7d3a 9px 18px)}
  .vazio{font-size:13px;color:var(--verde);font-weight:bold}
  .verso{margin-top:22px;background:var(--creme);border:2px dashed var(--madeira-clara);border-radius:14px;
    padding:14px 18px;font-size:12.5px;color:var(--cinza);line-height:1.65}
  .verso code{font-family:Consolas,'DejaVu Sans Mono',monospace;color:var(--terra)}
  footer{padding:18px 4px 4px;color:var(--cinza);font-size:12px;text-align:center}
  @media(max-width:920px){
    .jardim,.embaixo{grid-template-columns:1fr}
    .ferramentas{flex-direction:row;flex-wrap:wrap}.ferramenta{flex:1 1 240px}
  }
  @media(max-width:640px){
    h1{font-size:28px}.tam-7,.tam-6,.tam-5{grid-column:span 12}.tam-4{grid-column:span 6}
    .canteiro{min-height:164px}
  }
</style>
</head>
<body>
<div class="estufa">
<header>
  <div class="placa">
    <h1><span class="num">ARA 403</span> — Cobertura Viva</h1>
    <p class="slogan">O que não tem teste, fica a céu aberto.</p>
    <p class="sub">A planta da estufa, vista de cima: cada módulo é um canteiro cercado de madeira.
    Com teste correspondente, vira muda verde com flores; sem teste, é terra seca rachada;
    palha é teste órfão cujo módulo sumiu. Só leitura de nomes e texto — nada do seu código
    é executado e nada sai desta máquina.</p>
  </div>
  <div class="mangueira">
    <label for="pasta">Mangueira de entrada — qual pasta regar com o mapa?</label>
    <div class="cano">
      <input id="pasta" type="text" placeholder="/home/voce/projeto" aria-label="Caminho da pasta">
      <button id="btn-scan" type="button">Mapear a pasta</button>
      <button id="btn-demo" type="button" class="secundario">Ver o exemplo</button>
    </div>
    <div class="erro" id="erro" role="alert"></div>
  </div>
</header>

<div class="jardim">
  <section class="planta" aria-label="Planta da estufa: canteiros dos módulos e testes órfãos">
    <div class="planta-topo">
      <h2>Os canteiros<small id="planta-sub">mapeando a pasta…</small></h2>
      <div class="legenda" aria-label="Legenda dos canteiros">
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 V11" stroke="#2e6b2a" stroke-width="2.4" fill="none"/><ellipse cx="7.5" cy="10" rx="4.4" ry="2.4" fill="#4c9a3f" transform="rotate(-32 7.5 10)"/><ellipse cx="16.5" cy="10" rx="4.4" ry="2.4" fill="#79b657" transform="rotate(32 16.5 10)"/><circle cx="12" cy="5.5" r="3.2" fill="#e77fa2"/><circle cx="12" cy="5.5" r="1.3" fill="#f6c453"/></svg>muda — tem teste</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5 L10 10 L7 15 L14 20 M10 10 L17 8 L20 13 M7 15 L4 20" stroke="#6e4423" stroke-width="2" fill="none" stroke-linecap="round"/></svg>terra rachada — sem teste</span>
        <span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19 L19 4 M3 13 L13 3 M11 21 L21 11" stroke="#b98a2e" stroke-width="2.6" stroke-linecap="round"/></svg>palha — teste órfão</span>
      </div>
    </div>
    <div class="canteiros" id="canteiros"></div>
  </section>

  <aside class="ferramentas" aria-label="Regador, termômetro e pacotes de semente">
    <div class="ferramenta">
      <h3>O regador da cobertura</h3>
      <div class="regador-cena">
        <svg viewBox="0 0 130 104" role="img" aria-label="Regador com o nível de água da cobertura estrutural">
          <defs><clipPath id="corpo-regador"><path d="M38 34 h46 l5 58 a6 6 0 0 1 -6 6 H41 a6 6 0 0 1 -6 -6 Z"/></clipPath></defs>
          <path d="M84 42 q30 -4 34 18" fill="none" stroke="#2e6b2a" stroke-width="7" stroke-linecap="round"/>
          <path d="M38 52 L10 30 l-5 10 L33 66 Z" fill="#3e7d3a"/>
          <ellipse cx="8" cy="34" rx="7" ry="11" fill="#2e6b2a" transform="rotate(38 8 34)"/>
          <path d="M38 34 h46 l5 58 a6 6 0 0 1 -6 6 H41 a6 6 0 0 1 -6 -6 Z" fill="#e9f2dc" stroke="#2e6b2a" stroke-width="4"/>
          <g clip-path="url(#corpo-regador)"><rect id="agua-nivel" x="30" y="98" width="66" height="0" fill="#5b9bc4"/></g>
          <path d="M46 34 q15 -16 30 0" fill="none" stroke="#2e6b2a" stroke-width="6" stroke-linecap="round"/>
          <g fill="#3d7ea6">
            <path class="gota" d="M4 52 q4 7 0 10 q-4 -3 0 -10"/>
            <path class="gota g2" d="M13 56 q4 7 0 10 q-4 -3 0 -10"/>
            <path class="gota g3" d="M-4 56 q4 7 0 10 q-4 -3 0 -10" transform="translate(6 0)"/>
          </g>
        </svg>
        <div>
          <div class="valor" id="cobertura-valor">—</div>
          <div class="nota-curta" id="cobertura-nota">dos módulos com teste correspondente</div>
        </div>
      </div>
    </div>

    <div class="ferramenta">
      <h3>Termômetro de risco</h3>
      <div class="termo">
        <div class="termo-tubo" role="img" aria-label="Termômetro do risco a céu aberto, escala de 0 a 500">
          <div class="termo-nivel" id="termo-nivel"></div>
          <div class="termo-bulbo"></div>
        </div>
        <div class="termo-escala" aria-hidden="true"><span>500</span><span>250</span><span>0</span></div>
        <div>
          <div class="valor" id="risco-valor" style="color:#b33a1e">—</div>
          <div class="nota-curta" id="risco-nota">risco a céu aberto</div>
        </div>
      </div>
    </div>

    <div class="ferramenta">
      <h3>Pacotes de semente</h3>
      <div class="pacotes" id="pacotes"></div>
    </div>
  </aside>
</div>

<div class="embaixo">
  <section class="folha" aria-label="Fila da rega: maiores riscos">
    <h2>Fila da rega — quem pede água primeiro</h2>
    <p class="intro">Os módulos a céu aberto, do mais seco ao menos seco. A barra é a secura
    relativa ao pior canteiro; risco = linhas + 4 × ramos.</p>
    <ol class="regas" id="regas"></ol>
  </section>
  <section class="folha" aria-label="Fileiras por diretório">
    <h2>Fileiras por diretório</h2>
    <p class="intro">Cada fileira é um diretório: o sulco verde é a fração de módulos cobertos,
    o resto é terra exposta.</p>
    <div id="fileiras"></div>
  </section>
</div>

<p class="verso">Verso do pacote de sementes: um teste corresponde a um módulo quando os nomes casam
pelas convenções usuais (<code>precos.test.ts</code> ↔ <code>precos.ts</code>,
<code>test_frete.py</code> ↔ <code>frete.py</code>, <code>estoque_test.go</code> ↔
<code>estoque.go</code>, pastas <code>__tests__/</code>, <code>tests/</code>, <code>spec/</code>).
Risco de módulo descoberto = linhas + 4 × ramos (desvios contados no texto);
risco de módulo coberto = round(0,1 × linhas + 0,2 × ramos); o termômetro usa escala de 0 a 500.
Isto <strong>não</strong> mede cobertura de linhas executadas: mostra onde o teste nem existe.
Para saber o que uma mudança pede de teste, veja o ARA 432 Regressa; aqui o olhar é a estrutura inteira.</p>

<footer>ARA 403 · roda só em 127.0.0.1:4030 · sem rede, sem executar o código analisado · MIT, allyxzs</footer>
</div>
<script>
"use strict";
function el(id){return document.getElementById(id);}
function texto(tag, classe, conteudo){
  var n=document.createElement(tag);
  if(classe)n.className=classe;
  n.textContent=conteudo;
  return n;
}
function pct(n){return n.toFixed(1).replace(".",",")+"%";}
function escHtml(s){
  return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
function mostrarErro(msg){
  var e=el("erro");
  if(!msg){e.style.display="none";e.textContent="";return;}
  e.style.display="block";e.textContent=msg;
}
/* sorteio determinístico: mesma muda, mesmo desenho, sempre */
function sorteio(semente){
  var s=semente%2147483647; if(s<=0)s+=2147483646;
  return function(){ s=s*16807%2147483647; return (s-1)/2147483646; };
}
var CORES_FLOR=["#e77fa2","#f6c453","#f2f0e4","#c39bd3","#ef8354"];
function muda(x,y,escala,flor){
  var s='<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+') scale('+escala.toFixed(2)+')">';
  s+='<path d="M0 14 C -1 6, 1 2, 0 -4" stroke="#2e6b2a" stroke-width="3" fill="none" stroke-linecap="round"/>';
  s+='<ellipse cx="-8" cy="4" rx="9" ry="4.4" fill="#4c9a3f" transform="rotate(-34 -8 4)"/>';
  s+='<ellipse cx="8" cy="2" rx="9" ry="4.4" fill="#79b657" transform="rotate(30 8 2)"/>';
  if(flor){
    for(var p=0;p<5;p++){
      var a=p*72*Math.PI/180;
      s+='<circle cx="'+(Math.cos(a)*6).toFixed(1)+'" cy="'+(-10+Math.sin(a)*6).toFixed(1)+'" r="5" fill="'+flor+'"/>';
    }
    s+='<circle cx="0" cy="-10" r="3.4" fill="#f6c453"/>';
  }
  return s+"</g>";
}
function cenaCoberto(indice,qtd){
  var rnd=sorteio(4030+indice*977), s="";
  for(var i=0;i<14;i++){
    s+='<circle cx="'+(20+rnd()*260).toFixed(0)+'" cy="'+(16+rnd()*148).toFixed(0)+'" r="'+(16+rnd()*24).toFixed(0)+
       '" fill="'+(i%2?"#3e7d3a":"#558f45")+'" opacity="0.55"/>';
  }
  for(var j=0;j<qtd;j++){
    s+=muda(34+rnd()*232, 44+rnd()*104, 0.85+rnd()*0.7,
            j%2===0?CORES_FLOR[(indice+j)%CORES_FLOR.length]:null);
  }
  return s;
}
function cenaSeco(indice,grave){
  var rnd=sorteio(8110+indice*613), s="";
  for(var i=0;i<9;i++){
    s+='<ellipse cx="'+(18+rnd()*264).toFixed(0)+'" cy="'+(14+rnd()*152).toFixed(0)+'" rx="'+(10+rnd()*20).toFixed(0)+
       '" ry="'+(5+rnd()*8).toFixed(0)+'" fill="'+(grave?"#9c6c3a":"#b98d55")+'" opacity="0.6"/>';
  }
  var rachaduras=grave?7:5;
  for(var c=0;c<rachaduras;c++){
    var x=24+rnd()*240, y=20+rnd()*130, d="M"+x.toFixed(0)+" "+y.toFixed(0);
    for(var seg=0;seg<4;seg++){
      x+=(rnd()-0.35)*64; y+=(rnd()-0.3)*40;
      d+=" L"+x.toFixed(0)+" "+y.toFixed(0);
    }
    s+='<path d="'+d+'" stroke="#5d3a1a" stroke-width="'+(grave?3.4:2.6)+'" fill="none" stroke-linecap="round" opacity="0.85"/>';
  }
  for(var t=0;t<4;t++){
    var tx=36+rnd()*228, ty=48+rnd()*96;
    s+='<path d="M'+tx.toFixed(0)+' '+ty.toFixed(0)+' l-7 -15 M'+tx.toFixed(0)+' '+ty.toFixed(0)+
       ' l0 -17 M'+tx.toFixed(0)+' '+ty.toFixed(0)+' l8 -14" stroke="#8a6a34" stroke-width="2.4" stroke-linecap="round" fill="none"/>';
  }
  return s;
}
function cenaPalha(indice){
  var rnd=sorteio(5550+indice*389), s="";
  for(var i=0;i<16;i++){
    var x=rnd()*280, y=rnd()*170;
    s+='<path d="M'+x.toFixed(0)+' '+y.toFixed(0)+' l'+(26+rnd()*30).toFixed(0)+' '+(-12-rnd()*14).toFixed(0)+
       '" stroke="#a87f2c" stroke-width="3" stroke-linecap="round" opacity="0.7"/>';
  }
  s+=muda(150,96,1.15,CORES_FLOR[indice%CORES_FLOR.length]);
  return s;
}
function svgCena(tipo,indice,qtd,grave){
  var corpo=tipo==="coberto"?cenaCoberto(indice,qtd):
            tipo==="orfao"?cenaPalha(indice):cenaSeco(indice,grave);
  return '<svg class="cena" viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+corpo+"</svg>";
}
var LARGURAS=[7,5,4,4,4,6,6,5,7,4,4,4];
function desenhar(r){
  mostrarErro("");
  var res=r.resumo;

  /* regador + termômetro + pacotes */
  var nivelAgua=Math.max(0,Math.min(100,res.coberturaEstrutural));
  var agua=el("agua-nivel");
  agua.setAttribute("y",String(98-64*nivelAgua/100));
  agua.setAttribute("height",String(64*nivelAgua/100));
  el("cobertura-valor").textContent=pct(res.coberturaEstrutural);
  el("cobertura-nota").textContent=res.cobertos+" de "+res.modulos+
    " módulos com teste · "+pct(res.coberturaLinhas)+" das linhas";
  el("termo-nivel").style.height=Math.min(100,res.riscoDescoberto/5)+"%";
  el("risco-valor").textContent=String(res.riscoDescoberto);
  el("risco-nota").textContent="risco a céu aberto, de "+res.riscoTotal+" no total (escala 0–500)";
  el("planta-sub").textContent=res.modulos+" módulos · "+res.cobertos+" com muda · "+
    res.descobertos+" em terra rachada · "+res.orfaos+" em palha";

  var pacotes=el("pacotes");pacotes.textContent="";
  [[res.cobertos,"com teste","verde"],[res.descobertos,"a céu aberto","seco"],
   [res.orfaos,"órfãos","palha"],[res.linhasDescobertas,"linhas expostas","seco"]].forEach(function(d){
    var p=texto("div","pacote "+d[2],"");
    p.appendChild(texto("div","n",String(d[0])));
    p.appendChild(texto("div","r",d[1]));
    pacotes.appendChild(p);
  });

  /* canteiros irregulares, do maior risco ao menor */
  var grade=el("canteiros");grade.textContent="";
  var modulos=r.modulos.slice().sort(function(a,b){return b.risco-a.risco;});
  var posicao=0;
  function canteiro(tipo,grave,nome,detalheHtml,qtdMudas){
    var c=texto("article","canteiro "+tipo+(grave?" alto":"")+
      " forma-"+(posicao%4)+" tam-"+LARGURAS[posicao%LARGURAS.length],"");
    c.innerHTML=svgCena(tipo,posicao,qtdMudas,grave);
    c.appendChild(texto("div","plaquinha",nome));
    var d=texto("div","detalhe","");
    d.innerHTML=detalheHtml;
    c.appendChild(d);
    grade.appendChild(c);
    posicao++;
  }
  modulos.forEach(function(m){
    var grave=!m.testado&&(m.nivel==="alto"||m.nivel==="critico");
    var detalhe=m.linhas+" linhas · "+m.ramos+" ramos · <b>risco "+m.risco+"</b> ("+
      (m.nivel==="medio"?"médio":m.nivel==="critico"?"crítico":m.nivel)+")";
    detalhe+=m.testado?"\\nregado por "+escHtml(m.testes.join(", ")):"\\nsem teste — terra rachada";
    var mudas=Math.max(3,Math.min(9,Math.round(m.linhas/9)));
    canteiro(m.testado?"coberto":"descoberto",grave,m.caminho,detalhe,mudas);
  });
  r.orfaos.forEach(function(t){
    canteiro("orfao",false,t.caminho,
      t.linhas+" linhas\\nteste órfão: o módulo sumiu do canteiro",1);
  });
  if(modulos.length===0&&r.orfaos.length===0){
    grade.appendChild(texto("p","vazio","Nenhum módulo nesta pasta — terra virgem, sem canteiros."));
  }

  /* fila da rega */
  var regas=el("regas");regas.textContent="";
  if(r.maioresRiscos.length===0){
    regas.appendChild(texto("li","vazio","Nenhum módulo a céu aberto — a estufa está fechada e regada."));
  }
  var pior=r.maioresRiscos.length?r.maioresRiscos[0].risco:1;
  r.maioresRiscos.forEach(function(m,i){
    var li=document.createElement("li");
    var gota=texto("div","gota-num","");
    gota.appendChild(texto("span","",String(i+1)));
    li.appendChild(gota);
    var meio=document.createElement("div");
    meio.appendChild(texto("div","rega-nome",m.caminho));
    meio.appendChild(texto("div","rega-dados",
      m.linhas+" linhas · "+m.ramos+" ramos · risco "+m.risco));
    var secura=texto("div","secura","");
    var barra=document.createElement("i");
    barra.style.width=Math.max(4,Math.round(100*m.risco/pior))+"%";
    secura.appendChild(barra);
    meio.appendChild(secura);
    li.appendChild(meio);
    li.appendChild(texto("span","selo "+m.nivel,
      m.nivel==="medio"?"médio":m.nivel==="critico"?"crítico":m.nivel));
    regas.appendChild(li);
  });

  /* fileiras por diretório */
  var fileiras=el("fileiras");fileiras.textContent="";
  r.canteiros.forEach(function(c){
    var f=texto("div","fileira","");
    f.appendChild(texto("div","dir",c.diretorio+"/"));
    f.appendChild(texto("div","dados",c.cobertos+" de "+c.modulos+" cobertos ("+pct(c.cobertura)+
      ") · "+c.linhasDescobertas+" linhas a céu aberto · risco "+c.risco));
    var sulco=texto("div","sulco","");
    sulco.setAttribute("role","img");
    sulco.setAttribute("aria-label","Cobertura de "+c.diretorio+": "+pct(c.cobertura));
    var verde=document.createElement("i");
    verde.style.width=c.cobertura+"%";
    sulco.appendChild(verde);
    f.appendChild(sulco);
    fileiras.appendChild(f);
  });
}
function buscar(url){
  fetch(url).then(function(resp){
    return resp.json().then(function(corpo){
      if(!resp.ok){mostrarErro(corpo.erro||("Erro "+resp.status));return;}
      desenhar(corpo);
    });
  }).catch(function(e){mostrarErro("Não consegui falar com o servidor local: "+e.message);});
}
el("btn-demo").addEventListener("click",function(){buscar("/api/demo");});
el("btn-scan").addEventListener("click",function(){
  var pasta=el("pasta").value.trim();
  if(!pasta){mostrarErro("Informe o caminho da pasta, ou clique em Ver o exemplo.");return;}
  buscar("/api/scan?path="+encodeURIComponent(pasta));
});
el("pasta").addEventListener("keydown",function(ev){
  if(ev.key==="Enter")el("btn-scan").click();
});
buscar("/api/demo");
</script>
</body>
</html>
`;
}
