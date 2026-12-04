(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.WordCityArt = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Pure SVG UI icons (no emojis used anywhere).
  const ICONS = {
    coin: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#F6B83B" stroke="#9A5B13" stroke-width="1.8"/><circle cx="12" cy="12" r="7" fill="none" stroke="#FFF2C2" stroke-width="1.4"/><path d="M12 7v10M9.8 9.6c0-1 .9-1.6 2.2-1.6s2.1.6 2.1 1.5c0 1.8-4.2 1.1-4.2 3.1 0 1 .9 1.7 2.2 1.7s2.2-.7 2.2-1.7" fill="none" stroke="#85480B" stroke-width="1.6" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" fill="#F8C246" stroke="#9C5D12" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    building: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M4 21V9l6-4 6 4v12H4z" fill="#E88B5A" stroke="#5A3321" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 21V12l4-2v11h-4z" fill="#2F7E82" stroke="#1E4B4E" stroke-width="1.5" stroke-linejoin="round"/><rect x="7" y="11" width="2.4" height="2.6" rx="0.4" fill="#FFE599"/><rect x="11" y="11" width="2.4" height="2.6" rx="0.4" fill="#FFE599"/><rect x="8.8" y="16" width="2.6" height="5" fill="#5A3321"/></svg>',
    compass: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#FFF4DC" stroke="#7A4B22" stroke-width="1.6"/><polygon points="12,5 14.3,12 12,10.5 9.7,12" fill="#D9653B"/><polygon points="12,19 14.3,12 12,13.5 9.7,12" fill="#2B6B73"/><circle cx="12" cy="12" r="1.4" fill="#7A4B22"/></svg>',
    map: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z" fill="#F5E1B8" stroke="#6E4726" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 4v13.5M15 6.5V20" stroke="#6E4726" stroke-width="1.4"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clear: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M19 6.4L17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19.5 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    spark: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M12 2l2.1 6.4L20.5 10l-6.4 1.6L12 18l-2.1-6.4L3.5 10l6.4-1.6z" fill="#F7C347" stroke="#9B5B13" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M7 4h10v6a5 5 0 0 1-10 0V4z" fill="#F7C244" stroke="#8B5110" stroke-width="1.6"/><path d="M7 6H4a2 2 0 0 0-2 2v1a3 3 0 0 0 3 3h2M17 6h3a2 2 0 0 1 2 2v1a3 3 0 0 1-3 3h-2M12 15v4M8 21h8" fill="none" stroke="#8B5110" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };

  function getIcon(name) {
    return ICONS[name] || '';
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Renders the stylized World Map SVG showing all 3 cities as clickable pins.
   */
  function renderWorldMapSvg(params) {
    const cities = params.cities || [];
    const currentCityIndex = params.currentCityIndex || 0;
    const completedIds = new Set(params.completedCityIds || []);

    const pinPositions = [
      { x: 215, y: 245, labelSide: 'bottom' },
      { x: 580, y: 195, labelSide: 'bottom' },
      { x: 945, y: 165, labelSide: 'bottom' }
    ];

    const pinsMarkup = cities.map((city, idx) => {
      const pos = pinPositions[idx];
      const isCompleted = completedIds.has(city.id);
      const isCurrent = !isCompleted && idx === currentCityIndex;
      const badgeText = isCompleted ? 'WONDER BUILT' : isCurrent ? 'DAY ' + city.day + ' · ACTIVE' : 'DAY ' + city.day;
      const ringColor = isCurrent ? city.accent : isCompleted ? '#F2B233' : '#7C7268';

      return `
        <g class="map-pin ${isCurrent ? 'is-current' : ''} ${isCompleted ? 'is-done' : ''}" data-city-index="${idx}" transform="translate(${pos.x}, ${pos.y})" role="button" tabindex="0" aria-label="Travel to ${escapeXml(city.name)}">
          ${isCurrent ? `<circle cx="0" cy="-16" r="36" fill="${city.accent}" opacity="0.22" class="pin-pulse"/>` : ''}
          <ellipse cx="0" cy="4" rx="22" ry="7" fill="#3B2B1F" opacity="0.22"/>
          <path d="M0 2 C-18 -14 -24 -28 -24 -40 A24 24 0 1 1 24 -40 C24 -28 18 -14 0 2 Z" fill="${city.accent}" stroke="#FFF6E3" stroke-width="3"/>
          <circle cx="0" cy="-40" r="14" fill="#FFF7E6"/>
          ${isCompleted
            ? '<path d="M0 -49 L2.6 -43.4 L8.8 -42.5 L4.3 -38.1 L5.4 -31.9 L0 -34.9 L-5.4 -31.9 L-4.3 -38.1 L-8.8 -42.5 L-2.6 -43.4 Z" fill="#F2AF29" stroke="#8C510B" stroke-width="1"/>'
            : `<text x="0" y="-35" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="800" font-size="13" fill="#462F1E">${city.day}</text>`
          }
          <g transform="translate(0, 26)">
            <rect x="-92" y="-12" width="184" height="60" rx="14" fill="#FFF8EB" stroke="${ringColor}" stroke-width="${isCurrent ? 2.6 : 1.6}" opacity="0.97"/>
            <text x="0" y="9" text-anchor="middle" font-family="Noto Serif, Georgia, serif" font-weight="700" font-size="19" fill="#2E2018">${escapeXml(city.name)}</text>
            <text x="0" y="27" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="600" font-size="12" fill="#6F5947">${escapeXml(city.wonderShort)}</text>
            <rect x="-56" y="37" width="112" height="20" rx="10" fill="${isCompleted ? '#F4BC42' : isCurrent ? city.accent : '#D9CCBA'}"/>
            <text x="0" y="51" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="800" font-size="10.5" letter-spacing="0.6" fill="${isCurrent || isCompleted ? '#FFFDF8' : '#58483B'}">${badgeText}</text>
          </g>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 1160 390" class="world-map-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Word City World Map with Sunnyvale, Riverton, and Mountview">
        <defs>
          <linearGradient id="mapSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#225F6C"/>
            <stop offset="45%" stop-color="#588A84"/>
            <stop offset="82%" stop-color="#E7A764"/>
            <stop offset="100%" stop-color="#F7CA79"/>
          </linearGradient>
          <radialGradient id="mapSun" cx="0.22" cy="0.32" r="0.35">
            <stop offset="0%" stop-color="#FFF7D6" stop-opacity="0.95"/>
            <stop offset="35%" stop-color="#FFD477" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#FFD477" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="continentGrad" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stop-color="#F1D6A2"/>
            <stop offset="50%" stop-color="#E7C893"/>
            <stop offset="100%" stop-color="#D7BEAD"/>
          </linearGradient>
          <linearGradient id="riverGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3C9196"/>
            <stop offset="100%" stop-color="#74B9B3"/>
          </linearGradient>
        </defs>

        <!-- Golden-hour sky & sunlit sea backdrop -->
        <rect width="1160" height="390" rx="20" fill="url(#mapSky)"/>
        <rect width="1160" height="390" rx="20" fill="url(#mapSun)"/>
        <circle cx="250" cy="108" r="34" fill="#FFF3C4" opacity="0.9"/>

        <!-- Soft golden clouds -->
        <g fill="#FFF3D6" opacity="0.34">
          <path d="M90 78 Q112 62 138 72 Q158 58 182 74 Q198 78 190 90 L86 90 Z"/>
          <path d="M510 56 Q532 42 560 52 Q582 40 605 56 L505 64 Z"/>
          <path d="M840 66 Q865 50 895 60 Q920 46 948 64 L836 74 Z"/>
        </g>

        <!-- Ocean wave shimmer -->
        <path d="M0 328 Q290 314 580 330 T1160 324 L1160 390 L0 390 Z" fill="#2A6D77" opacity="0.55"/>
        <path d="M40 352 Q120 344 200 352 M420 364 Q510 355 600 364 M840 350 Q940 342 1040 350" stroke="#F8D28C" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.38"/>

        <!-- Stylized connected archipelago / continent -->
        <path d="M75 268 Q95 170 210 158 Q330 148 395 186 Q470 155 595 142 Q710 132 785 162 Q875 112 1005 128 Q1100 142 1105 245 Q1085 322 935 326 Q780 322 695 292 Q595 335 455 316 Q320 330 190 318 Q85 310 75 268 Z" fill="url(#continentGrad)" stroke="#C99E65" stroke-width="3"/>

        <!-- Sunnyvale rolling amber hills (left) -->
        <path d="M110 250 Q175 190 250 220 Q305 195 355 245 Z" fill="#E3AA58" opacity="0.68"/>
        <path d="M135 262 Q205 218 285 262 Z" fill="#D58D42" opacity="0.55"/>

        <!-- Riverton winding river (center) -->
        <path d="M552 146 Q595 182 572 222 Q548 265 598 318" fill="none" stroke="url(#riverGrad)" stroke-width="22" stroke-linecap="round"/>
        <path d="M552 146 Q595 182 572 222 Q548 265 598 318" fill="none" stroke="#F9DF9F" stroke-width="2.5" stroke-dasharray="10 10" stroke-linecap="round" opacity="0.65"/>

        <!-- Mountview alpine peaks (right) -->
        <g opacity="0.88">
          <polygon points="835,236 902,126 968,236" fill="#77619D"/>
          <polygon points="902,126 930,172 908,164 892,174 875,166" fill="#F8ECDE"/>
          <polygon points="915,244 985,112 1058,244" fill="#5D4782"/>
          <polygon points="985,112 1014,164 994,154 976,166 958,158" fill="#FFF4E4"/>
        </g>

        <!-- Architect route dashed path connecting all 3 cities -->
        <path d="M215 245 Q400 165 580 195 Q765 225 945 165" fill="none" stroke="#8F5725" stroke-width="4" stroke-dasharray="10 9" stroke-linecap="round" opacity="0.72"/>

        <!-- Compass Rose -->
        <g transform="translate(88, 326)">
          <circle cx="0" cy="0" r="28" fill="#FFF4DA" stroke="#8C592B" stroke-width="2" opacity="0.92"/>
          <polygon points="0,-22 5,-4 0,-8 -5,-4" fill="#D55D37"/>
          <polygon points="0,22 5,4 0,8 -5,4" fill="#2A7A80"/>
          <polygon points="22,0 4,5 8,0 4,-5" fill="#8C592B"/>
          <polygon points="-22,0 -4,5 -8,0 -4,-5" fill="#8C592B"/>
          <circle cx="0" cy="0" r="3" fill="#462F1E"/>
          <text x="0" y="-25" text-anchor="middle" font-family="Noto Serif, serif" font-weight="700" font-size="9" fill="#FFF7E2">N</text>
        </g>

        <!-- City pins -->
        ${pinsMarkup}
      </svg>
    `;
  }

  function buildingMarketStall(x, groundY, accent, word) {
    return `
      <g class="city-building building-rise">
        <rect x="${x + 12}" y="${groundY - 94}" width="116" height="94" rx="4" fill="#F8E7C8" stroke="#68442C" stroke-width="2.2"/>
        <!-- Pitched roof -->
        <polygon points="${x + 4},${groundY - 92} ${x + 70},${groundY - 126} ${x + 136},${groundY - 92}" fill="#CE613C" stroke="#68442C" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Tiny roof flag -->
        <line x1="${x + 70}" y1="${groundY - 126}" x2="${x + 70}" y2="${groundY - 148}" stroke="#68442C" stroke-width="2.2"/>
        <polygon points="${x + 70},${groundY - 148} ${x + 94},${groundY - 141} ${x + 70},${groundY - 134}" fill="${accent}"/>
        <!-- Striped market awning -->
        <path d="M${x + 6} ${groundY - 56} L${x + 134} ${groundY - 56} L${x + 128} ${groundY - 38} L${x + 12} ${groundY - 38} Z" fill="#D95E38" stroke="#68442C" stroke-width="1.8"/>
        <rect x="${x + 28}" y="${groundY - 56}" width="18" height="18" fill="#FFF5DF"/>
        <rect x="${x + 62}" y="${groundY - 56}" width="18" height="18" fill="#FFF5DF"/>
        <rect x="${x + 96}" y="${groundY - 56}" width="18" height="18" fill="#FFF5DF"/>
        <!-- Lit counter & upper windows -->
        <rect x="${x + 26}" y="${groundY - 34}" width="88" height="28" rx="3" fill="#FFD97D" stroke="#68442C" stroke-width="1.6"/>
        <rect x="${x + 28}" y="${groundY - 82}" width="24" height="18" rx="3" fill="#FFE79E" stroke="#68442C" stroke-width="1.6"/>
        <rect x="${x + 88}" y="${groundY - 82}" width="24" height="18" rx="3" fill="#FFE79E" stroke="#68442C" stroke-width="1.6"/>
        <!-- Wooden display crates -->
        <rect x="${x + 20}" y="${groundY - 16}" width="26" height="16" rx="2" fill="#B5753B" stroke="#68442C" stroke-width="1.5"/>
        <rect x="${x + 94}" y="${groundY - 16}" width="26" height="16" rx="2" fill="#2E7D82" stroke="#1E4A4E" stroke-width="1.5"/>
        ${wordPlaque(x + 70, groundY + 21, word)}
      </g>
    `;
  }

  function buildingHouse(x, groundY, accent, word) {
    return `
      <g class="city-building building-rise">
        <!-- Chimney -->
        <rect x="${x + 98}" y="${groundY - 156}" width="18" height="34" fill="#B95838" stroke="#5A3623" stroke-width="2"/>
        <!-- Main cream house body -->
        <rect x="${x + 14}" y="${groundY - 118}" width="112" height="118" rx="3" fill="#FAF0DA" stroke="#5A3623" stroke-width="2.2"/>
        <!-- Pitched roof -->
        <polygon points="${x + 4},${groundY - 116} ${x + 70},${groundY - 160} ${x + 136},${groundY - 116}" fill="#C85B39" stroke="#5A3623" stroke-width="2.2" stroke-linejoin="round"/>
        <!-- Gable window & flag -->
        <circle cx="${x + 70}" cy="${groundY - 134}" r="9" fill="#FFE599" stroke="#5A3623" stroke-width="1.8"/>
        <line x1="${x + 70}" y1="${groundY - 160}" x2="${x + 70}" y2="${groundY - 180}" stroke="#5A3623" stroke-width="2"/>
        <polygon points="${x + 70},${groundY - 180} ${x + 92},${groundY - 174} ${x + 70},${groundY - 168}" fill="${accent}"/>
        <!-- Lit windows -->
        <rect x="${x + 28}" y="${groundY - 98}" width="28" height="28" rx="3" fill="#FFE38E" stroke="#5A3623" stroke-width="1.8"/>
        <line x1="${x + 42}" y1="${groundY - 98}" x2="${x + 42}" y2="${groundY - 70}" stroke="#5A3623" stroke-width="1.4"/>
        <line x1="${x + 28}" y1="${groundY - 84}" x2="${x + 56}" y2="${groundY - 84}" stroke="#5A3623" stroke-width="1.4"/>
        <rect x="${x + 84}" y="${groundY - 98}" width="28" height="28" rx="3" fill="#FFE38E" stroke="#5A3623" stroke-width="1.8"/>
        <line x1="${x + 98}" y1="${groundY - 98}" x2="${x + 98}" y2="${groundY - 70}" stroke="#5A3623" stroke-width="1.4"/>
        <line x1="${x + 84}" y1="${groundY - 84}" x2="${x + 112}" y2="${groundY - 84}" stroke="#5A3623" stroke-width="1.4"/>
        <!-- Lower window & arched door -->
        <rect x="${x + 28}" y="${groundY - 50}" width="26" height="26" rx="3" fill="#FFE38E" stroke="#5A3623" stroke-width="1.8"/>
        <path d="M${x + 78} ${groundY} V${groundY - 34} A14 14 0 0 1 ${x + 106} ${groundY - 34} V${groundY} Z" fill="#2A757B" stroke="#5A3623" stroke-width="1.8"/>
        ${wordPlaque(x + 70, groundY + 21, word)}
      </g>
    `;
  }

  function buildingShop(x, groundY, accent, word) {
    return `
      <g class="city-building building-rise">
        <!-- Teal merchant shop body -->
        <rect x="${x + 10}" y="${groundY - 128}" width="120" height="128" rx="4" fill="#327F84" stroke="#1E4B4F" stroke-width="2.2"/>
        <!-- Roof cornice & dormer -->
        <polygon points="${x + 2},${groundY - 126} ${x + 70},${groundY - 162} ${x + 138},${groundY - 126}" fill="#E69A42" stroke="#623C1B" stroke-width="2.2" stroke-linejoin="round"/>
        <line x1="${x + 70}" y1="${groundY - 162}" x2="${x + 70}" y2="${groundY - 182}" stroke="#623C1B" stroke-width="2"/>
        <polygon points="${x + 70},${groundY - 182} ${x + 92},${groundY - 175} ${x + 70},${groundY - 168}" fill="#F4C752"/>
        <!-- Upper lit windows -->
        <rect x="${x + 24}" y="${groundY - 108}" width="24" height="30" rx="12" fill="#FFE594" stroke="#1E4B4F" stroke-width="1.8"/>
        <rect x="${x + 58}" y="${groundY - 108}" width="24" height="30" rx="12" fill="#FFE594" stroke="#1E4B4F" stroke-width="1.8"/>
        <rect x="${x + 92}" y="${groundY - 108}" width="24" height="30" rx="12" fill="#FFE594" stroke="#1E4B4F" stroke-width="1.8"/>
        <!-- Awning -->
        <path d="M${x + 6} ${groundY - 62} H${x + 134} L${x + 128} ${groundY - 46} H${x + 12} Z" fill="${accent}" stroke="#5A3623" stroke-width="1.8"/>
        <!-- Warm shop window & door -->
        <rect x="${x + 22}" y="${groundY - 40}" width="58" height="34" rx="3" fill="#FFE9A3" stroke="#1E4B4F" stroke-width="1.8"/>
        <rect x="${x + 90}" y="${groundY - 42}" width="26" height="42" rx="2" fill="#7D4927" stroke="#1E4B4F" stroke-width="1.8"/>
        ${wordPlaque(x + 70, groundY + 21, word)}
      </g>
    `;
  }

  function buildingTemple(x, groundY, accent, word) {
    return `
      <g class="city-building building-rise">
        <!-- Stepped plinth -->
        <rect x="${x + 4}" y="${groundY - 12}" width="132" height="12" fill="#D5BA8F" stroke="#62462B" stroke-width="1.8"/>
        <rect x="${x + 10}" y="${groundY - 22}" width="120" height="10" fill="#E6CFA7" stroke="#62462B" stroke-width="1.8"/>
        <!-- Warm glowing inner sanctuary -->
        <rect x="${x + 18}" y="${groundY - 110}" width="104" height="88" fill="#F2AE52" stroke="#62462B" stroke-width="1.8"/>
        <!-- 4 Sandstone columns -->
        <rect x="${x + 20}" y="${groundY - 110}" width="14" height="88" fill="#FAF0DA" stroke="#62462B" stroke-width="1.6"/>
        <rect x="${x + 48}" y="${groundY - 110}" width="14" height="88" fill="#FAF0DA" stroke="#62462B" stroke-width="1.6"/>
        <rect x="${x + 78}" y="${groundY - 110}" width="14" height="88" fill="#FAF0DA" stroke="#62462B" stroke-width="1.6"/>
        <rect x="${x + 106}" y="${groundY - 110}" width="14" height="88" fill="#FAF0DA" stroke="#62462B" stroke-width="1.6"/>
        <!-- Architrave & triangular pediment -->
        <rect x="${x + 10}" y="${groundY - 122}" width="120" height="12" fill="#EFE0C2" stroke="#62462B" stroke-width="1.8"/>
        <polygon points="${x + 4},${groundY - 122} ${x + 70},${groundY - 160} ${x + 136},${groundY - 122}" fill="#E69546" stroke="#62462B" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="${x + 70}" cy="${groundY - 135}" r="8" fill="#FFE8A3" stroke="#62462B" stroke-width="1.4"/>
        <!-- Pennant -->
        <line x1="${x + 70}" y1="${groundY - 160}" x2="${x + 70}" y2="${groundY - 178}" stroke="#62462B" stroke-width="2"/>
        <polygon points="${x + 70},${groundY - 178} ${x + 90},${groundY - 172} ${x + 70},${groundY - 166}" fill="${accent}"/>
        ${wordPlaque(x + 70, groundY + 21, word)}
      </g>
    `;
  }

  function buildingPark(x, groundY, accent, word) {
    return `
      <g class="city-building building-rise">
        <!-- Park trees -->
        <rect x="${x + 24}" y="${groundY - 58}" width="10" height="58" fill="#74492A"/>
        <circle cx="${x + 29}" cy="${groundY - 76}" r="26" fill="#46806B" stroke="#284E41" stroke-width="1.8"/>
        <circle cx="${x + 18}" cy="${groundY - 64}" r="18" fill="#5B997C"/>
        <rect x="${x + 106}" y="${groundY - 52}" width="10" height="52" fill="#74492A"/>
        <circle cx="${x + 111}" cy="${groundY - 70}" r="24" fill="#3B7163" stroke="#284E41" stroke-width="1.8"/>
        <circle cx="${x + 122}" cy="${groundY - 58}" r="16" fill="#5D9A7D"/>
        <!-- Central garden pavilion -->
        <rect x="${x + 46}" y="${groundY - 74}" width="48" height="74" fill="#FFE49E" opacity="0.72"/>
        <rect x="${x + 44}" y="${groundY - 74}" width="8" height="74" fill="#FAF0DA" stroke="#5A3C26" stroke-width="1.6"/>
        <rect x="${x + 88}" y="${groundY - 74}" width="8" height="74" fill="#FAF0DA" stroke="#5A3C26" stroke-width="1.6"/>
        <polygon points="${x + 36},${groundY - 74} ${x + 70},${groundY - 110} ${x + 104},${groundY - 74}" fill="${accent}" stroke="#5A3C26" stroke-width="2" stroke-linejoin="round"/>
        <line x1="${x + 70}" y1="${groundY - 110}" x2="${x + 70}" y2="${groundY - 128}" stroke="#5A3C26" stroke-width="2"/>
        <polygon points="${x + 70},${groundY - 128} ${x + 88},${groundY - 122} ${x + 70},${groundY - 116}" fill="#F6C348"/>
        ${wordPlaque(x + 70, groundY + 21, word)}
      </g>
    `;
  }

  function wordPlaque(cx, cy, word) {
    if (!word) return '';
    const w = Math.max(66, word.length * 10 + 18);
    return `
      <g transform="translate(${cx}, ${cy})">
        <rect x="${-w / 2}" y="-11" width="${w}" height="20" rx="6" fill="#FFF6E2" stroke="#9B6E3E" stroke-width="1.5"/>
        <text x="0" y="3" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="800" font-size="11.5" letter-spacing="0.8" fill="#3D291A">${escapeXml(word)}</text>
      </g>
    `;
  }

  function drawBuildingByType(type, x, groundY, accent, word) {
    switch (type) {
      case 'market_stall': return buildingMarketStall(x, groundY, accent, word);
      case 'house': return buildingHouse(x, groundY, accent, word);
      case 'shop': return buildingShop(x, groundY, accent, word);
      case 'temple': return buildingTemple(x, groundY, accent, word);
      case 'park': return buildingPark(x, groundY, accent, word);
      default: return buildingHouse(x, groundY, accent, word);
    }
  }

  function drawFoundationSlot(x, groundY, label) {
    return `
      <g opacity="0.72">
        <rect x="${x + 14}" y="${groundY - 18}" width="112" height="18" rx="4" fill="#F8E2B4" fill-opacity="0.35" stroke="#FFF1C7" stroke-width="2" stroke-dasharray="6 5"/>
        <text x="${x + 70}" y="${groundY - 5}" text-anchor="middle" font-family="Noto Sans, sans-serif" font-weight="700" font-size="10.5" fill="#FFF7DF">${escapeXml(label)}</text>
      </g>
    `;
  }

  function drawWonder(cityId, cx, groundY, celebrate) {
    const rays = celebrate
      ? `<g class="wonder-rays" transform="translate(${cx}, ${groundY - 150})" opacity="0.45">
          ${Array.from({ length: 12 }, (_, i) => {
            const ang = i * 30;
            return `<polygon points="0,0 -14,-190 14,-190" fill="#FFE79E" transform="rotate(${ang})"/>`;
          }).join('')}
        </g>`
      : '';

    if (cityId === 'sunnyvale') {
      // Sun Clock Tower
      return `
        <g class="wonder-structure wonder-rise">
          ${rays}
          <!-- Base podium -->
          <rect x="${cx - 56}" y="${groundY - 22}" width="112" height="22" rx="3" fill="#DEC08F" stroke="#5E3C23" stroke-width="2.2"/>
          <!-- Main clock tower shaft -->
          <rect x="${cx - 40}" y="${groundY - 190}" width="80" height="168" fill="#FAF0DA" stroke="#5E3C23" stroke-width="2.2"/>
          <!-- Vertical pilasters -->
          <rect x="${cx - 34}" y="${groundY - 184}" width="10" height="156" fill="#EBD7B4"/>
          <rect x="${cx + 24}" y="${groundY - 184}" width="10" height="156" fill="#EBD7B4"/>
          <!-- Arched doorway -->
          <path d="M${cx - 16} ${groundY - 22} V${groundY - 56} A16 16 0 0 1 ${cx + 16} ${groundY - 56} V${groundY - 22} Z" fill="#C95F3A" stroke="#5E3C23" stroke-width="2"/>
          <!-- Golden sun-clock face -->
          <circle cx="${cx}" cy="${groundY - 134}" r="28" fill="#F8C846" stroke="#5E3C23" stroke-width="2.2"/>
          <circle cx="${cx}" cy="${groundY - 134}" r="21" fill="#FFF7DE" stroke="#9B5E16" stroke-width="1.6"/>
          <line x1="${cx}" y1="${groundY - 134}" x2="${cx}" y2="${groundY - 149}" stroke="#5E3C23" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="${cx}" y1="${groundY - 134}" x2="${cx + 12}" y2="${groundY - 129}" stroke="#C95F3A" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="${cx}" cy="${groundY - 134}" r="3" fill="#5E3C23"/>
          <!-- Belfry -->
          <rect x="${cx - 46}" y="${groundY - 224}" width="92" height="34" rx="3" fill="#F2DFBA" stroke="#5E3C23" stroke-width="2.2"/>
          <rect x="${cx - 26}" y="${groundY - 216}" width="18" height="24" rx="9" fill="#FFE694" stroke="#5E3C23" stroke-width="1.6"/>
          <rect x="${cx + 8}" y="${groundY - 216}" width="18" height="24" rx="9" fill="#FFE694" stroke="#5E3C23" stroke-width="1.6"/>
          <!-- Copper-teal spire & sunburst -->
          <polygon points="${cx - 44},${groundY - 224} ${cx},${groundY - 278} ${cx + 44},${groundY - 224}" fill="#2E8387" stroke="#1E4B4F" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="${cx}" cy="${groundY - 284}" r="9" fill="#FFD14E" stroke="#8C5210" stroke-width="1.8"/>
        </g>
      `;
    }

    if (cityId === 'riverton') {
      // Great River Bridge
      return `
        <g class="wonder-structure wonder-rise">
          ${rays}
          <!-- Bridge deck -->
          <rect x="${cx - 170}" y="${groundY - 82}" width="340" height="16" rx="3" fill="#EBD7B4" stroke="#4D3725" stroke-width="2"/>
          <!-- Sweeping stone arches -->
          <path d="M${cx - 165} ${groundY} L${cx - 165} ${groundY - 66} H${cx + 165} L${cx + 165} ${groundY} H${cx + 130} A42 42 0 0 0 ${cx + 46} ${groundY} H${cx + 38} A38 42 0 0 0 ${cx - 38} ${groundY} H${cx - 46} A42 42 0 0 0 ${cx - 130} ${groundY} Z" fill="#E7C998" stroke="#5A3F29" stroke-width="2"/>
          <!-- Suspension cables -->
          <path d="M${cx - 160} ${groundY - 82} Q${cx - 125} ${groundY - 120} ${cx - 90} ${groundY - 186}" fill="none" stroke="#F8CB54" stroke-width="2.6"/>
          <path d="M${cx - 90} ${groundY - 186} Q${cx} ${groundY - 102} ${cx + 90} ${groundY - 186}" fill="none" stroke="#F8CB54" stroke-width="3"/>
          <path d="M${cx + 90} ${groundY - 186} Q${cx + 125} ${groundY - 120} ${cx + 160} ${groundY - 82}" fill="none" stroke="#F8CB54" stroke-width="2.6"/>
          <!-- Vertical hangers -->
          <line x1="${cx - 50}" y1="${groundY - 142}" x2="${cx - 50}" y2="${groundY - 82}" stroke="#F8CB54" stroke-width="1.6"/>
          <line x1="${cx}" y1="${groundY - 136}" x2="${cx}" y2="${groundY - 82}" stroke="#F8CB54" stroke-width="1.6"/>
          <line x1="${cx + 50}" y1="${groundY - 142}" x2="${cx + 50}" y2="${groundY - 82}" stroke="#F8CB54" stroke-width="1.6"/>
          <!-- Twin bridge towers -->
          ${[-90, 90].map((dx) => `
            <g transform="translate(${cx + dx}, 0)">
              <rect x="-22" y="${groundY - 200}" width="44" height="200" fill="#FAF0DA" stroke="#4D3725" stroke-width="2.2"/>
              <polygon points="-25,${groundY - 200} 0,${groundY - 246} 25,${groundY - 200}" fill="#2A8589" stroke="#1C4F52" stroke-width="2.2" stroke-linejoin="round"/>
              <rect x="-9" y="${groundY - 178}" width="18" height="28" rx="9" fill="#FFE694" stroke="#4D3725" stroke-width="1.6"/>
              <line x1="0" y1="${groundY - 246}" x2="0" y2="${groundY - 268}" stroke="#4D3725" stroke-width="2"/>
              <polygon points="0,${groundY - 268} 24,${groundY - 260} 0,${groundY - 252}" fill="#F4BC42"/>
            </g>
          `).join('')}
        </g>
      `;
    }

    // Mountview: Sky Observatory
    return `
      <g class="wonder-structure wonder-rise">
        ${rays}
        <!-- Terraced stone plinth -->
        <rect x="${cx - 88}" y="${groundY - 22}" width="176" height="22" rx="3" fill="#D5C6E0" stroke="#453363" stroke-width="2"/>
        <rect x="${cx - 70}" y="${groundY - 114}" width="140" height="92" rx="4" fill="#FAF0DA" stroke="#453363" stroke-width="2.2"/>
        <!-- Glowing arched observatory windows -->
        <rect x="${cx - 50}" y="${groundY - 90}" width="22" height="36" rx="11" fill="#FFE696" stroke="#453363" stroke-width="1.8"/>
        <rect x="${cx + 28}" y="${groundY - 90}" width="22" height="36" rx="11" fill="#FFE696" stroke="#453363" stroke-width="1.8"/>
        <path d="M${cx - 18} ${groundY - 22} V${groundY - 68} A18 18 0 0 1 ${cx + 18} ${groundY - 68} V${groundY - 22} Z" fill="#6B5296" stroke="#453363" stroke-width="2"/>
        <!-- Observatory dome -->
        <path d="M${cx - 64} ${groundY - 114} A64 64 0 0 1 ${cx + 64} ${groundY - 114} Z" fill="#634A8C" stroke="#392759" stroke-width="2.2"/>
        <path d="M${cx - 16} ${groundY - 174} Q${cx + 8} ${groundY - 146} ${cx + 12} ${groundY - 114}" fill="none" stroke="#F6C85A" stroke-width="6" stroke-linecap="round"/>
        <!-- Brass telescope barrel -->
        <g transform="translate(${cx + 18}, ${groundY - 156}) rotate(-32)">
          <rect x="0" y="-8" width="54" height="16" rx="3" fill="#F2BA49" stroke="#6E4412" stroke-width="2"/>
          <rect x="50" y="-11" width="10" height="22" rx="2" fill="#FFF0C2" stroke="#6E4412" stroke-width="1.8"/>
        </g>
        <!-- Dome finial -->
        <circle cx="${cx}" cy="${groundY - 184}" r="7" fill="#F9CF5D" stroke="#6E4412" stroke-width="1.6"/>
      </g>
    `;
  }

  /**
   * Renders the full golden-hour city skyline SVG.
   */
  function renderSkylineSvg(city, builtDistricts, options) {
    const opts = options || {};
    const showWonder = Boolean(opts.showWonder);
    const celebrate = Boolean(opts.celebrate);
    const groundY = 236;
    const width = 1160;
    const height = 290;

    // 3 building slots; shift neatly when Wonder is displayed.
    const slotXs = showWonder ? [56, 212, 868] : [132, 412, 692];
    const wonderCx = 568;

    const districtEls = city.districts.map((dist, idx) => {
      const built = builtDistricts[idx];
      const x = slotXs[idx];
      if (built) {
        return drawBuildingByType(dist.buildingType, x, groundY, city.accent, built.word);
      }
      return drawFoundationSlot(x, groundY, dist.name);
    }).join('');

    // Background landmarks per city while keeping one cohesive golden-hour palette.
    let backdrop = '';
    if (city.id === 'sunnyvale') {
      backdrop = `
        <path d="M0 ${groundY} Q180 156 380 ${groundY} Z" fill="#C97D45" opacity="0.45"/>
        <path d="M310 ${groundY} Q590 140 870 ${groundY} Z" fill="#B56D3F" opacity="0.38"/>
        <path d="M760 ${groundY} Q980 154 1160 ${groundY} Z" fill="#C97D45" opacity="0.46"/>
      `;
    } else if (city.id === 'riverton') {
      backdrop = `
        <path d="M0 ${groundY} Q220 176 480 ${groundY} Z" fill="#3D7C7E" opacity="0.44"/>
        <path d="M640 ${groundY} Q920 172 1160 ${groundY} Z" fill="#326C70" opacity="0.45"/>
        <!-- Reflective river channel below street -->
        <rect x="0" y="${groundY + 22}" width="1160" height="32" fill="#2A757B" opacity="0.72"/>
        <path d="M120 ${groundY + 34} H280 M470 ${groundY + 38} H670 M840 ${groundY + 33} H1020" stroke="#FAD07A" stroke-width="2.5" stroke-linecap="round" opacity="0.52"/>
      `;
    } else {
      backdrop = `
        <polygon points="0,${groundY} 170,118 350,${groundY}" fill="#5B487E" opacity="0.56"/>
        <polygon points="240,${groundY} 480,98 730,${groundY}" fill="#4A396B" opacity="0.52"/>
        <polygon points="640,${groundY} 910,114 1160,${groundY}" fill="#5E4A82" opacity="0.56"/>
        <circle cx="140" cy="48" r="2.2" fill="#FFF4D2" opacity="0.78"/>
        <circle cx="310" cy="34" r="2.6" fill="#FFF4D2" opacity="0.82"/>
        <circle cx="960" cy="42" r="2.4" fill="#FFF4D2" opacity="0.8"/>
        <circle cx="1045" cy="64" r="2" fill="#FFF4D2" opacity="0.72"/>
      `;
    }

    const streetlamps = [34, 380, 740, 1118].map((lx) => `
      <g>
        <line x1="${lx}" y1="${groundY}" x2="${lx}" y2="${groundY - 46}" stroke="#4E3A2D" stroke-width="2.6"/>
        <circle cx="${lx}" cy="${groundY - 50}" r="11" fill="#FFE79A" opacity="0.34"/>
        <circle cx="${lx}" cy="${groundY - 50}" r="5" fill="#FFF5C4" stroke="#6E4726" stroke-width="1.2"/>
      </g>
    `).join('');

    const confetti = celebrate
      ? `<g class="confetti-layer">
          ${[
            [290, 62, '#F7C948'], [340, 42, '#E06843'], [415, 76, '#48A9A6'],
            [735, 58, '#F7C948'], [810, 40, '#E06843'], [870, 78, '#7A63A8']
          ].map(([cx, cy, col], i) => `
            <rect x="${cx}" y="${cy}" width="9" height="9" rx="2" fill="${col}" transform="rotate(${20 + i * 18} ${cx} ${cy})"/>
          `).join('')}
        </g>`
      : '';

    return `
      <svg viewBox="0 0 ${width} ${height}" class="skyline-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(city.name)} golden-hour skyline">
        <defs>
          <linearGradient id="sky-${city.id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E5A68"/>
            <stop offset="38%" stop-color="#3C7D81"/>
            <stop offset="74%" stop-color="#E39D5D"/>
            <stop offset="100%" stop-color="#F7C772"/>
          </linearGradient>
          <radialGradient id="sunGlow-${city.id}" cx="0.5" cy="0.72" r="0.45">
            <stop offset="0%" stop-color="#FFF7D1" stop-opacity="0.92"/>
            <stop offset="35%" stop-color="#FFD06E" stop-opacity="0.42"/>
            <stop offset="100%" stop-color="#FFD06E" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <rect width="${width}" height="${height}" rx="18" fill="url(#sky-${city.id})"/>
        <rect width="${width}" height="${groundY}" rx="18" fill="url(#sunGlow-${city.id})"/>
        <!-- Low glowing golden-hour sun -->
        <circle cx="580" cy="186" r="52" fill="#FFF2BF" opacity="0.88"/>
        <circle cx="580" cy="186" r="78" fill="#FFD16B" opacity="0.24"/>

        ${backdrop}
        ${confetti}

        <!-- Street & curb -->
        <rect x="0" y="${groundY}" width="${width}" height="${height - groundY}" fill="#6E635B"/>
        <rect x="0" y="${groundY}" width="${width}" height="6" fill="#C7A97C"/>
        <line x1="0" y1="${groundY + 18}" x2="${width}" y2="${groundY + 18}" stroke="#877B72" stroke-width="2" stroke-dasharray="24 18" opacity="0.5"/>

        ${streetlamps}
        ${showWonder ? drawWonder(city.id, wonderCx, groundY, celebrate) : ''}
        ${districtEls}
      </svg>
    `;
  }

  /**
   * Renders the unified 3-Wonder Master Architect panorama for the final screen.
   */
  function renderMasterPanoramaSvg() {
    const groundY = 232;
    return `
      <svg viewBox="0 0 1160 270" class="skyline-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Master Architect Panorama with all three City Wonders">
        <defs>
          <linearGradient id="masterSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1E5A68"/>
            <stop offset="40%" stop-color="#438083"/>
            <stop offset="76%" stop-color="#E59E5E"/>
            <stop offset="100%" stop-color="#F7C773"/>
          </linearGradient>
        </defs>
        <rect width="1160" height="270" rx="18" fill="url(#masterSky)"/>
        <circle cx="580" cy="180" r="64" fill="#FFF3C4" opacity="0.88"/>
        <circle cx="580" cy="180" r="102" fill="#FFD068" opacity="0.22"/>
        <rect x="0" y="${groundY}" width="1160" height="38" fill="#6E635B"/>
        <rect x="0" y="${groundY}" width="1160" height="6" fill="#C7A97C"/>
        <g transform="translate(0, 0) scale(0.86)" style="transform-origin: 200px 232px;">
          ${drawWonder('sunnyvale', 210, groundY, false)}
        </g>
        <g transform="translate(0, 0) scale(0.86)" style="transform-origin: 580px 232px;">
          ${drawWonder('riverton', 580, groundY, true)}
        </g>
        <g transform="translate(0, 0) scale(0.86)" style="transform-origin: 960px 232px;">
          ${drawWonder('mountview', 960, groundY, false)}
        </g>
      </svg>
    `;
  }

  return {
    getIcon,
    renderWorldMapSvg,
    renderSkylineSvg,
    renderMasterPanoramaSvg
  };
});
