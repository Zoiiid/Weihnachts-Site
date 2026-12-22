const container = document.querySelector('.gifts');
const viewer = document.querySelector('#viewer');
const recipients = document.querySelector('.recipients');
const compact = matchMedia('(max-width: 900px)');
let opened = 0;
let generation = 0;
const opening = document.querySelector('#opening');
const presents = document.querySelector('#presents');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let introTimer;
let transitionTimer;
let endingTimer;
let introFinished = false;
function showPresents() {
  if (introFinished) return;
  introFinished = true;
  clearTimeout(introTimer);
  opening.classList.add('leaving');
  transitionTimer = setTimeout(() => {
    opening.hidden = true;
    presents.hidden = false;
    document.querySelector('.presents-title').focus({preventScroll: true});
  }, reducedMotion.matches ? 0 : 650);
}
function startIntro() {
  clearTimeout(introTimer);
  clearTimeout(transitionTimer);
  opening.hidden = false;
  opening.classList.remove('leaving');
  presents.hidden = true;
  introFinished = false;
  // Bei reduzierter Bewegung geht es per Knopfdruck weiter.
  if (!reducedMotion.matches && !compact.matches) introTimer = setTimeout(showPresents, 10500);
}
function showEnding(expectedGeneration) {
  if (expectedGeneration !== generation || opened !== 3) return;
  // Mit dem Abschluss warten, bis das Bild geschlossen ist.
  if (viewer.open) {
    viewer.addEventListener('close', () => showEnding(expectedGeneration), {once: true});
    return;
  }
  const note = document.querySelector('#love-note');
  note.hidden = false;
  if (compact.matches) {
    const link = document.createElement('button');
    link.className = 'quiet';
    link.textContent = 'Zum Weihnachtsgruss';
    link.onclick = () => document.querySelector('#note-title').focus();
    container.querySelector('.last-opened').append(link);
    return;
  }
  document.querySelector('#note-title').focus({preventScroll: true});
  note.scrollIntoView({behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center'});
}
const colors = ['#9c394e', '#c78a95', '#376455'];
function celebrate(element) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = element.getBoundingClientRect();
  for (let i = 0; i < 28; i++) {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    bit.textContent = i % 3 === 0 ? '✦' : '❄';
    bit.setAttribute('aria-hidden', 'true');
    bit.style.cssText = `left:${box.left + box.width / 2}px;top:${box.top + 60}px;color:${['#eac88d','#f1a4b6','#f5edce','#8fb5a1'][i % 4]};--dx:${(Math.random()-.5)*500}px;animation-delay:${Math.random()*.15}s`;
    document.body.append(bit);
    setTimeout(() => bit.remove(), 2000);
  }
}
function build() {
  generation++;
  clearTimeout(endingTimer);
  container.replaceChildren();
  recipients.replaceChildren();
  document.querySelectorAll('.confetti').forEach(el => el.remove());
  opened = 0;
  document.querySelector('#love-note').hidden = true;
  document.querySelector('#count').textContent = '0 von 3 Päckchen ausgepackt';
  document.querySelector('#status').textContent = 'Wer fängt an?';
  window.GIFTS.forEach((gift, index) => {
    const currentGeneration = generation;
    const card = document.createElement('article');
    card.className = 'gift';
    card.innerHTML = `<div class="stage"><button class="reveal" disabled><img></button><canvas class="paper" width="600" height="530" aria-hidden="true"></canvas><button class="ribbon"><span class="bow"></span><span class="tag"></span></button></div><h2></h2><p class="hint">Zum Öffnen auf die Schleife tippen.</p><button class="action">Schleife lösen</button>`;
    container.append(card);
    card.tabIndex = -1;
    card.setAttribute('aria-label', gift.recipient);
    const jump = document.createElement('button');
    jump.className = 'quiet';
    jump.textContent = gift.recipient;
    jump.onclick = () => {
      card.focus({preventScroll: true});
      card.scrollIntoView({block: 'start'});
    };
    recipients.append(jump);
    card.querySelector('h2').textContent = `Für ${gift.forWhom || gift.recipient}`;
    card.querySelector(".tag").textContent = gift.recipient;
    const reveal = card.querySelector('.reveal');
    const img = card.querySelector('img');
    img.alt = "";
    img.src = gift.image;
    img.onerror = () => {
      const fallback = document.createElement('div');
      fallback.className = 'fallback';
      fallback.textContent = `Das Bild konnte nicht geladen werden.`;
      reveal.replaceChildren(fallback);
    };
    const ribbon = card.querySelector('.ribbon');
    ribbon.setAttribute('aria-label', `Schleife lösen – ${gift.recipient}`);
    const action = card.querySelector('.action');
    const hint = card.querySelector('.hint');
    hint.setAttribute('aria-live', 'polite');
    action.setAttribute('aria-label', `Schleife lösen – ${gift.recipient}`);
    const canvas = card.querySelector('canvas');
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    ctx.fillStyle = colors[index]; ctx.fillRect(0,0,600,530);
    ctx.strokeStyle = '#fff5dc70';
    ctx.fillStyle = '#fff5dc80';
    ctx.font = '20px Georgia';
    ctx.lineWidth = 2;
    for (let y=20;y<550;y+=55) for(let x=20;x<620;x+=55) {
      const ox = x + (Math.floor(y/55)%2)*25;
      ctx.beginPath();ctx.moveTo(ox-8,y);ctx.lineTo(ox+8,y);ctx.moveTo(ox,y-8);ctx.lineTo(ox,y+8);ctx.stroke();
      ctx.fillText('✧',ox+14,y+30);
    }
    let state = 'wrapped'; let drawing = false; let last = null; let moves = 0;
    function open() {
      if(state !== 'untying') return;
      state = 'opened'; drawing = false; card.classList.add('opened');
      img.alt = gift.title;
      reveal.disabled = false;
      reveal.setAttribute('aria-label', `Bild vergrössern – ${gift.title}`);
      card.querySelector('h2').textContent = gift.title;
      hint.textContent = gift.message;
      action.textContent = 'Bild vergrössern';
      action.setAttribute('aria-label', 'Bild vergr?ssern ? ' + gift.title);
      jump.textContent = '? ' + gift.recipient;
      jump.setAttribute('aria-label', gift.recipient + ', ausgepackt');
      opened++;
      if (opened === 3) card.classList.add('last-opened');
      document.querySelector('#count').textContent = `${opened} von 3 Päckchen ausgepackt`;
      document.querySelector('#status').textContent = opened === 3 ? 'Frohe Weihnachten euch allen!' : 'Wer ist als Nächstes dran?';
      if (opened === 3) endingTimer = setTimeout(() => showEnding(currentGeneration), 2500);
      celebrate(card);
    }
    function untie() {
      if(state !== 'wrapped') return;
      state = 'untying';card.classList.add('untying');ribbon.disabled = true;
      hint.textContent = 'Wisch seitlich über das Papier oder tippe auf "Automatisch auspacken".';
      action.setAttribute('aria-label', 'Automatisch auspacken ? ' + gift.recipient);
      action.textContent = 'Automatisch auspacken';
      action.focus({preventScroll: true});
      setTimeout(() => {if(generation === currentGeneration) ribbon.hidden = true;},700);
    }
    function view() {
      if (!reveal.querySelector('img')) return;
      viewer.querySelector('img').src = gift.image;
      viewer.querySelector('img').alt = gift.title;
      viewer.querySelector('p').textContent = gift.title;
      viewer.showModal();
    }
    ribbon.onclick = untie;
    action.onclick = () => state === 'wrapped' ? untie() : state === 'untying' ? open() : view();
    reveal.onclick = view;
    function scratch(event) {
      const rect = canvas.getBoundingClientRect();
      const point = {x:(event.clientX-rect.left)*600/rect.width,y:(event.clientY-rect.top)*530/rect.height};
      ctx.globalCompositeOperation = 'destination-out';ctx.lineWidth = 70;ctx.lineCap = 'round';
      ctx.beginPath();ctx.moveTo(last?.x ?? point.x,last?.y ?? point.y);ctx.lineTo(point.x,point.y);ctx.stroke();
      ctx.beginPath();ctx.arc(point.x,point.y,35,0,Math.PI*2);ctx.fill();last = point;
      if(++moves % 5 === 0) {
        const data = ctx.getImageData(0,0,600,530).data;
        let clear = 0, total = 0;
        for(let i=3;i<data.length;i+=64){total++;if(data[i]<128)clear++;}
        if(clear / total > .43) open();
      }
    }
    canvas.onpointerdown = event => {if(state !== 'untying' || !event.isPrimary)return;drawing=true;last=null;canvas.setPointerCapture(event.pointerId);scratch(event);};
    canvas.onpointermove = event => {if(event.isPrimary && drawing && state === 'untying')scratch(event);};
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => {drawing=false;last=null;};
  });
}
document.querySelector('#reset').onclick = () => {
  build();
  startIntro();
  document.querySelector('#skip-intro').focus({preventScroll: true});
  window.scrollTo({top: 0, behavior: 'instant'});
};
document.querySelector('#skip-intro').onclick = showPresents;
document.querySelector('#close').onclick = () => viewer.close();
viewer.onclick = event => {if(event.target === viewer) {const r=viewer.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)viewer.close();}};
build();
startIntro();

