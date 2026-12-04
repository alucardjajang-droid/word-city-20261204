(function () {
  'use strict';

  const Engine = window.WordCityEngine;
  const Art = window.WordCityArt;

  const BUILDING_LABELS = {
    market_stall: 'Market Stall',
    house: 'Townhouse',
    shop: 'Merchant Shop',
    temple: 'Sun Temple',
    park: 'Garden Park'
  };

  const state = {
    screen: 'map', // 'map' | 'play' | 'city-complete' | 'final'
    currentCityIndex: 0,
    currentDistrictIndex: 0,
    totalCoins: 0,
    dayCoins: 0,
    cleverCount: 0,
    playthroughCount: 0,
    completedCities: [], // [{ cityId, cityName, wonder, dayCoins, words: [{ word, coins, clever, districtName, buildingType }] }]
    currentCityWords: [],
    rack: [], // [{ id, letter, used }]
    spelledTileIds: [],
    isAdvancing: false,
    feedback: { type: '', text: '' }
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function initIcons() {
    $('map-compass-icon').innerHTML = Art.getIcon('compass');
    $('map-coin-icon').innerHTML = Art.getIcon('coin');
    $('map-star-icon').innerHTML = Art.getIcon('star');
    $('hud-map-icon').innerHTML = Art.getIcon('map');
    $('hud-coin-icon').innerHTML = Art.getIcon('coin');
    $('district-building-icon').innerHTML = Art.getIcon('building');
    $('submit-check-icon').innerHTML = Art.getIcon('check');
    $('clear-icon').innerHTML = Art.getIcon('clear');
    $('shuffle-icon').innerHTML = Art.getIcon('shuffle');
    $('refresh-icon').innerHTML = Art.getIcon('refresh');
    $('complete-spark-icon').innerHTML = Art.getIcon('spark');
    $('final-trophy-icon').innerHTML = Art.getIcon('trophy');
  }

  function showScreen(screenName) {
    state.screen = screenName;
    const map = {
      map: 'screen-map',
      play: 'screen-play',
      'city-complete': 'screen-city-complete',
      final: 'screen-final'
    };
    for (const key of Object.keys(map)) {
      const el = $(map[key]);
      if (el) el.classList.toggle('is-active', key === screenName);
    }
  }

  function getActiveCity() {
    return Engine.CITIES[state.currentCityIndex];
  }

  function getActiveDistrict() {
    const city = getActiveCity();
    return city.districts[state.currentDistrictIndex];
  }

  function getActiveConstraint() {
    const cid = Engine.getDistrictConstraintId(
      state.currentCityIndex,
      state.currentDistrictIndex,
      state.playthroughCount
    );
    return Engine.CONSTRAINTS[cid];
  }

  function dealDistrictRack() {
    const constraint = getActiveConstraint();
    const letters = Engine.dealRack(constraint.id);
    state.rack = letters.map((letter, idx) => ({
      id: idx,
      letter,
      used: false
    }));
    state.spelledTileIds = [];
  }

  function startCity(cityIndex) {
    state.currentCityIndex = cityIndex;
    state.currentDistrictIndex = 0;
    state.dayCoins = 0;
    state.currentCityWords = [];
    state.isAdvancing = false;
    state.feedback = { type: '', text: '' };
    dealDistrictRack();
    showScreen('play');
    renderPlayScreen();
  }

  function renderMapScreen() {
    $('map-total-coins').textContent = String(state.totalCoins);
    $('map-wonders-count').textContent = state.completedCities.length + ' / 3';

    const completedIds = state.completedCities.map((c) => c.cityId);
    $('world-map-stage').innerHTML = Art.renderWorldMapSvg({
      cities: Engine.CITIES,
      currentCityIndex: state.currentCityIndex,
      completedCityIds: completedIds
    });

    // Attach click handlers to SVG pins
    const pins = $('world-map-stage').querySelectorAll('.map-pin');
    pins.forEach((pin) => {
      pin.addEventListener('click', () => {
        const idx = Number(pin.getAttribute('data-city-index'));
        selectOrEnterCity(idx);
      });
      pin.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          const idx = Number(pin.getAttribute('data-city-index'));
          selectOrEnterCity(idx);
        }
      });
    });

    // Render 3 summary cards
    const cardsHtml = Engine.CITIES.map((city, idx) => {
      const done = completedIds.includes(city.id);
      const active = idx === state.currentCityIndex;
      const statusLabel = done ? 'Completed' : active ? 'Current' : 'Day ' + city.day;
      return `
        <button type="button" class="city-summary-card ${active ? 'is-active' : ''}" data-city-idx="${idx}" style="border-color: ${active ? city.accent : ''}">
          <div class="city-card-head">
            <span class="city-card-name">${city.name}</span>
            <span class="city-card-tag" style="background: ${city.accentSoft}; color: #2d1e14;">${statusLabel}</span>
          </div>
          <p class="city-card-meta">${city.subtitle} · ${city.wonderShort}</p>
        </button>
      `;
    }).join('');
    $('map-city-cards').innerHTML = cardsHtml;

    $('map-city-cards').querySelectorAll('.city-summary-card').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = Number(card.getAttribute('data-city-idx'));
        selectOrEnterCity(idx);
      });
    });

    const activeCity = getActiveCity();
    $('btn-start-journey').textContent =
      state.completedCities.length === 0
        ? 'Start in ' + activeCity.name
        : 'Continue to ' + activeCity.name;
  }

  function selectOrEnterCity(idx) {
    if (Number.isNaN(idx) || idx < 0 || idx >= Engine.CITIES.length) return;
    startCity(idx);
  }

  function getSpelledWord() {
    return state.spelledTileIds
      .map((id) => {
        const tile = state.rack.find((t) => t.id === id);
        return tile ? tile.letter : '';
      })
      .join('');
  }

  function renderSpellAndRack() {
    const word = getSpelledWord();
    const slotsEl = $('spell-slots');
    if (state.spelledTileIds.length === 0) {
      slotsEl.innerHTML = '<span class="spell-placeholder">Click letters below or type on your keyboard</span>';
      $('spell-preview-reward').textContent = '';
    } else {
      slotsEl.innerHTML = state.spelledTileIds
        .map((id) => {
          const tile = state.rack.find((t) => t.id === id);
          return `<button type="button" class="spell-tile" data-tile-id="${tile.id}" aria-label="Remove ${tile.letter}">${tile.letter}</button>`;
        })
        .join('');

      slotsEl.querySelectorAll('.spell-tile').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.isAdvancing) return;
          const id = Number(btn.getAttribute('data-tile-id'));
          removeSpelledTile(id);
        });
      });

      if (word.length >= 3) {
        const sc = Engine.scoreWord(word);
        $('spell-preview-reward').textContent =
          '+' + sc.total + ' Coins' + (sc.clever ? ' · Clever! (+5)' : '');
      } else {
        $('spell-preview-reward').textContent = (3 - word.length) + ' more letter' + (3 - word.length === 1 ? '' : 's') + '...';
      }
    }

    const rackEl = $('letter-rack');
    rackEl.innerHTML = state.rack
      .map((tile) => `
        <button type="button" class="rack-tile ${tile.used ? 'is-used' : ''}" data-rack-id="${tile.id}" ${tile.used ? 'disabled' : ''} aria-label="Letter ${tile.letter}">
          ${tile.letter}
        </button>
      `)
      .join('');

    rackEl.querySelectorAll('.rack-tile').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state.isAdvancing) return;
        const id = Number(btn.getAttribute('data-rack-id'));
        pickRackTile(id);
      });
    });

    const fbEl = $('feedback-banner');
    fbEl.className = 'feedback-banner' + (state.feedback.type ? ' is-' + state.feedback.type : '');
    fbEl.textContent = state.feedback.text || '';
  }

  function renderPlayScreen() {
    const city = getActiveCity();
    const district = getActiveDistrict();
    const constraint = getActiveConstraint();
    const builtCount = state.currentCityWords.length;

    $('hud-day-badge').textContent = 'DAY ' + city.day + ' OF 3';
    $('hud-day-badge').style.background = city.accent;
    $('hud-city-name').textContent = city.name;
    $('hud-district-step').textContent = 'District ' + Math.min(3, builtCount + 1) + ' of 3';
    $('hud-buildings-count').textContent = builtCount + ' / 3 Buildings';
    $('hud-coins-value').textContent = String(state.totalCoins);

    const pct = Math.round((builtCount / 3) * 100);
    $('hud-progress-fill').style.width = pct + '%';

    const card = $('district-card');
    card.style.borderLeftColor = city.accent;
    $('district-category-pill').textContent = constraint.category;
    $('district-name-label').textContent = district.name;
    $('district-prompt').textContent = constraint.prompt;
    $('district-hint').textContent = constraint.hint;
    $('district-building-name').textContent = BUILDING_LABELS[district.buildingType] || 'Building';

    renderSpellAndRack();

    $('play-skyline-stage').innerHTML = Art.renderSkylineSvg(city, state.currentCityWords, {
      showWonder: false,
      celebrate: false
    });
  }

  function pickRackTile(tileId) {
    const tile = state.rack.find((t) => t.id === tileId);
    if (!tile || tile.used) return;
    tile.used = true;
    state.spelledTileIds.push(tileId);
    state.feedback = { type: '', text: '' };
    renderSpellAndRack();
  }

  function removeSpelledTile(tileId) {
    const idx = state.spelledTileIds.indexOf(tileId);
    if (idx === -1) return;
    state.spelledTileIds.splice(idx, 1);
    const tile = state.rack.find((t) => t.id === tileId);
    if (tile) tile.used = false;
    state.feedback = { type: '', text: '' };
    renderSpellAndRack();
  }

  function clearSpelledWord() {
    if (state.isAdvancing) return;
    for (const tile of state.rack) tile.used = false;
    state.spelledTileIds = [];
    state.feedback = { type: '', text: '' };
    renderSpellAndRack();
  }

  function shuffleRack() {
    if (state.isAdvancing) return;
    for (let i = state.rack.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = state.rack[i];
      state.rack[i] = state.rack[j];
      state.rack[j] = tmp;
    }
    renderSpellAndRack();
  }

  function dealFreshRack() {
    if (state.isAdvancing) return;
    dealDistrictRack();
    state.feedback = { type: '', text: 'Fresh tiles dealt — choose any matching word!' };
    renderSpellAndRack();
  }

  function submitSpelledWord() {
    if (state.isAdvancing) return;
    const word = getSpelledWord();
    const constraint = getActiveConstraint();
    const rackLetters = state.rack.map((t) => t.letter);
    const res = Engine.validateWord(word, constraint.id, rackLetters);

    if (!res.ok) {
      state.feedback = { type: 'gentle', text: res.gentleMessage };
      renderSpellAndRack();
      const fb = $('feedback-banner');
      fb.classList.remove('shake');
      void fb.offsetWidth;
      fb.classList.add('shake');
      return;
    }

    const score = Engine.scoreWord(res.word);
    const city = getActiveCity();
    const district = getActiveDistrict();

    state.totalCoins += score.total;
    state.dayCoins += score.total;
    if (score.clever) state.cleverCount += 1;

    state.currentCityWords.push({
      word: res.word,
      coins: score.total,
      clever: score.clever,
      districtName: district.name,
      buildingType: district.buildingType
    });

    state.isAdvancing = true;
    state.feedback = {
      type: 'success',
      text:
        res.word +
        ' raised ' +
        district.name +
        '! +' +
        score.total +
        ' Coins' +
        (score.clever ? ' (Clever! Bonus +5)' : '')
    };

    renderPlayScreen();

    setTimeout(() => {
      state.isAdvancing = false;
      if (state.currentDistrictIndex < city.districts.length - 1) {
        state.currentDistrictIndex += 1;
        state.feedback = { type: '', text: '' };
        dealDistrictRack();
        renderPlayScreen();
      } else {
        completeCurrentCity();
      }
    }, 1050);
  }

  function completeCurrentCity() {
    const city = getActiveCity();
    const existingIdx = state.completedCities.findIndex((c) => c.cityId === city.id);
    const record = {
      cityId: city.id,
      cityName: city.name,
      wonder: city.wonder,
      dayCoins: state.dayCoins,
      words: state.currentCityWords.slice()
    };
    if (existingIdx >= 0) {
      state.completedCities[existingIdx] = record;
    } else {
      state.completedCities.push(record);
    }

    showScreen('city-complete');
    renderCityCompleteScreen(city, record);
  }

  function renderCityCompleteScreen(city, record) {
    $('complete-wonder-title').textContent = city.wonder;
    $('complete-subtitle').textContent = city.name + ' shines at golden hour with its Wonder raised!';
    $('complete-day-coins').textContent = '+' + record.dayCoins;
    $('complete-total-coins').textContent = String(state.totalCoins);
    $('complete-words-count').textContent = String(record.words.length);

    $('complete-words-list').innerHTML = record.words
      .map((w) => `<span class="word-chip">${w.word} · +${w.coins}</span>`)
      .join('');

    const allDone = state.completedCities.length >= Engine.CITIES.length;
    const nextIdx = (state.currentCityIndex + 1) % Engine.CITIES.length;
    $('btn-next-city').textContent = allDone
      ? 'Claim Master Architect'
      : 'Travel to ' + Engine.CITIES[nextIdx].name;

    $('complete-skyline-stage').innerHTML = Art.renderSkylineSvg(city, record.words, {
      showWonder: true,
      celebrate: true
    });
  }

  function advanceFromCityComplete() {
    if (state.completedCities.length >= Engine.CITIES.length) {
      showScreen('final');
      renderFinalScreen();
      return;
    }
    // Move to next incomplete city
    const nextIdx = Engine.CITIES.findIndex(
      (c) => !state.completedCities.some((done) => done.cityId === c.id)
    );
    startCity(nextIdx >= 0 ? nextIdx : 0);
  }

  function renderFinalScreen() {
    const totalWords = state.completedCities.reduce((acc, c) => acc + c.words.length, 0);
    $('final-total-coins').textContent = String(state.totalCoins);
    $('final-words-spelled').textContent = String(totalWords);
    $('final-wonders-unlocked').textContent = state.completedCities.length + ' / 3';
    $('final-clever-bonuses').textContent = String(state.cleverCount);

    $('final-panorama-stage').innerHTML = Art.renderMasterPanoramaSvg();

    $('final-gallery').innerHTML = state.completedCities
      .map((cityRec) => `
        <div class="gallery-city-card">
          <h4>${cityRec.cityName} — ${cityRec.wonder}</h4>
          ${cityRec.words
            .map(
              (w) => `
                <div class="gallery-word-row">
                  <span><strong>${w.word}</strong> (${w.districtName})</span>
                  <span>+${w.coins}${w.clever ? ' Clever!' : ''}</span>
                </div>
              `
            )
            .join('')}
        </div>
      `)
      .join('');
  }

  function resetGameForReplay() {
    state.currentCityIndex = 0;
    state.currentDistrictIndex = 0;
    state.totalCoins = 0;
    state.dayCoins = 0;
    state.cleverCount = 0;
    state.playthroughCount += 1;
    state.completedCities = [];
    state.currentCityWords = [];
    state.spelledTileIds = [];
    state.feedback = { type: '', text: '' };
    showScreen('map');
    renderMapScreen();
  }

  function handleKeydown(ev) {
    if (state.screen !== 'play' || state.isAdvancing) return;
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;

    const key = ev.key;
    if (/^[a-zA-Z]$/.test(key)) {
      const upper = key.toUpperCase();
      const avail = state.rack.find((t) => !t.used && t.letter === upper);
      if (avail) {
        ev.preventDefault();
        pickRackTile(avail.id);
      }
      return;
    }

    if (key === 'Backspace') {
      if (state.spelledTileIds.length > 0) {
        ev.preventDefault();
        const lastId = state.spelledTileIds[state.spelledTileIds.length - 1];
        removeSpelledTile(lastId);
      }
      return;
    }

    if (key === 'Enter') {
      ev.preventDefault();
      submitSpelledWord();
      return;
    }

    if (key === 'Escape') {
      ev.preventDefault();
      clearSpelledWord();
      return;
    }

    if (key === ' ') {
      ev.preventDefault();
      shuffleRack();
    }
  }

  function bindEvents() {
    $('btn-start-journey').addEventListener('click', () => startCity(state.currentCityIndex));
    $('btn-back-map').addEventListener('click', () => {
      showScreen('map');
      renderMapScreen();
    });
    $('btn-submit-word').addEventListener('click', submitSpelledWord);
    $('btn-clear-word').addEventListener('click', clearSpelledWord);
    $('btn-shuffle-rack').addEventListener('click', shuffleRack);
    $('btn-new-rack').addEventListener('click', dealFreshRack);
    $('btn-next-city').addEventListener('click', advanceFromCityComplete);
    $('btn-complete-map').addEventListener('click', () => {
      // Advance index to next city on map if any remain
      const nextIdx = Engine.CITIES.findIndex(
        (c) => !state.completedCities.some((done) => done.cityId === c.id)
      );
      if (nextIdx >= 0) state.currentCityIndex = nextIdx;
      showScreen('map');
      renderMapScreen();
    });
    $('btn-play-again').addEventListener('click', resetGameForReplay);
    document.addEventListener('keydown', handleKeydown);
  }

  function init() {
    initIcons();
    bindEvents();
    showScreen('map');
    renderMapScreen();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
