(() => {
  'use strict';
  const data = JSON.parse(document.getElementById('training-data').textContent);
  const byId = id => document.getElementById(id);
  const form = byId('training-form');
  const venueSelect = byId('venue-select');
  const modalitySelect = byId('modality-select');
  const result = byId('training-result');
  const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  let venue = null;
  let modality = null;
  let preferredModality = null;

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function whatsapp(message) {
    return `https://wa.me/${data.whatsapp}?text=${encodeURIComponent(message)}`;
  }
  function link(text, href, className) {
    const el = node('a', text, className);
    el.href = href;
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
    return el;
  }
  function classesFor(id) {
    return [...(data.academyVenueIds.includes(id) ? data.academyClasses : []),
      ...data.poloClasses.filter(item => item.venueId === id)];
  }
  function dayNames(items) {
    if (items.length === 1) return days[items[0]] + (items[0] === 0 || items[0] === 6 ? '' : '-feira');
    return items.map(i => days[i]).join(', ').replace(/, ([^,]*)$/, ' e $1');
  }
  function setStep(step, focus = false) {
    byId('venue-step').hidden = step !== 1;
    byId('modality-step').hidden = step !== 2;
    byId('review-step').hidden = step !== 3;
    venueSelect.required = step === 1;
    venueSelect.disabled = step !== 1;
    modalitySelect.required = step === 2;
    modalitySelect.disabled = step !== 2;
    document.querySelector('.finder-layout').classList.toggle('is-review', step === 3);
    document.querySelectorAll('[data-step]').forEach(el => {
      if (Number(el.dataset.step) === step) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
    });
    if (focus && step === 3 && matchMedia('(max-width:850px)').matches) {
      result.tabIndex = -1;
      result.focus({preventScroll: true});
      result.scrollIntoView({block: 'start', behavior: 'instant'});
    } else if (focus) byId(step === 1 ? 'venue-heading' : step === 2 ? 'modality-heading' : 'review-heading').focus({preventScroll: true});
  }
  function updateUrl() {
    const url = new URL(location.href);
    if (venue) url.searchParams.set('polo', venue.id); else url.searchParams.delete('polo');
    if (modality) url.searchParams.set('modalidade', modality.id); else url.searchParams.delete('modalidade');
    history.replaceState(null, '', url);
  }
  function selectVenue(id, focus = true) {
    venue = data.venues.find(item => item.id === id);
    if (!venue) return;
    venueSelect.value = id;
    modality = null;
    byId('selected-venue-name').textContent = venue.name;
    byId('selected-venue-address').textContent = `${venue.address} · ${venue.city}`;
    const confirmed = new Set(classesFor(id).map(item => item.modality));
    modalitySelect.replaceChildren(new Option('Escolha a modalidade', ''));
    data.modalities.forEach(item => {
      const label = item.name + (item.id === 'todas' || confirmed.has(item.id) ? '' : ' · consultar turma');
      modalitySelect.add(new Option(label, item.id));
    });
    if (preferredModality) modalitySelect.value = preferredModality;
    byId('modality-hint').textContent = confirmed.size
      ? 'As opções com “consultar turma” ainda precisam de confirmação neste polo.'
      : 'Consulte a equipe para confirmar as modalidades e os horários deste polo.';
    result.replaceChildren(node('div', 'Seu polo', 'eyebrow'), node('h3', venue.name),
      node('p', `${venue.address}. ${venue.reference}`),
      node('div', venue.free ? 'Aulas gratuitas neste polo' : 'Unidade do Dojo Hamdar', 'status-note'),
      node('p', 'Agora escolha a modalidade para ver as turmas ou consultar a equipe.'));
    setStep(2, focus);
    updateUrl();
  }
  function renderResult() {
    const sessions = classesFor(venue.id).filter(item => modality.id === 'todas' || item.modality === modality.id);
    const pending = modality.id === 'todas' ? [] : classesFor(venue.id).filter(item => item.modality == null);
    const intro = node('div', 'Seu treino', 'eyebrow');
    const title = node('h3', `${modality.id === 'todas' ? 'Turmas' : modality.name} · ${venue.name}`);
    const address = node('p', `${venue.address}. ${venue.reference}`);
    result.replaceChildren(intro, title, address);
    if (venue.free) result.append(node('span', 'Polo com aulas gratuitas', 'tag'));
    if (sessions.length) {
      const list = node('ul', '', 'result-list');
      for (const session of sessions) {
        const card = node('li', '', 'session');
        card.append(node('h4', session.audience), node('strong', `${session.start} – ${session.end}`),
          node('span', dayNames(session.days)));
        if (session.modality == null) card.append(node('span', 'Modalidade a confirmar'));
        list.append(card);
      }
      result.append(list, node('p', 'Fale com a equipe para confirmar vagas e a turma adequada para você.', 'finder-hint'));
      byId('training-status').textContent = `${sessions.length} ${sessions.length === 1 ? 'turma encontrada' : 'turmas encontradas'} para ${modality.name} em ${venue.name}.`;
    } else {
      const note = node('div', '', 'status-note');
      note.append(node('strong', pending.length ? 'Modalidade a confirmar neste polo' : 'Dias e horários a confirmar'),
        node('div', modality.id === 'todas' ? 'Consulte a equipe sobre as modalidades e turmas deste polo.' : 'Consulte a equipe sobre a oferta desta modalidade neste polo.'));
      result.append(note);
      byId('training-status').textContent = `Horários de ${modality.name} em ${venue.name}: consulte a equipe.`;
    }
    if (pending.length) {
      result.append(node('h4', 'Outras atividades informadas para este polo'),
        node('p', 'Confirme com a equipe a modalidade destes treinos.', 'finder-hint'));
      const list = node('ul', '', 'result-list');
      pending.forEach(session => {
        const card = node('li', '', 'session pending-session');
        card.append(node('h4', session.audience), node('strong', `${session.start} – ${session.end}`),
          node('span', dayNames(session.days)), node('span', 'Modalidade a confirmar'));
        list.append(card);
      });
      result.append(list);
    }
    const actions = node('div', '', 'result-actions');
    const message = `Olá, Prof. Johny! Gostaria de saber sobre ${modality.name} no polo ${venue.name}, em ${venue.city}. Pode confirmar os horários, as vagas e como participar?`;
    actions.append(link('Consultar turma no WhatsApp ↗', whatsapp(message), 'button'));
    if (venue.mapQuery) actions.append(link('Buscar local no mapa ↗', `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.mapQuery)}`, 'button secondary'));
    result.append(actions);
    byId('review-venue').textContent = `${venue.name} · ${venue.city}`;
    byId('review-modality').textContent = modality.name;
    setStep(3, true);
    updateUrl();
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!byId('venue-step').hidden) {
      if (!venueSelect.value) { venueSelect.reportValidity(); return; }
      selectVenue(venueSelect.value);
    } else if (!byId('modality-step').hidden) {
      if (!modalitySelect.value) { modalitySelect.reportValidity(); return; }
      modality = data.modalities.find(item => item.id === modalitySelect.value);
      preferredModality = modality.id;
      renderResult();
    }
  });
  document.querySelectorAll('[data-back-polo]').forEach(button => button.addEventListener('click', () => setStep(1, true)));
  byId('change-modality').addEventListener('click', () => setStep(2, true));
  byId('reset-training').addEventListener('click', () => {
    venue = null; modality = null; preferredModality = null;
    venueSelect.value = ''; modalitySelect.value = '';
    byId('venue-intro').textContent = 'Comece pelo local onde você quer treinar.';
    byId('training-status').textContent = 'Escolha um polo para começar.';
    result.replaceChildren(node('div', 'Do tatame para a sua rotina', 'eyebrow'), node('h3', 'Seu próximo treino começa aqui.'),
      node('p', 'Escolha um polo e uma modalidade. Você verá os horários informados, o local e um contato direto com a equipe.'));
    setStep(1, true); updateUrl();
  });
  document.querySelectorAll('[data-pick-venue]').forEach(el => el.addEventListener('click', () => selectVenue(el.dataset.pickVenue, false)));
  document.querySelectorAll('[data-pick-modality]').forEach(el => el.addEventListener('click', () => {
    preferredModality = el.dataset.pickModality;
    if (venue) { selectVenue(venue.id, false); }
    else {
      const name = data.modalities.find(item => item.id === preferredModality)?.name;
      byId('venue-intro').textContent = `Escolha um polo para consultar ${name}.`;
      setStep(1);
    }
  }));
  document.querySelectorAll('[data-city]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-city]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    let count = 0;
    document.querySelectorAll('[data-venue-city]').forEach(card => {
      card.hidden = button.dataset.city !== 'all' && card.dataset.venueCity !== button.dataset.city;
      if (!card.hidden) count++;
    });
    byId('places-count').textContent = `${count} ${count === 1 ? 'local encontrado' : 'locais encontrados'}.`;
  }));
  const btn = document.querySelector('.menu-btn');
  const menu = byId('menu');
  function closeMenu() {
    menu.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Abrir menu');
  }
  btn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  menu.querySelectorAll('a').forEach(el => el.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => { if (!event.target.closest('header')) closeMenu(); });
  const viewer = document.querySelector('.gallery-viewer');
  const viewerImage = viewer.querySelector('img');
  let lastPhoto;
  function openPhoto(src, alt, trigger) {
    lastPhoto = trigger;
    viewerImage.src = src;
    viewerImage.alt = alt;
    viewer.showModal();
    document.body.style.overflow = 'hidden';
  }
  document.querySelectorAll('.gallery-thumb').forEach(photo => photo.addEventListener('click', () => openPhoto(photo.dataset.full, photo.dataset.alt, photo)));
  document.querySelectorAll('.athlete-card a').forEach(photo => photo.addEventListener('click', event => {
    event.preventDefault();
    openPhoto(photo.getAttribute('href'), photo.querySelector('img').alt, photo);
  }));
  function restorePhoto() {
    if (viewer.open) return;
    viewerImage.removeAttribute('src');
    viewerImage.alt = '';
    document.body.style.overflow = '';
    lastPhoto?.focus({preventScroll: true});
    lastPhoto = null;
  }
  function closePhoto() { viewer.close(); restorePhoto(); }
  viewer.querySelector('.gallery-close').addEventListener('click', closePhoto);
  viewer.addEventListener('click', event => { if (event.target === viewer) closePhoto(); });
  viewer.addEventListener('cancel', event => { event.preventDefault(); closePhoto(); });
  viewer.addEventListener('close', restorePhoto);
  const params = new URL(location.href).searchParams;
  const initialVenue = data.venues.find(item => item.id === params.get('polo'));
  const initialModality = data.modalities.find(item => item.id === params.get('modalidade'));
  if (initialModality) preferredModality = initialModality.id;
  if (initialVenue) {
    selectVenue(initialVenue.id, false);
    if (initialModality) { modality = initialModality; renderResult(); }
  }
})();
