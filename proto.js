// Protótipo do ARES — tudo local, dados fictícios.
(function(){
  'use strict';
  var FIRMS=[
    {id:'A',nome:'Escritório Exemplo A',uf:'MG',trib:'TJMG',area:'Previdenciário',e30:5,e90:11,prio:'Alta',cat:'Alvará de levantamento',conf:0.98,
     trecho:'Fica(m) intimado(s) o(s) advogado(s) da expedição do alvará de levantamento nos autos em epígrafe, para as providências cabíveis. [texto fictício]'},
    {id:'B',nome:'Escritório Exemplo B',uf:'SP',trib:'TJSP',area:'Cível',e30:3,e90:7,prio:'Alta',cat:'RPV / precatório',conf:0.96,
     trecho:'Intimem-se as partes da expedição da requisição de pequeno valor (RPV), nos termos da decisão anterior. [texto fictício]'},
    {id:'C',nome:'Escritório Exemplo C',uf:'MG',trib:'TRF6',area:'Previdenciário',e30:2,e90:6,prio:'Média',cat:'RPV / precatório',conf:0.97,
     trecho:'Ciência às partes da expedição do ofício requisitório, que seguirá para pagamento conforme o calendário do tribunal. [texto fictício]'},
    {id:'D',nome:'Escritório Exemplo D',uf:'RJ',trib:'TJRJ',area:'Consumidor',e30:2,e90:3,prio:'Média',cat:'Acordo homologado com depósito',conf:0.81,
     trecho:'Homologo o acordo celebrado. Após a comprovação do depósito, expeça-se o necessário. [texto fictício]'},
    {id:'E',nome:'Escritório Exemplo E',uf:'MG',trib:'TRT3',area:'Trabalhista',e30:4,e90:9,prio:'Alta',cat:'Alvará de levantamento',conf:0.95,
     trecho:'Libere-se ao credor o valor depositado, por meio de alvará, intimando-se o(a) procurador(a). [texto fictício]'},
    {id:'F',nome:'Escritório Exemplo F',uf:'PR',trib:'TJPR',area:'Cível',e30:1,e90:2,prio:'Baixa',cat:'Alvará de levantamento',conf:0.97,naoContatar:true,
     trecho:'Expeça-se alvará para levantamento da quantia depositada em favor do exequente. [texto fictício]'}
  ];
  var STATUS={aguardando:'Aguardando aprovação',revisao:'Revisão humana',aprovado:'Aprovado p/ 1º contato',barrado:'Barrado',naocontatar:'Não contatar'};
  var state={}, ledger=[], sel=null;
  function initState(){
    state={};
    FIRMS.forEach(function(f){state[f.id]={status:f.naoContatar?'naocontatar':(f.conf<0.95?'revisao':'aguardando'),confirmada:false};});
  }
  var $=function(id){return document.getElementById(id)};
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  var hasCrypto=!!(window.crypto&&crypto.subtle);

  async function sha256(txt){
    var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));
    return Array.from(new Uint8Array(buf)).map(function(b){return b.toString(16).padStart(2,'0')}).join('');
  }
  function payload(r){return JSON.stringify({seq:r.seq,data:r.data,acao:r.acao,escritorio:r.escritorio,politica:r.politica,aprovador:r.aprovador,detalhe:r.detalhe});}
  async function addEntry(acao,escritorio,politica,detalhe){
    var prev=ledger.length?ledger[ledger.length-1].hash:'0'.repeat(64);
    var r={seq:ledger.length+1,data:new Date().toLocaleString('pt-BR'),acao:acao,escritorio:escritorio,politica:politica,aprovador:'Pessoa da equipe (demo)',detalhe:detalhe,prev:prev};
    r.hash=hasCrypto?await sha256(prev+payload(r)):'(indisponível: abra por https)';
    ledger.push(r); renderLedger(); renderKpis();
  }
  async function verify(){
    var out=$('verify'); var prev='0'.repeat(64), okAll=true, brokenAt=null;
    for(var i=0;i<ledger.length;i++){
      var r=ledger[i]; var h=await sha256(prev+payload(r));
      r._broken=(h!==r.hash)||(r.prev!==prev);
      if(r._broken&&okAll){okAll=false;brokenAt=r.seq;}
      prev=r.hash;
    }
    renderLedger();
    out.className='verify '+(okAll?'ok':'bad');
    out.textContent=okAll?'✓ Corrente íntegra: '+ledger.length+' registro(s) conferido(s), cada lacre bate com o anterior.':'✗ Corrente quebrada no registro nº '+brokenAt+': o conteúdo foi alterado depois de lacrado.';
  }
  function tamper(){
    if(ledger.length<2){var o=$('verify');o.className='verify bad';o.textContent='Faça ao menos uma ação (aprovar ou barrar) antes de simular a adulteração.';return;}
    var r=ledger[1]; r.detalhe=r.detalhe+' [ALTERADO DEPOIS]'; verify();
  }
  function renderKpis(){
    var c={aguardando:0,aprovado:0};
    FIRMS.forEach(function(f){var s=state[f.id].status;if(s==='aguardando'||s==='revisao')c.aguardando++;if(s==='aprovado')c.aprovado++;});
    $('k-wait').textContent=c.aguardando;$('k-ok').textContent=c.aprovado;$('k-ledger').textContent=ledger.length;
  }
  function filtered(){
    var q=$('f-q').value.trim().toLowerCase(),t=$('f-trib').value,p=$('f-prio').value,s=$('f-status').value;
    return FIRMS.filter(function(f){return (!q||f.nome.toLowerCase().indexOf(q)>=0)&&(!t||f.trib===t)&&(!p||f.prio===p)&&(!s||state[f.id].status===s);});
  }
  function prioClass(p){return p==='Alta'?'alta':(p==='Média'?'media':'baixa')}
  function renderList(){
    var L=$('list'),fs=filtered();
    if(!fs.length){L.innerHTML='<p class="empty">Nenhum escritório com esses filtros.</p>';return;}
    L.innerHTML=fs.map(function(f){var st=state[f.id].status;return '<button type="button" class="firm" data-id="'+f.id+'" aria-current="'+(sel===f.id)+'">'+
      '<span class="nmcell"><span class="nm">'+esc(f.nome)+'</span><br><span class="sm">OAB/'+f.uf+' 000000 · '+esc(f.area)+'</span></span>'+
      '<span>'+f.trib+'</span><span><strong>'+f.e30+'</strong> <span class="sm">liberações</span></span>'+
      '<span><span class="pill '+prioClass(f.prio)+'">'+f.prio+'</span></span>'+
      '<span><span class="pill '+st+'">'+STATUS[st]+'</span></span></button>';}).join('');
  }
  function draftText(f){return 'Bom dia, Dr(a). [nome]. Sou [nome], do Split Jurídico, um software que prepara o repasse ao cliente e a prestação de contas a partir do alvará, sem o dinheiro sair da conta do escritório. Posso mostrar em 20 minutos, com números do seu próprio escritório? Se preferir que não voltemos a contatar, é só responder.';}
  function renderDetail(){
    var D=$('detail');
    if(!sel){D.innerHTML='<h3>Selecione um escritório</h3><p style="color:var(--muted)">Clique numa linha para abrir a ficha. Repare nas regras: confiança abaixo de 0,95 exige revisão humana, e quem está na lista de não contato fica bloqueado.</p>';return;}
    var f=FIRMS.find(function(x){return x.id===sel}),s=state[f.id],low=f.conf<0.95;
    var msg='',canApprove=true,canBar=true,confirmBtn='';
    if(s.status==='naocontatar'){msg='<div class="rule-msg block"><strong>Bloqueado pelo motor de regras:</strong> este escritório pediu para não ser contatado. Nenhuma ação de contato é permitida, em nenhum canal.</div>';canApprove=false;canBar=false;}
    else if(s.status==='aprovado'){msg='<div class="rule-msg info"><strong>Aprovado.</strong> Uma pessoa da equipe fará o 1º contato. O ARES não envia nada sozinho.</div>';canApprove=false;}
    else if(s.status==='barrado'){msg='<div class="rule-msg warn"><strong>Barrado.</strong> O escritório não será abordado agora.</div>';canBar=false;}
    else if(low&&!s.confirmada){msg='<div class="rule-msg warn"><strong>Revisão humana obrigatória:</strong> a confiança da classificação ('+f.conf.toFixed(2).replace('.',',')+') está abaixo de 0,95. Confirme a leitura antes de aprovar.</div>';canApprove=false;confirmBtn='<button type="button" class="btn btn-line" id="b-confirm">Confirmar classificação</button>';}
    else{msg='<div class="rule-msg info">Regras atendidas: alvo é escritório, fora da lista de não contato, classificação confiável. <strong>Falta só a aprovação de uma pessoa.</strong></div>';}
    D.innerHTML='<span class="pill '+s.status+'">'+STATUS[s.status]+'</span>'+
      '<h3 style="margin-top:10px">'+esc(f.nome)+'</h3><div style="color:var(--muted);font-size:.9rem">OAB/'+f.uf+' 000000 · '+f.trib+' · '+esc(f.area)+'</div>'+
      '<dl class="kv"><dt>Liberações (30 dias)</dt><dd>'+f.e30+'</dd><dt>Liberações (90 dias)</dt><dd>'+f.e90+'</dd><dt>Prioridade (regra)</dt><dd>'+f.prio+'</dd><dt>Classificação</dt><dd>'+esc(f.cat)+'</dd></dl>'+
      '<div style="font-size:.85rem;font-weight:700;color:var(--muted)">Confiança da classificação: '+f.conf.toFixed(2).replace('.',',')+'</div>'+
      '<div class="conf'+(low?' low':'')+'" role="img" aria-label="Confiança '+Math.round(f.conf*100)+'%"><i style="width:'+Math.round(f.conf*100)+'%"></i></div>'+
      '<div style="font-size:.85rem;font-weight:700;color:var(--muted);margin-top:12px">Trecho de publicação (fictício, usado só para classificar)</div><div class="pub">'+esc(f.trecho)+'</div>'+
      '<div class="keep"><div class="y"><strong>O que fica guardado</strong><ul><li>Categoria do evento</li><li>Tribunal, data e classe</li><li>Nome e OAB do advogado</li></ul></div><div class="n"><strong>O que não fica</strong><ul><li>Nomes das partes</li><li>Valores</li><li>Texto integral</li></ul></div></div>'+
      msg+
      '<div style="font-size:.85rem;font-weight:700;color:var(--muted)">Rascunho do 1º contato (IA propõe, pessoa revisa)</div><div class="draft">'+esc(draftText(f))+'</div>'+
      '<div class="actions">'+confirmBtn+'<button type="button" class="btn btn-ok" id="b-ok" '+(canApprove?'':'disabled')+'>Aprovar 1º contato</button><button type="button" class="btn btn-bad" id="b-bar" '+(canBar?'':'disabled')+'>Barrar</button></div>';
    var bc=$('b-confirm'); if(bc) bc.onclick=function(){s.confirmada=true;s.status='aguardando';addEntry('Classificação confirmada por pessoa',f.nome,'revisao_humana_confianca_baixa','Confiança '+f.conf+' revisada');renderAll();};
    $('b-ok').onclick=function(){if(!canApprove)return;s.status='aprovado';addEntry('1º contato humano aprovado',f.nome,'origem_recebivel_djen (N0/N1)','Rascunho revisado; sem processo, parte ou valor');renderAll();};
    $('b-bar').onclick=function(){if(!canBar)return;s.status='barrado';addEntry('Abordagem barrada',f.nome,'decisao_humana','Barrado pela pessoa responsável');renderAll();};
  }
  function renderLedger(){
    $('chain').innerHTML=ledger.slice().reverse().map(function(r){return '<li class="'+(r._broken?'broken':'')+'"><div class="top"><span>#'+r.seq+' · '+esc(r.acao)+'</span><span style="font-weight:600;color:var(--muted)">'+esc(r.data)+'</span></div>'+
      '<div>'+esc(r.escritorio)+' · política: <code>'+esc(r.politica)+'</code> · '+esc(r.aprovador)+'</div><div style="color:var(--muted)">'+esc(r.detalhe)+'</div>'+
      '<code class="h">anterior: '+r.prev.slice(0,24)+'…</code><code class="h">lacre: '+esc(r.hash)+'</code></li>';}).join('');
  }
  function renderAll(){renderList();renderDetail();renderKpis();}
  function fillFilters(){
    var t=$('f-trib');Array.from(new Set(FIRMS.map(function(f){return f.trib}))).forEach(function(x){var o=document.createElement('option');o.textContent=x;t.appendChild(o);});
    var s=$('f-status');Object.keys(STATUS).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=STATUS[k];s.appendChild(o);});
    ['f-q','f-trib','f-prio','f-status'].forEach(function(id){$(id).addEventListener('input',renderList);});
  }
  async function start(){
    ledger=[];sel=null;initState();$('verify').className='verify';
    await addEntry('Início do livro (demonstração)','—','gênese','Registro inicial; hash anterior = zeros');
    renderAll();
  }
  document.addEventListener('DOMContentLoaded',function(){
    fillFilters();
    $('list').addEventListener('click',function(e){var b=e.target.closest('.firm');if(!b)return;sel=b.getAttribute('data-id');renderList();renderDetail();if(window.innerWidth<980)$('detail').scrollIntoView({behavior:'smooth',block:'start'});});
    $('b-verify').onclick=verify;$('b-tamper').onclick=tamper;$('b-reset').onclick=start;
    if(!hasCrypto){$('verify').className='verify bad';$('verify').textContent='Este navegador não liberou o Web Crypto (abra a página por https).';}
    start();
  });
})();
