(() => {
  const {cards, estilos} = window.VITRINE;
  const byId = id => document.getElementById('vt-'+id);
  const model = byId('model'), frame = byId('frame'), edit = byId('edit');
  const choices = new Map(), rigs = new Map();
  let ratio = '16x9';
  for (const [id,card] of Object.entries(cards)) {
    model.add(new Option(card.nome+' · '+card.titulo,id));
    choices.set(id,card.estilo);
    rigs.set(id,card.original);
  }
  function path(style,format){
    const id=model.value, rig=rigs.get(id);
    return 'vitrine/quadros/'+[id,rig===cards[id].original?'':rig,style,format].filter(Boolean).join('_')+'.jpg';
  }
  function update(){
    const id = model.value, card = cards[id], style = choices.get(id);
    frame.src = path(style,ratio);
    const rig=rigs.get(id);
    frame.alt = card.titulo+' em '+estilos[style]+(rig?' com '+card.bonecos[rig]:'');
    for(const b of byId('rigs').children)b.setAttribute('aria-pressed',b.value===rig);
    byId('title').textContent = card.titulo+' · '+estilos[style];
    byId('detail').textContent = card.descricao;
    for(const b of byId('size').children)b.setAttribute('aria-pressed',b.value===ratio);
    for(const b of byId('styles').children)b.setAttribute('aria-pressed',b.value===style);
    edit.textContent = card.editavel ? 'Editar este roteiro' : 'Abrir os nove roteiros de exemplo';
    edit.href = 'vitrine/index.html?'+new URLSearchParams({modelo:card.editavel?id:'sinal',estilo:style,formato:ratio,boneco:rig||""});
  }
  function load(){
    byId('rigs').replaceChildren();
    for(const [key,name] of Object.entries(cards[model.value].bonecos||{})){
      const b=document.createElement('button');
      b.type='button'; b.value=key; b.textContent=name;
      b.onclick=()=>{
        rigs.set(model.value,key);
        for(const style of byId('styles').children)style.firstChild.src=path(style.value,'16x9');
        update();
      };
      byId('rigs').append(b);
    }
    byId('styles').replaceChildren();
    for(const [key,name] of Object.entries(estilos).sort(([a],[b])=>Number(b===choices.get(model.value))-Number(a===choices.get(model.value)))){
      const b = document.createElement('button'), img = new Image();
      b.type='button';
      b.value=key;
      img.alt='';
      img.loading='lazy';
      img.src=path(key,'16x9');
      b.append(img,name);
      b.onclick=()=>{choices.set(model.value,key);update()};
      byId('styles').append(b);
    }
    byId('styles').scrollTop=0;
    byId('styles').scrollLeft=0;
    update();
  }
  byId('motion').ontoggle=()=>{
    if(!byId('motion').open)byId('motion').querySelector('video').pause();
  };
  model.onchange=load;
  for(const b of byId('size').children)b.onclick=()=>{ratio=b.value;update()};
  load();
})();
