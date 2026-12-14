// Interface web do ARA 403: uma estufa de canteiros.
// Cada módulo é um canteiro — verde quando tem teste correspondente,
// terra exposta quando está a céu aberto, palha para teste órfão.
// HTML/CSS/JS embutidos, sem CDN, sem fonte externa, sem rede.

export function paginaHtml(): string {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 403 — Cobertura Viva</title>
<style>
  :root{
    --terra:#6e3d1c; --terra-clara:#a05a2c; --verde:#3e7d3a; --verde-claro:#7fae5a;
    --palha:#d9a441; --papel:#f6f1e3; --cartao:#fffdf4; --tinta:#2e2a20; --cinza:#6b6350;
    --linha:#d8c9a3; --vidro:#dfe9d2;
  }
  *{box-sizing:border-box}
  body{margin:0;font-family:Verdana,Geneva,sans-serif;background:var(--papel);color:var(--tinta)}
  header{background:linear-gradient(180deg,var(--vidro),var(--papel));border-bottom:3px solid var(--terra);padding:22px 20px 14px}
  .telhado{display:flex;gap:0;max-width:1060px;margin:0 auto 10px}
  .vidro{flex:1;height:34px;border:2px solid #a9bd93;border-bottom:none;background:rgba(255,255,255,.45);
    clip-path:polygon(50% 0,100% 100%,0 100%)}
  .miolo{max-width:1060px;margin:0 auto;padding:0 20px}
  h1{font-family:Georgia,serif;font-size:34px;margin:4px 0 2px}
  h1 .num{color:var(--verde)}
  .slogan{font-family:Georgia,serif;font-style:italic;font-size:18px;color:var(--terra);margin:0 0 8px}
  .sub{color:var(--cinza);font-size:13px;line-height:1.55;max-width:760px}
  .barra-scan{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 4px}
  .barra-scan input{flex:1;min-width:260px;padding:10px 12px;border:2px solid var(--linha);border-radius:6px;
    font-family:Consolas,monospace;font-size:13px;background:var(--cartao);color:var(--tinta)}
  button{padding:10px 18px;border:none;border-radius:6px;background:var(--verde);color:#fff;
    font-family:Verdana,sans-serif;font-size:13px;font-weight:bold;cursor:pointer}
  button:hover{background:#33682f}
  button.secundario{background:var(--terra-clara)}
  button.secundario:hover{background:var(--terra)}
  .erro{display:none;background:#f7e3d3;border:1px solid var(--terra-clara);color:var(--terra);
    padding:10px 14px;border-radius:6px;font-size:13px;margin:12px 0}
  .cartoes{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:20px 0}
  .cartao{background:var(--cartao);border:1px solid var(--linha);border-top:5px solid var(--verde-claro);
    border-radius:8px;padding:14px}
  .cartao.terra{border-top-color:var(--terra-clara)}
  .cartao.palha{border-top-color:var(--palha)}
  .cartao .valor{font-family:Georgia,serif;font-size:30px;font-weight:bold}
  .cartao .rotulo{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--cinza);margin-top:2px}
  h2{font-family:Georgia,serif;font-size:22px;margin:28px 0 6px;color:var(--terra)}
  .legenda{display:flex;gap:18px;flex-wrap:wrap;font-size:12px;color:var(--cinza);margin:6px 0 12px}
  .amostra{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin-right:5px}
  .canteiros{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
  .canteiro{border-radius:8px;padding:12px 12px 10px;border:2px solid rgba(0,0,0,.14);min-height:104px;
    display:flex;flex-direction:column;justify-content:space-between}
  .canteiro.coberto{background:repeating-linear-gradient(0deg,#4c8a44 0 14px,#437c3c 14px 28px);color:#f2f7e8}
  .canteiro.descoberto{background:repeating-linear-gradient(0deg,#9c5a2e 0 14px,#8a4f27 14px 28px);color:#fdf3e3}
  .canteiro.descoberto.alto{background:repeating-linear-gradient(0deg,#7c3f1d 0 14px,#6e3718 14px 28px)}
  .canteiro.orfao{background:repeating-linear-gradient(0deg,#d9a441 0 14px,#c99535 14px 28px);color:#3d2c08}
  .canteiro .nome{font-family:Consolas,monospace;font-size:12px;font-weight:bold;word-break:break-all}
  .canteiro .detalhe{font-size:11px;opacity:.92;line-height:1.5;margin-top:8px}
  table{width:100%;border-collapse:collapse;background:var(--cartao);border:1px solid var(--linha);
    border-radius:8px;overflow:hidden;font-size:13px}
  th{background:#efe6cf;text-align:left;padding:10px 12px;font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--terra)}
  td{padding:9px 12px;border-top:1px solid #ece1c6;vertical-align:top}
  td.mono,th.mono{font-family:Consolas,monospace;font-size:12px}
  .selo{display:inline-block;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:bold}
  .selo.critico{background:#7c2d12;color:#ffe9d6}.selo.alto{background:#a05a2c;color:#fff}
  .selo.medio{background:#d9a441;color:#3d2c08}.selo.baixo{background:#dce8cb;color:#33682f}
  .nota{font-size:12px;color:var(--cinza);line-height:1.6;margin:14px 0 30px}
  footer{border-top:2px solid var(--linha);padding:16px 20px 26px;color:var(--cinza);font-size:12px}
  @media(max-width:640px){h1{font-size:27px}.canteiros{grid-template-columns:repeat(auto-fill,minmax(128px,1fr))}}
</style>
</head>
<body>
<header>
  <div class="telhado" aria-hidden="true">
    <div class="vidro"></div><div class="vidro"></div><div class="vidro"></div><div class="vidro"></div>
    <div class="vidro"></div><div class="vidro"></div><div class="vidro"></div><div class="vidro"></div>
  </div>
  <div class="miolo" style="padding:0">
    <h1><span class="num">ARA 403</span> — Cobertura Viva</h1>
    <p class="slogan">O que não tem teste, fica a céu aberto.</p>
    <p class="sub">Mapa estrutural de testes da sua pasta: cada módulo é um canteiro da estufa.
    Verde, tem teste correspondente; terra, está descoberto; palha, é teste órfão cujo módulo sumiu.
    A análise é só leitura de nomes e texto — nada do seu código é executado e nada sai desta máquina.</p>
    <div class="barra-scan">
      <input id="pasta" type="text" placeholder="Caminho da pasta para analisar, ex.: /home/voce/projeto" aria-label="Caminho da pasta">
      <button id="btn-scan" type="button">Mapear a pasta</button>
      <button id="btn-demo" type="button" class="secundario">Ver o exemplo</button>
    </div>
    <div class="erro" id="erro" role="alert"></div>
  </div>
</header>
<main class="miolo">
  <section class="cartoes" id="cartoes" aria-label="Resumo"></section>

  <h2>Os canteiros</h2>
  <div class="legenda">
    <span><span class="amostra" style="background:#4c8a44"></span>coberto — tem teste correspondente</span>
    <span><span class="amostra" style="background:#9c5a2e"></span>a céu aberto — sem teste</span>
    <span><span class="amostra" style="background:#7c3f1d"></span>terra escura — risco alto ou crítico</span>
    <span><span class="amostra" style="background:#d9a441"></span>órfão — teste sem módulo</span>
  </div>
  <section class="canteiros" id="canteiros" aria-label="Módulos e testes órfãos"></section>

  <h2>Onde o risco se concentra</h2>
  <table>
    <thead><tr>
      <th class="mono">Módulo descoberto</th><th>Linhas</th><th>Ramos</th><th>Risco</th><th>Nível</th>
    </tr></thead>
    <tbody id="riscos"></tbody>
  </table>

  <h2>Diretórios</h2>
  <table>
    <thead><tr>
      <th class="mono">Diretório</th><th>Cobertos</th><th>Cobertura</th>
      <th>Linhas a céu aberto</th><th>Risco</th>
    </tr></thead>
    <tbody id="diretorios"></tbody>
  </table>

  <p class="nota">Como o mapa é desenhado: um teste corresponde a um módulo quando os nomes casam pelas
  convenções usuais (<span style="font-family:Consolas,monospace">precos.test.ts</span> ↔
  <span style="font-family:Consolas,monospace">precos.ts</span>,
  <span style="font-family:Consolas,monospace">test_frete.py</span> ↔
  <span style="font-family:Consolas,monospace">frete.py</span>,
  <span style="font-family:Consolas,monospace">estoque_test.go</span> ↔
  <span style="font-family:Consolas,monospace">estoque.go</span>).
  Risco de módulo descoberto = linhas + 4 × ramos (desvios contados no texto);
  risco de módulo coberto = round(0,1 × linhas + 0,2 × ramos).
  Isto <strong>não</strong> mede cobertura de linhas executadas: mostra onde o teste nem existe.
  Para saber o que uma mudança pede de teste, veja o ARA 432 Regressa; aqui o olhar é a estrutura inteira.</p>
</main>
<footer><div class="miolo" style="padding:0">ARA 403 · roda só em 127.0.0.1:4030 · sem rede, sem executar o código analisado · MIT, allyxzs</div></footer>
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
function mostrarErro(msg){
  var e=el("erro");
  if(!msg){e.style.display="none";e.textContent="";return;}
  e.style.display="block";e.textContent=msg;
}
function desenhar(r){
  mostrarErro("");
  var res=r.resumo;
  var cartoes=el("cartoes");cartoes.textContent="";
  var dados=[
    [pct(res.coberturaEstrutural),"módulos cobertos",""],
    [res.cobertos+" / "+res.modulos,"módulos com teste",""],
    [String(res.descobertos),"a céu aberto","terra"],
    [String(res.orfaos),"testes órfãos","palha"],
    [String(res.riscoDescoberto),"risco a céu aberto","terra"]
  ];
  dados.forEach(function(d){
    var c=texto("div","cartao "+d[2],"");
    c.appendChild(texto("div","valor",d[0]));
    c.appendChild(texto("div","rotulo",d[1]));
    cartoes.appendChild(c);
  });

  var grade=el("canteiros");grade.textContent="";
  var modulos=r.modulos.slice().sort(function(a,b){return b.risco-a.risco;});
  modulos.forEach(function(m){
    var classe="canteiro "+(m.testado?"coberto":"descoberto"+((m.nivel==="alto"||m.nivel==="critico")?" alto":""));
    var c=texto("div",classe,"");
    c.appendChild(texto("div","nome",m.caminho));
    var detalhe=m.linhas+" linhas · "+m.ramos+" ramos · risco "+m.risco;
    detalhe+=m.testado?"\\n← "+m.testes.join(", "):"\\nsem teste correspondente";
    var d=texto("div","detalhe",detalhe);
    d.style.whiteSpace="pre-line";
    c.appendChild(d);
    grade.appendChild(c);
  });
  r.orfaos.forEach(function(t){
    var c=texto("div","canteiro orfao","");
    c.appendChild(texto("div","nome",t.caminho));
    var d=texto("div","detalhe",t.linhas+" linhas\\nteste órfão: módulo não encontrado");
    d.style.whiteSpace="pre-line";
    c.appendChild(d);
    grade.appendChild(c);
  });

  var riscos=el("riscos");riscos.textContent="";
  if(r.maioresRiscos.length===0){
    var tr=document.createElement("tr");
    var td=texto("td","","Nenhum módulo a céu aberto — a estufa está fechada.");
    td.colSpan=5;tr.appendChild(td);riscos.appendChild(tr);
  }
  r.maioresRiscos.forEach(function(m){
    var tr=document.createElement("tr");
    tr.appendChild(texto("td","mono",m.caminho));
    tr.appendChild(texto("td","",String(m.linhas)));
    tr.appendChild(texto("td","",String(m.ramos)));
    tr.appendChild(texto("td","",String(m.risco)));
    var tdNivel=document.createElement("td");
    tdNivel.appendChild(texto("span","selo "+m.nivel,m.nivel==="medio"?"médio":m.nivel==="critico"?"crítico":m.nivel));
    tr.appendChild(tdNivel);
    riscos.appendChild(tr);
  });

  var dirs=el("diretorios");dirs.textContent="";
  r.canteiros.forEach(function(c){
    var tr=document.createElement("tr");
    tr.appendChild(texto("td","mono",c.diretorio+"/"));
    tr.appendChild(texto("td","",c.cobertos+" / "+c.modulos));
    tr.appendChild(texto("td","",pct(c.cobertura)));
    tr.appendChild(texto("td","",String(c.linhasDescobertas)));
    tr.appendChild(texto("td","",String(c.risco)));
    dirs.appendChild(tr);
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
