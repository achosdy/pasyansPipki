(() => {
  'use strict';

  const SUITS = ['clubs', 'diamonds', 'hearts', 'spades'];
  const RED = new Set(['diamonds', 'hearts']);
  const SUIT_SYMBOL = { clubs: '♣', diamonds: '♦', hearts: '♥', spades: '♠' };
  const SUIT_NAME = { clubs: 'крести', diamonds: 'бубны', hearts: 'черви', spades: 'пики' };
  const RANK_LABEL = { 1: 'A', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K' };
  const SUIT_INDEX = { clubs: 0, diamonds: 1, hearts: 2, spades: 3 };

  const THEMES = {
    'classic': {
      name: 'Обычная', emoji: '♠', accent: '#1fd58d',
      tagline: 'Классический зелёный стол и чистые карты.',
      particles: ['♠','♥','♣','♦'],
      story: 'Классика: красные масти спорят с чёрными, а король открывает любую пустую колонку.',
      beats: 'На поле красная карта кладётся на чёрную, чёрная — на красную, всегда на ранг меньше. На базы масти идут строго от A до K.'
    },
    'light': {
      name: 'Светлая', emoji: '✦', accent: '#ff79c0',
      tagline: 'Воздушная светлая тема с мягким holo-блеском.',
      particles: ['✦','♡','◇','○'],
      story: 'Светлая тема: блёстки помогают искать открытые цепочки, но правила остаются классическими.',
      beats: 'Светлые красные масти дружат только с чёрными мастями на ранг ниже. A запускает базу, K закрывает масть.'
    },
    'dark': {
      name: 'Тёмная', emoji: '☾', accent: '#7c6dff',
      tagline: 'Неоновый ночной стол для спокойной игры.',
      particles: ['☾','✧','•','♠'],
      story: 'Тёмная тема: двигай карты как неоновые сигналы — аккуратно, по цвету и рангу.',
      beats: 'На поле работает чередование цветов. На базах каждая масть растёт отдельно: A, 2, 3 … K.'
    },
    'minecraft': {
      name: 'Minecraft', emoji: '▣', accent: '#72d55f',
      tagline: 'Пиксельный стол, блоки и плавные карточные движения.',
      particles: ['▣','◆','▦','▧'],
      story: 'Minecraft-правило: блок можно поставить только на блок противоположной команды и на один уровень ниже.',
      beats: 'Алмазы/сердца чередуются с пиками/крестями. Король — как главный блок: только он ставится в пустую шахту-колонку.'
    },
    'halloween': {
      name: 'Halloween', emoji: '🎃', accent: '#ff8b24',
      tagline: 'Тыквы, луна и немного жуткого свечения.',
      particles: ['🎃','☾','🦇','✦'],
      story: 'Halloween-правило: ведьмы и призраки меняются местами только по контрасту — красное на чёрное и обратно.',
      beats: 'Старшая карта «пугает» младшую: на поле кладём карту на ранг меньше и другого цвета. На алтарях-базах масть растёт от туза.'
    },
    'hello-kitty': {
      name: 'Hello Kitty', emoji: '♡', accent: '#ff76b8',
      tagline: 'Милая розовая тема с сердцами и мягкими анимациями.',
      particles: ['♡','🎀','✿','♥'],
      story: 'Hello Kitty-правило: бантики дружат парами — красный бантик ищет чёрный, чёрный ищет красный.',
      beats: 'На столе карты ставятся по убыванию и с чередованием цветов. В домики-базы каждая масть собирается от A до K.'
    },
    'chernobyl': {
      name: 'Чернобыль', emoji: '☢', accent: '#9cff3d',
      tagline: 'Радиоактивное зелёное свечение и scanline-эффект.',
      particles: ['☢','▴','●','✕'],
      story: 'Чернобыль-правило: безопасный ход — только если карта ниже на один ранг и другого цвета.',
      beats: 'Красные зоны кладутся на чёрные, чёрные — на красные. На базы переносим одной мастью: A начинает, K завершает очистку.'
    },
    'spongebob': {
      name: 'SpongeBob', emoji: '○', accent: '#ffd43f',
      tagline: 'Пузыри, морской фон и яркая мультяшная атмосфера.',
      particles: ['○','●','◌','☀'],
      story: 'SpongeBob-правило: пузырь цепляется к пузырю другого цвета, если он ровно на один уровень ниже.',
      beats: 'Красные масти чередуются с чёрными. На базы карты плывут по мастям от туза до короля.'
    }
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    topRow: $('topRow'), tableauRow: $('tableauRow'), board: $('board'), moves: $('movesCount'), best: $('bestCount'),
    status: $('statusText'), themeSelect: $('themeSelect'), toast: $('toast'), fx: $('fxLayer'), themeTagline: $('themeTagline'),
    install: $('installBtn'), ios: $('iosBtn'), newGame: $('newGameBtn'), restart: $('restartBtn'), undo: $('undoBtn'), hint: $('hintBtn'), rules: $('rulesBtn'),
    rulesModal: $('rulesModal'), installModal: $('installModal'), rulesContent: $('rulesContent'),
    endScreen: $('endScreen'), endTitle: $('endTitle'), endText: $('endText'), endKicker: $('endKicker'), endNew: $('endNewBtn'), endClose: $('endCloseBtn')
  };

  let state = null;
  let initialState = null;
  let undoStack = [];
  let selected = null;
  let hintMark = null;
  let toastTimer = null;
  let deferredInstallPrompt = null;
  let suppressClick = false;
  let pointerDrag = null;
  let currentTheme = localStorage.getItem('klondike.theme') || 'classic';
  if (!THEMES[currentTheme]) currentTheme = 'classic';

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const rankName = (rank) => RANK_LABEL[rank];
  const cardTitle = (card) => `${rankName(card.rank)} ${SUIT_SYMBOL[card.suit]} (${SUIT_NAME[card.suit]})`;
  const colorOf = (card) => RED.has(card.suit) ? 'red' : 'black';
  const asset = (theme, file) => `assets/themes/${theme}/${file}`;
  const cardSprite = () => asset(currentTheme, 'cards-sprite.webp');
  const backImage = () => asset(currentTheme, 'back.webp');

  function cardArt(card, label) {
    const art = document.createElement('span');
    art.className = 'card-art';
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', label);
    if (card.faceUp) {
      const x = (card.rank - 1) * (100 / 12);
      const y = SUIT_INDEX[card.suit] * (100 / 3);
      art.style.backgroundImage = `url("${cardSprite()}")`;
      art.style.backgroundPosition = `${x}% ${y}%`;
    } else {
      art.style.backgroundImage = `url("${backImage()}")`;
      art.style.backgroundSize = 'cover';
      art.style.backgroundPosition = 'center';
    }
    return art;
  }

  function random01() {
    if (window.crypto?.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return arr[0] / 4294967296;
    }
    return Math.random();
  }

  function createDeck() {
    const deck = [];
    for (const suit of SUITS) {
      for (let rank = 1; rank <= 13; rank++) {
        deck.push({ id: `${suit}-${rank}`, suit, rank, faceUp: false });
      }
    }
    return deck;
  }

  function shuffle(deck) {
    const arr = deck.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(random01() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function dealNew() {
    const deck = shuffle(createDeck());
    state = {
      stock: [],
      waste: [],
      foundations: { clubs: [], diamonds: [], hearts: [], spades: [] },
      tableau: Array.from({ length: 7 }, () => []),
      moves: 0,
      status: 'playing'
    };

    for (let column = 0; column < 7; column++) {
      for (let n = 0; n <= column; n++) {
        const card = deck.pop();
        card.faceUp = n === column;
        state.tableau[column].push(card);
      }
    }
    state.stock = deck.map((card) => ({ ...card, faceUp: false }));
    initialState = clone(state);
    undoStack = [];
    selected = null;
    hintMark = null;
    closeEndScreen();
    render();
    showToast('Новая партия разложена. Тяни карту из колоды или собирай цепочки на поле.');
  }

  function restartDeal() {
    if (!initialState) return dealNew();
    state = clone(initialState);
    undoStack = [];
    selected = null;
    hintMark = null;
    closeEndScreen();
    render();
    showToast('Партия начата заново с той же раскладкой.');
  }

  function pushUndo() {
    undoStack.push(clone(state));
    if (undoStack.length > 80) undoStack.shift();
  }

  function undo() {
    const previous = undoStack.pop();
    if (!previous) {
      showToast('Пока нечего отменять.');
      return;
    }
    state = previous;
    selected = null;
    hintMark = null;
    closeEndScreen();
    render();
    showToast('Ход отменён.');
  }

  function bestKey() {
    return 'klondike.best.global';
  }

  function getBest() {
    const raw = localStorage.getItem(bestKey());
    const n = raw ? Number(raw) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function updateBestOnWin() {
    const best = getBest();
    if (!best || state.moves < best) {
      localStorage.setItem(bestKey(), String(state.moves));
      return true;
    }
    return false;
  }

  function setTheme(theme) {
    currentTheme = THEMES[theme] ? theme : 'classic';
    localStorage.setItem('klondike.theme', currentTheme);
    const meta = THEMES[currentTheme];
    document.body.dataset.theme = currentTheme;
    document.documentElement.style.setProperty('--theme-bg', `url("${asset(currentTheme, 'background.webp')}")`);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', meta.accent);
    els.themeTagline.textContent = meta.tagline;
    els.themeSelect.value = currentTheme;
    renderParticles();
    preloadTheme(currentTheme);
    render();
  }

  function preloadTheme(theme) {
    const load = () => {
      const list = [asset(theme, 'background.webp'), asset(theme, 'back.webp'), asset(theme, 'cards-sprite.webp')];
      for (const src of list) {
        const img = new Image();
        img.src = src;
      }
    };
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 1800 });
    else setTimeout(load, 350);
  }

  function renderParticles() {
    const meta = THEMES[currentTheme];
    els.fx.innerHTML = '';
    const count = window.matchMedia('(max-width: 760px)').matches ? 18 : 30;
    for (let i = 0; i < count; i++) {
      const span = document.createElement('span');
      span.textContent = meta.particles[i % meta.particles.length];
      span.style.setProperty('--x', `${Math.round(random01() * 100)}%`);
      span.style.setProperty('--dur', `${12 + Math.round(random01() * 15)}s`);
      span.style.setProperty('--delay', `${Math.round(random01() * -24)}s`);
      span.style.setProperty('--drift', `${Math.round((random01() - .5) * 120)}px`);
      els.fx.append(span);
    }
  }

  function render() {
    if (!state) return;
    renderTopRow();
    renderTableau();
    els.moves.textContent = String(state.moves);
    const best = getBest();
    els.best.textContent = best ? String(best) : '—';
    els.status.textContent = state.status === 'won' ? 'You won' : state.status === 'lost' ? 'Game over' : 'Игра';
    els.undo.disabled = undoStack.length === 0;
  }

  function renderTopRow() {
    els.topRow.innerHTML = '';
    els.topRow.append(makeStockPile());
    els.topRow.append(makeWastePile());
    const spacer = document.createElement('div');
    spacer.className = 'foundation-spacer';
    els.topRow.append(spacer);
    for (const suit of SUITS) els.topRow.append(makeFoundationPile(suit));
  }

  function renderTableau() {
    els.tableauRow.innerHTML = '';
    state.tableau.forEach((pile, index) => {
      const pileEl = makePile('tableau', { index, label: '' });
      pileEl.classList.add('tableau');
      pileEl.style.minHeight = `calc(var(--card-h) + ${Math.max(0, pile.length - 1)} * var(--stack-gap) + 16px)`;
      if (hintMark?.dest?.type === 'tableau' && hintMark.dest.index === index) pileEl.classList.add('hint-dest');
      pile.forEach((card, cardIndex) => {
        const el = createCard(card, { type: 'tableau', index, cardIndex });
        el.style.top = `calc(${cardIndex} * ${card.faceUp ? 'var(--stack-gap)' : 'var(--closed-gap)'})`;
        pileEl.append(el);
      });
      els.tableauRow.append(pileEl);
    });
  }

  function makePile(type, data = {}) {
    const el = document.createElement('div');
    el.className = `pile ${type}`;
    el.dataset.pileType = type;
    if (data.index !== undefined) el.dataset.pileIndex = String(data.index);
    if (data.suit) el.dataset.suit = data.suit;
    el.dataset.label = data.label || '';
    return el;
  }

  function makeStockPile() {
    const pile = makePile('stock', { label: state.stock.length ? '' : '↻' });
    pile.title = state.stock.length ? 'Колода: нажми, чтобы открыть карту' : state.waste.length ? 'Перелистать сброс обратно в колоду' : 'Колода пуста';
    if (state.stock.length) {
      const top = { id: 'stock-back', suit: 'spades', rank: 1, faceUp: false };
      const card = createCard(top, { type: 'stock', cardIndex: state.stock.length - 1 });
      pile.append(card);
    }
    return pile;
  }

  function makeWastePile() {
    const pile = makePile('waste', { label: state.waste.length ? '' : 'Сброс' });
    const visible = state.waste.slice(-3);
    visible.forEach((card, i) => {
      const absoluteIndex = state.waste.length - visible.length + i;
      const el = createCard(card, { type: 'waste', cardIndex: absoluteIndex });
      el.style.left = `${i * Math.max(5, Math.round(getCardWidth() * .12))}px`;
      el.style.zIndex = String(i + 1);
      if (i < visible.length - 1) el.classList.add('dimmed');
      pile.append(el);
    });
    return pile;
  }

  function makeFoundationPile(suit) {
    const pile = makePile('foundation', { suit, label: SUIT_SYMBOL[suit] });
    pile.title = `База: ${SUIT_NAME[suit]} от A до K`;
    if (hintMark?.dest?.type === 'foundation' && hintMark.dest.suit === suit) pile.classList.add('hint-dest');
    const cards = state.foundations[suit];
    if (cards.length) pile.append(createCard(cards[cards.length - 1], { type: 'foundation', suit, cardIndex: cards.length - 1 }));
    return pile;
  }

  function createCard(card, source) {
    const div = document.createElement('div');
    div.className = `card ${card.faceUp ? 'face-up' : 'face-down'}`;
    div.dataset.cardId = card.id;
    div.dataset.sourceType = source.type;
    if (source.index !== undefined) div.dataset.pileIndex = String(source.index);
    if (source.suit) div.dataset.suit = source.suit;
    if (source.cardIndex !== undefined) div.dataset.cardIndex = String(source.cardIndex);
    div.title = card.faceUp ? cardTitle(card) : 'Закрытая карта';

    if (isSelectedCard(card, source)) div.classList.add('selected');
    if (isHintFrom(card, source)) div.classList.add('hint-from');

    div.append(cardArt(card, card.faceUp ? cardTitle(card) : 'Рубашка карты'));
    return div;
  }

  function isSelectedCard(card, source) {
    if (!selected) return false;
    const cards = getCardsFromSelection(selected);
    return cards.some((c) => c.id === card.id) && sameSource(selected.source, source);
  }

  function isHintFrom(card, source) {
    if (!hintMark?.selection) return false;
    const cards = getCardsFromSelection(hintMark.selection);
    return cards.some((c) => c.id === card.id) && sameSource(hintMark.selection.source, source);
  }

  function sameSource(a, b) {
    if (!a || !b || a.type !== b.type) return false;
    if (a.type === 'tableau') return Number(a.index) === Number(b.index);
    if (a.type === 'foundation') return a.suit === b.suit;
    return true;
  }

  function getCardWidth() {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--card-w');
    const n = Number.parseFloat(raw);
    return Number.isFinite(n) ? n : 72;
  }

  function selectionFromCardEl(cardEl) {
    const type = cardEl.dataset.sourceType;
    if (type === 'stock') return null;
    if (type === 'waste') {
      const topIndex = state.waste.length - 1;
      const cardIndex = Number(cardEl.dataset.cardIndex);
      if (cardIndex !== topIndex) return null;
      return { source: { type: 'waste' }, startIndex: topIndex };
    }
    if (type === 'tableau') {
      const index = Number(cardEl.dataset.pileIndex);
      const cardIndex = Number(cardEl.dataset.cardIndex);
      const card = state.tableau[index]?.[cardIndex];
      if (!card?.faceUp) return null;
      return { source: { type: 'tableau', index }, startIndex: cardIndex };
    }
    if (type === 'foundation') {
      const suit = cardEl.dataset.suit;
      const pile = state.foundations[suit];
      if (!pile?.length || Number(cardEl.dataset.cardIndex) !== pile.length - 1) return null;
      return { source: { type: 'foundation', suit }, startIndex: pile.length - 1 };
    }
    return null;
  }

  function destFromElement(el) {
    const pile = el?.closest?.('.pile');
    if (!pile) return null;
    const type = pile.dataset.pileType;
    if (type === 'tableau') return { type: 'tableau', index: Number(pile.dataset.pileIndex) };
    if (type === 'foundation') return { type: 'foundation', suit: pile.dataset.suit };
    return null;
  }

  function getCardsFromSelection(sel) {
    if (!sel) return [];
    if (sel.source.type === 'waste') return state.waste.length ? [state.waste[state.waste.length - 1]] : [];
    if (sel.source.type === 'tableau') return state.tableau[sel.source.index].slice(sel.startIndex);
    if (sel.source.type === 'foundation') {
      const pile = state.foundations[sel.source.suit];
      return pile.length ? [pile[pile.length - 1]] : [];
    }
    return [];
  }

  function canMoveToFoundation(card, suit) {
    if (!card || card.suit !== suit) return false;
    const pile = state.foundations[suit];
    return pile.length === 0 ? card.rank === 1 : card.rank === pile[pile.length - 1].rank + 1;
  }

  function canMoveToTableau(card, columnIndex) {
    if (!card) return false;
    const pile = state.tableau[columnIndex];
    if (!pile.length) return card.rank === 13;
    const top = pile[pile.length - 1];
    if (!top.faceUp) return false;
    return colorOf(card) !== colorOf(top) && card.rank === top.rank - 1;
  }

  function isValidSequence(cards) {
    if (!cards.length || cards.some((c) => !c.faceUp)) return false;
    for (let i = 1; i < cards.length; i++) {
      if (colorOf(cards[i]) === colorOf(cards[i - 1]) || cards[i].rank !== cards[i - 1].rank - 1) return false;
    }
    return true;
  }

  function removeSelection(sel) {
    if (sel.source.type === 'waste') return [state.waste.pop()];
    if (sel.source.type === 'tableau') return state.tableau[sel.source.index].splice(sel.startIndex);
    if (sel.source.type === 'foundation') return [state.foundations[sel.source.suit].pop()];
    return [];
  }

  function finishMove(source) {
    if (source.type === 'tableau') {
      const pile = state.tableau[source.index];
      const top = pile[pile.length - 1];
      if (top && !top.faceUp) top.faceUp = true;
    }
    state.moves += 1;
    selected = null;
    hintMark = null;
    checkEndState();
    render();
  }

  function attemptMove(sel, dest, silent = false) {
    if (!sel || !dest || state.status !== 'playing') return false;
    if (sel.source.type === dest.type) {
      if (dest.type === 'tableau' && sel.source.index === dest.index) return false;
      if (dest.type === 'foundation' && sel.source.suit === dest.suit) return false;
    }
    const cards = getCardsFromSelection(sel);
    if (!cards.length) return false;

    if (dest.type === 'foundation') {
      if (cards.length !== 1 || !canMoveToFoundation(cards[0], dest.suit)) {
        if (!silent) showToast('На базу можно класть только следующую карту той же масти.');
        return false;
      }
      pushUndo();
      const moved = removeSelection(sel);
      state.foundations[dest.suit].push(moved[0]);
      finishMove(sel.source);
      return true;
    }

    if (dest.type === 'tableau') {
      if (!isValidSequence(cards) || !canMoveToTableau(cards[0], dest.index)) {
        if (!silent) showToast('На поле нужна карта на ранг меньше и противоположного цвета. Пустую колонку занимает только король.');
        return false;
      }
      pushUndo();
      const moved = removeSelection(sel);
      state.tableau[dest.index].push(...moved);
      finishMove(sel.source);
      return true;
    }
    return false;
  }

  function drawFromStock() {
    if (state.status !== 'playing') return;
    if (state.stock.length) {
      pushUndo();
      const card = state.stock.pop();
      card.faceUp = true;
      state.waste.push(card);
      state.moves += 1;
      selected = null;
      hintMark = null;
      render();
      checkEndState();
      return;
    }
    if (state.waste.length) {
      pushUndo();
      state.stock = state.waste.reverse().map((card) => ({ ...card, faceUp: false }));
      state.waste = [];
      state.moves += 1;
      selected = null;
      hintMark = null;
      render();
      showToast('Сброс перелистан обратно в колоду.');
      return;
    }
    showToast('Колода пуста. Ищи ход на поле или на базах.');
  }

  function autoMoveToFoundation(sel) {
    const card = getCardsFromSelection(sel)[0];
    if (!card || getCardsFromSelection(sel).length !== 1) return false;
    return attemptMove(sel, { type: 'foundation', suit: card.suit }, true);
  }

  function findHints() {
    const hints = [];
    const add = (text, selection, dest) => hints.push({ text, selection, dest });

    const wasteSelection = state.waste.length ? { source: { type: 'waste' }, startIndex: state.waste.length - 1 } : null;
    if (wasteSelection) {
      const card = state.waste[state.waste.length - 1];
      if (canMoveToFoundation(card, card.suit)) add(`Перенеси ${cardTitle(card)} из сброса на базу ${SUIT_SYMBOL[card.suit]}.`, wasteSelection, { type: 'foundation', suit: card.suit });
    }

    for (let i = 0; i < 7; i++) {
      const pile = state.tableau[i];
      const card = pile[pile.length - 1];
      if (card?.faceUp) {
        const sel = { source: { type: 'tableau', index: i }, startIndex: pile.length - 1 };
        if (canMoveToFoundation(card, card.suit)) add(`Подними ${cardTitle(card)} из ${i + 1}-й колонки на базу.`, sel, { type: 'foundation', suit: card.suit });
      }
    }

    if (wasteSelection) {
      const card = state.waste[state.waste.length - 1];
      for (let dest = 0; dest < 7; dest++) {
        if (canMoveToTableau(card, dest)) add(`Положи ${cardTitle(card)} из сброса в ${dest + 1}-ю колонку.`, wasteSelection, { type: 'tableau', index: dest });
      }
    }

    for (let from = 0; from < 7; from++) {
      const pile = state.tableau[from];
      for (let idx = 0; idx < pile.length; idx++) {
        const seq = pile.slice(idx);
        if (!isValidSequence(seq)) continue;
        for (let dest = 0; dest < 7; dest++) {
          if (dest === from) continue;
          if (canMoveToTableau(seq[0], dest)) {
            const first = seq[0];
            add(`Перетащи цепочку с ${cardTitle(first)} из ${from + 1}-й колонки в ${dest + 1}-ю.`, { source: { type: 'tableau', index: from }, startIndex: idx }, { type: 'tableau', index: dest });
          }
        }
      }
    }

    if (!hints.length && state.stock.length) add('Открой следующую карту из колоды.', null, { type: 'stock' });
    if (!hints.length && !state.stock.length && state.waste.length) add('Перелистай сброс обратно в колоду.', null, { type: 'stock' });
    return hints;
  }

  function showHint() {
    if (state.status !== 'playing') return;
    const hints = findHints();
    if (!hints.length) {
      showToast('Ходов не видно. Если колода и сброс пустые — это Game over.');
      checkEndState(true);
      return;
    }
    const hint = hints[0];
    if (hint.dest.type === 'stock') {
      showToast(`${THEMES[currentTheme].emoji} Подсказка: ${hint.text}`);
      return;
    }
    selected = hint.selection ? clone(hint.selection) : null;
    hintMark = hint;
    render();
    showToast(`${THEMES[currentTheme].emoji} Подсказка: ${hint.text}`);
    setTimeout(() => {
      hintMark = null;
      render();
    }, 2600);
  }

  function hasAnyLegalMove() {
    return findHints().some((hint) => hint.dest.type !== 'stock');
  }

  function checkEndState(forceLoseCheck = false) {
    const won = SUITS.every((suit) => state.foundations[suit].length === 13);
    if (won) {
      state.status = 'won';
      const isRecord = updateBestOnWin();
      render();
      showEnd('You won', isRecord ? `Новый рекорд: ${state.moves} ходов!` : `Победа за ${state.moves} ходов. Рекорд сохранён локально.`, 'Партия собрана');
      return;
    }
    if ((forceLoseCheck || (!state.stock.length && !state.waste.length)) && !state.stock.length && !state.waste.length && !hasAnyLegalMove()) {
      state.status = 'lost';
      render();
      showEnd('Game over', 'Доступных ходов больше нет. Начни новую игру или откати ход.', 'Партия заблокирована');
    }
  }

  function showEnd(title, text, kicker) {
    els.endTitle.textContent = title;
    els.endText.textContent = text;
    els.endKicker.textContent = kicker;
    els.endScreen.classList.add('open');
    els.endScreen.setAttribute('aria-hidden', 'false');
  }

  function closeEndScreen() {
    els.endScreen.classList.remove('open');
    els.endScreen.setAttribute('aria-hidden', 'true');
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add('show');
    toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 3600);
  }

  function openModal(id) {
    const modal = $(id);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(id) {
    const modal = $(id);
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function renderRules() {
    const t = THEMES[currentTheme];
    els.rulesContent.innerHTML = `
      <p><strong>${t.name}</strong> — ${t.story}</p>
      <p>${t.beats}</p>
      <ul class="rules-list">
        <li><strong>Цель:</strong> собрать 4 базы по мастям от A до K.</li>
        <li><strong>Поле:</strong> открытые цепочки строятся по убыванию и с чередованием цветов: красная на чёрную, чёрная на красную.</li>
        <li><strong>Пустая колонка:</strong> туда можно положить только короля или цепочку, начинающуюся с короля.</li>
        <li><strong>Колода:</strong> нажми на рубашку сверху, чтобы открыть карту. Когда колода закончится, нажми ещё раз, чтобы перелистать сброс.</li>
        <li><strong>Управление:</strong> на ПК можно перетаскивать карты мышью; на телефоне удобно тапнуть карту, затем место назначения.</li>
      </ul>`;
  }

  function initThemeSelect() {
    els.themeSelect.innerHTML = '';
    for (const [key, theme] of Object.entries(THEMES)) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = `${theme.emoji} ${theme.name}`;
      els.themeSelect.append(option);
    }
    els.themeSelect.addEventListener('change', () => {
      setTheme(els.themeSelect.value);
      showToast(`Тема переключена: ${THEMES[currentTheme].name}.`);
    });
  }

  function setupInstall() {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredInstallPrompt = event;
    });

    els.install.addEventListener('click', async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice.catch(() => null);
        deferredInstallPrompt = null;
      } else {
        openModal('installModal');
      }
    });
    els.ios.addEventListener('click', () => openModal('installModal'));
  }

  function setupPointerControls() {
    els.board.addEventListener('click', (event) => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      const pile = event.target.closest('.pile');
      if (pile?.dataset.pileType === 'stock') {
        drawFromStock();
        return;
      }
      const cardEl = event.target.closest('.card');
      if (cardEl) {
        const sourceType = cardEl.dataset.sourceType;
        if (sourceType === 'stock') return drawFromStock();
        const clickedSelection = selectionFromCardEl(cardEl);
        if (!clickedSelection) return;
        if (selected) {
          const dest = destFromElement(cardEl);
          if (attemptMove(selected, dest)) return;
          if (sameSelection(selected, clickedSelection)) {
            selected = null;
          } else {
            selected = clickedSelection;
          }
        } else {
          selected = clickedSelection;
        }
        hintMark = null;
        render();
        return;
      }
      const dest = destFromElement(event.target);
      if (selected && dest) {
        attemptMove(selected, dest);
      }
    });

    els.board.addEventListener('dblclick', (event) => {
      const cardEl = event.target.closest('.card.face-up');
      if (!cardEl) return;
      const sel = selectionFromCardEl(cardEl);
      if (sel && autoMoveToFoundation(sel)) showToast('Карта отправлена на базу.');
    });

    els.board.addEventListener('pointerdown', (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      const cardEl = event.target.closest('.card.face-up');
      if (!cardEl || cardEl.dataset.sourceType === 'stock') return;
      const sel = selectionFromCardEl(cardEl);
      if (!sel) return;
      pointerDrag = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        selection: sel,
        ghost: null,
        active: false
      };
      cardEl.setPointerCapture?.(event.pointerId);
    });

    els.board.addEventListener('pointermove', (event) => {
      if (!pointerDrag || pointerDrag.id !== event.pointerId) return;
      pointerDrag.x = event.clientX;
      pointerDrag.y = event.clientY;
      const dx = event.clientX - pointerDrag.startX;
      const dy = event.clientY - pointerDrag.startY;
      if (!pointerDrag.active && Math.hypot(dx, dy) > 9) {
        pointerDrag.active = true;
        suppressClick = true;
        pointerDrag.ghost = makeDragGhost(pointerDrag.selection);
        document.body.append(pointerDrag.ghost);
      }
      if (pointerDrag.active && pointerDrag.ghost) {
        pointerDrag.ghost.style.left = `${event.clientX}px`;
        pointerDrag.ghost.style.top = `${event.clientY}px`;
      }
    });

    const endPointer = (event) => {
      if (!pointerDrag || pointerDrag.id !== event.pointerId) return;
      const drag = pointerDrag;
      pointerDrag = null;
      if (!drag.active) return;
      drag.ghost?.remove();
      const target = document.elementFromPoint(event.clientX, event.clientY);
      const dest = destFromElement(target);
      selected = drag.selection;
      if (!attemptMove(drag.selection, dest, false)) {
        hintMark = null;
        render();
      }
    };
    els.board.addEventListener('pointerup', endPointer);
    els.board.addEventListener('pointercancel', (event) => {
      if (pointerDrag?.id === event.pointerId) {
        pointerDrag.ghost?.remove();
        pointerDrag = null;
      }
    });
  }

  function makeDragGhost(sel) {
    const cards = getCardsFromSelection(sel);
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    const w = getCardWidth();
    ghost.style.width = `${w}px`;
    ghost.style.height = `${w * 1.333 + Math.max(0, cards.length - 1) * Math.min(34, w * .34)}px`;
    cards.forEach((card, i) => {
      const div = document.createElement('div');
      div.className = 'card face-up';
      div.style.width = `${w}px`;
      div.style.height = `${w * 1.333}px`;
      div.style.top = `${i * Math.min(34, Math.max(18, w * .34))}px`;
      div.append(cardArt(card, cardTitle(card)));
      ghost.append(div);
    });
    return ghost;
  }

  function sameSelection(a, b) {
    return sameSource(a.source, b.source) && a.startIndex === b.startIndex;
  }

  function initEvents() {
    els.newGame.addEventListener('click', dealNew);
    els.restart.addEventListener('click', restartDeal);
    els.undo.addEventListener('click', undo);
    els.hint.addEventListener('click', showHint);
    els.rules.addEventListener('click', () => { renderRules(); openModal('rulesModal'); });
    els.endNew.addEventListener('click', dealNew);
    els.endClose.addEventListener('click', closeEndScreen);
    document.querySelectorAll('[data-close]').forEach((button) => {
      button.addEventListener('click', () => closeModal(button.dataset.close));
    });
    document.querySelectorAll('.modal').forEach((modal) => {
      modal.addEventListener('click', (event) => {
        if (event.target === modal) closeModal(modal.id);
      });
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        selected = null;
        hintMark = null;
        closeEndScreen();
        document.querySelectorAll('.modal.open').forEach((m) => closeModal(m.id));
        render();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') undo();
      if (event.key.toLowerCase() === 'h') showHint();
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('service-worker.js').catch(() => null);
      });
    }
  }

  function boot() {
    initThemeSelect();
    initEvents();
    setupPointerControls();
    setupInstall();
    setTheme(currentTheme);
    dealNew();
    registerServiceWorker();
  }

  boot();
})();
