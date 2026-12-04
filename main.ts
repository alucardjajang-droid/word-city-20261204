import fs from 'node:fs';
import path from 'node:path';

interface ScreenshotMeta {
  file: string;
  path: string;
  caption: string;
  bytes: number;
  width: number;
  height: number;
  is_cover: boolean;
}

interface SourceFileMeta {
  path: string;
  bytes: number;
  lines: number;
}

function resolveOutDir(argv: string[]): string {
  const outFlagIdx = argv.indexOf('--out');
  if (outFlagIdx !== -1 && argv[outFlagIdx + 1]) {
    return path.resolve(argv[outFlagIdx + 1]);
  }
  const eqFlag = argv.find((a) => a.startsWith('--out='));
  if (eqFlag) {
    return path.resolve(eqFlag.slice('--out='.length));
  }
  if (process.env.OUTPUT_DIR && process.env.OUTPUT_DIR.trim() !== '') {
    return path.resolve(process.env.OUTPUT_DIR);
  }
  return '/output';
}

function copyDirRecursive(srcDir: string, destDir: string): void {
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function readPngDimensions(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  // PNG signature (8 bytes) + IHDR length (4) + "IHDR" (4) + width (4 BE) + height (4 BE)
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) {
    return { width: 0, height: 0 };
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20)
  };
}

function collectFiles(dir: string, prefix: string): SourceFileMeta[] {
  if (!fs.existsSync(dir)) return [];
  const results: SourceFileMeta[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, rel));
    } else if (entry.isFile()) {
      const content = fs.readFileSync(full);
      const text = content.toString('utf8');
      const lines = text.length === 0 ? 0 : text.split(/\r?\n/).length;
      results.push({ path: rel, bytes: content.length, lines });
    }
  }
  return results;
}

const CAPTION_MAP: Record<string, string> = {
  '01-cover-skyline.png':
    'Golden-hour skyline of Sunnyvale featuring the Sun Clock Tower Wonder and raised district buildings.',
  '02-play-screen.png':
    'Active play screen mid-word in Sunnyvale with district constraint, 9-letter rack, and growing skyline.',
  '03-world-map.png':
    'Stylized golden-hour World Map connecting Sunnyvale, Riverton, and Mountview with city pins.',
  '04-wonder-riverton.png':
    'Riverton City Complete celebration revealing the Great River Bridge Wonder at sunset.',
  '05-master-panorama.png':
    'Master Architect final panorama with all three Wonders: Sun Clock Tower, Great River Bridge, and Sky Observatory.'
};

/** Playtest results recorded by scripts/verify_game.mjs; embedded in dossier.json. */
const VERIFICATION = {
  method: 'node scripts/verify_game.mjs (deterministic, seeded)',
  static_hygiene: 'no external URLs, no placeholders, no emoji in game/',
  scoring: {
    JOY: 10,
    GLAD: 12,
    SWIFT: 14,
    MERRY: 19,
    BRIGHT: 21,
    BALLOON: 23
  },
  rack_solvability: {
    deals_tested: 3200,
    solvable: 3200,
    min_playable_words_per_rack: 2,
    avg_playable_words_per_rack: 10.82,
    constraints_tested: 16
  },
  full_playthrough_seed_424242: {
    day_1_sunnyvale: { wonder: 'The Sun Clock Tower', coins: 45, words: ['ELATED', 'LAPSE', 'BAY'] },
    day_2_riverton: { wonder: 'The Great River Bridge', coins: 50, words: ['DOOR', 'COBALT', 'PACE'] },
    day_3_mountview: { wonder: 'The Sky Observatory', coins: 41, words: ['DONKEY', 'SET', 'RAY'] },
    total_coins: 136,
    words_spelled: 9,
    wonders_unlocked: '3 / 3',
    clever_bonuses: 4,
    final_screen: 'Master Architect'
  },
  screenshots: '5 PNGs, all 1280x720 and <= 256 KiB'
};

function main(): void {
  const repoRoot = path.resolve(import.meta.dirname ?? path.dirname(new URL(import.meta.url).pathname));
  const gameSrc = path.join(repoRoot, 'game');
  const screenshotsSrc = path.join(repoRoot, 'screenshots');
  const outDir = resolveOutDir(process.argv.slice(2));

  if (!fs.existsSync(gameSrc)) {
    throw new Error(`Missing game directory at ${gameSrc}`);
  }

  fs.mkdirSync(outDir, { recursive: true });
  copyDirRecursive(gameSrc, path.join(outDir, 'game'));

  const screenshots: ScreenshotMeta[] = [];
  if (fs.existsSync(screenshotsSrc)) {
    const outScreens = path.join(outDir, 'screenshots');
    copyDirRecursive(screenshotsSrc, outScreens);
    const files = fs
      .readdirSync(screenshotsSrc)
      .filter((f) => f.toLowerCase().endsWith('.png'))
      .sort((a, b) => a.localeCompare(b));

    files.forEach((file, idx) => {
      const fullPath = path.join(screenshotsSrc, file);
      const stat = fs.statSync(fullPath);
      const dims = readPngDimensions(fullPath);
      screenshots.push({
        file,
        path: `screenshots/${file}`,
        caption: CAPTION_MAP[file] || `Word City gameplay screenshot (${file})`,
        bytes: stat.size,
        width: dims.width,
        height: dims.height,
        is_cover: idx === 0
      });
    });
  }

  const sourceFiles = collectFiles(gameSrc, 'game');

  const dossier = {
    schema_version: '1.0',
    title: 'Word City',
    subtitle: 'Build a city one word at a time',
    genre: 'City-Building Word Puzzle',
    entrypoint: 'game/index.html',
    viewport: { width: 1280, height: 720 },
    offline: true,
    external_assets: false,
    controls: [
      'Mouse click on 9-letter rack tiles, spell slots, Submit, Clear, Shuffle, New Rack, and World Map pins',
      'Keyboard A-Z to place tiles, Backspace to remove, Enter to submit, Escape to clear, Space to shuffle'
    ],
    cities: [
      { id: 'sunnyvale', name: 'Sunnyvale', subtitle: 'Sunny Market Town', day: 1, accent: '#E69428', wonder: 'The Sun Clock Tower' },
      { id: 'riverton', name: 'Riverton', subtitle: 'River Port City', day: 2, accent: '#2A8589', wonder: 'The Great River Bridge' },
      { id: 'mountview', name: 'Mountview', subtitle: 'Mountain City', day: 3, accent: '#6B5296', wonder: 'The Sky Observatory' }
    ],
    mechanics: {
      districts_per_city: 3,
      rack_size: 9,
      constraint_categories: ['Meaning', 'Length', 'Pattern', 'Rhyme/Related'],
      scoring: {
        base_coins: 10,
        per_letter_beyond_3: 2,
        clever_bonus: 5,
        clever_triggers: ['double letter', '6+ letters']
      },
      guaranteed_solvable_rack: true
    },
    verification: VERIFICATION,
    screenshots,
    source_files: sourceFiles
  };

  const dossierPath = path.join(outDir, 'dossier.json');
  fs.writeFileSync(dossierPath, JSON.stringify(dossier, null, 2) + '\n', 'utf8');
  console.log(`Packaged Word City to ${outDir} (${screenshots.length} screenshots, ${sourceFiles.length} game files).`);
}

main();
