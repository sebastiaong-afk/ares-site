// Menu móvel, animações de entrada e formulário comercial em modo simulado.
(function(){
  document.documentElement.classList.add('js-reveal');
  var btn=document.querySelector('.menu-btn'), nav=document.getElementById('menu');
  if(btn&&nav){
    btn.addEventListener('click',function(){
      var o=nav.classList.toggle('open');
      btn.setAttribute('aria-expanded',o?'true':'false');
      btn.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');
    });
    nav.addEventListener('click',function(e){
      if(e.target.tagName==='A'){
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded','false');
        btn.setAttribute('aria-label','Abrir menu');
      }
    });
  }

  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){
    els.forEach(function(e){e.classList.add('in')});
  }else{
    var io=new IntersectionObserver(function(es){
      es.forEach(function(en){
        if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}
      });
    },{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(e){io.observe(e)});
  }

  var form=document.getElementById('form-contato');
  if(!form) return;

  var statusEl=document.getElementById('form-status');
  var canal=document.getElementById('canal');
  var tel=document.getElementById('telefone');
  var telHint=document.getElementById('telefone-ajuda');

  function digits(v){return String(v||'').replace(/\D/g,'');}
  function phoneOk(d){
    if(d.length===10 || d.length===11) return true;
    if((d.length===12 || d.length===13) && d.indexOf('55')===0) return true;
    return false;
  }
  function showError(id,msg){
    var input=document.getElementById(id);
    var err=document.getElementById(id+'-erro');
    if(input) input.setAttribute('aria-invalid', msg?'true':'false');
    if(err){
      err.textContent=msg||'';
      err.classList.toggle('show', !!msg);
    }
  }
  function phoneRequired(){
    return !(canal && canal.value==='E-mail');
  }
  function refreshPhoneUi(){
    var req=phoneRequired();
    if(tel){
      tel.required=req;
      tel.setAttribute('aria-required', req?'true':'false');
    }
    var star=document.getElementById('telefone-obrigatorio');
    if(star) star.hidden=!req;
    if(telHint){
      telHint.textContent=req
        ? 'Informe DDD e número, com 10 ou 11 dígitos.'
        : 'Opcional quando o canal escolhido for e-mail.';
    }
  }
  if(canal) canal.addEventListener('change', refreshPhoneUi);
  refreshPhoneUi();

  function validate(){
    var first=null;
    function fail(id,msg){
      showError(id,msg);
      if(!first) first=document.getElementById(id);
    }
    var nome=(document.getElementById('nome').value||'').trim();
    var empresa=(document.getElementById('empresa').value||'').trim();
    var email=(document.getElementById('email').value||'').trim();
    var telefone=digits(tel.value);
    var mensagem=(document.getElementById('mensagem').value||'');

    showError('nome',''); showError('empresa',''); showError('email',''); showError('telefone',''); showError('mensagem','');

    if(nome.length<2 || nome.length>100) fail('nome','Informe seu nome.');
    if(empresa.length<2 || empresa.length>120) fail('empresa','Informe o nome da empresa.');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('email','Informe um e-mail válido.');
    if(phoneRequired()){
      if(!phoneOk(telefone)) fail('telefone','Informe um telefone com DDD ou escolha contato por e-mail.');
    }else if(telefone && !phoneOk(telefone)){
      fail('telefone','Informe um telefone com DDD ou escolha contato por e-mail.');
    }
    if(mensagem.length>1000) fail('mensagem','A mensagem pode ter até 1.000 caracteres.');
    return first;
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(statusEl){
      statusEl.className='form-status';
      statusEl.textContent='';
    }
    var honey=form.querySelector('[name="empresa_site"]');
    if(honey && honey.value){
      return;
    }
    var first=validate();
    if(first){
      first.focus();
      if(statusEl){
        statusEl.className='form-status err show';
        statusEl.setAttribute('role','status');
        statusEl.textContent='Revise os campos destacados para continuar.';
      }
      return;
    }
    if(statusEl){
      statusEl.className='form-status ok show';
      statusEl.setAttribute('role','status');
      statusEl.textContent='Pré-visualização: os dados foram conferidos neste navegador e não foram enviados. O envio real permanece desativado até a definição do canal e do fornecedor oficiais.';
    }
  });
})();
