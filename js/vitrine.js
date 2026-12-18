(() => {
  const {cards, estilos} = window.VITRINE;
  const byId = id => document.getElementById('vt-'+id);
  const model = byId('model'), frame = byId('frame'), edit = byId('edit');
  const choices = new Map();
  let ratio = '16x9';
  for (const [id,card] of Object.entries(cards)) {
    model.add(new Option(card.nome+' · '+card.titulo,id));
    choices.set(id,card.estilo);
  }
  function update(){
    const id = model.value, card = cards[id], style = choices.get(id);
    frame.src = 'vitrine/quadros/'+[id,style,ratio].join('_')+'.jpg';
    frame.alt = card.titulo+' em '+estilos[style];
    byId('title').textContent = card.titulo+' · '+estilos[style];
    byId('detail').textContent = card.descricao;
    for(const b of byId('size').children)b.setAttribute('aria-pressed',b.value===ratio);
    for(const b of byId('styles').children)b.setAttribute('aria-pressed',b.value===style);
    edit.textContent = card.editavel ? 'Editar este roteiro' : 'Abrir os três roteiros de exemplo';
    edit.href = 'vitrine/index.html?'+new URLSearchParams({modelo:card.editavel?id:'sinal',estilo:style,formato:ratio});
  }
  function load(){
    byId('styles').replaceChildren();
    for(const [key,name] of Object.entries(estilos).sort(([a],[b])=>Number(b===choices.get(model.value))-Number(a===choices.get(model.value)))){
      const b = document.createElement('button'), img = new Image();
      b.type='button';
      b.value=key;
      img.alt='';
      img.loading='lazy';
      img.src='vitrine/quadros/'+model.value+'_'+key+'_16x9.jpg';
      b.append(img,name);
      b.onclick=()=>{choices.set(model.value,key);update()};
      byId('styles').append(b);
    }
    byId('styles').scrollTop=0;
    byId('styles').scrollLeft=0;
    update();
  }
  model.onchange=load;
  for(const b of byId('size').children)b.onclick=()=>{ratio=b.value;update()};
  load();
})();
