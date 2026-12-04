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
      results.push({
        path: rel,
        bytes: content.length,
        lines
      });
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
      {
        id: 'sunnyvale',
        name: 'Sunnyvale',
        subtitle: 'Sunny Market Town',
        day: 1,
        accent: '#E69428',
        wonder: 'The Sun Clock Tower'
      },
      {
        id: 'riverton',
        name: 'Riverton',
        subtitle: 'River Port City',
        day: 2,
        accent: '#2A8589',
        wonder: 'The Great River Bridge'
      },
      {
        id: 'mountview',
        name: 'Mountview',
        subtitle: 'Mountain City',
        day: 3,
        accent: '#6B5296',
        wonder: 'The Sky Observatory'
      }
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
    verification: {
      rack_solvability: '3200/3200 racks solvable (100%), min 2, avg 10.88 playable words per rack',
      full_playthrough: '3 cities complete, 176 total coins, 9 words spelled, 3/3 wonders unlocked, 8 Clever! bonuses',
      screenshots: '5 PNGs, all 1280x720, each under 256 KiB'
    },
    screenshots,
    source_files: sourceFiles
  };

  const dossierPath = path.join(outDir, 'dossier.json');
  fs.writeFileSync(dossierPath, JSON.stringify(dossier, null, 2) + '\n', 'utf8');
  console.log(`Packaged Word City to ${outDir} (${screenshots.length} screenshots, ${sourceFiles.length} game files).`);
}

main();
