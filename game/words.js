(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.WordCityEngine = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /**
   * Deterministic Mulberry32 PRNG for reproducible testing and rack dealing.
   * @param {number} seed
   * @returns {function(): number}
   */
  function createRng(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Semantic and category word sets (uppercase A-Z, length 3-9).
  const SETS = {
    means_happy: new Set([
      'GLAD', 'JOY', 'JOYFUL', 'MERRY', 'CHEER', 'CHEERY', 'GAY', 'GLEE', 'GLEEFUL',
      'HAPPY', 'JOLLY', 'BLISS', 'BLISSFUL', 'ELATED', 'BRIGHT', 'SUNNY', 'SMILE',
      'SMILING', 'LAUGH', 'DELIGHT', 'UPBEAT', 'PERKY', 'LIVELY', 'HEARTY', 'BUOYANT',
      'JOVIAL', 'MIRTH', 'PEPPY', 'WARM', 'BEAM', 'BEAMING', 'CHIPPER', 'BLITHE',
      'CONTENT', 'PLEASED', 'THRILL', 'THRILLED', 'RADIANT', 'FESTIVE', 'GAYLY'
    ]),
    means_fast: new Set([
      'FAST', 'QUICK', 'SWIFT', 'RAPID', 'SPEED', 'SPEEDY', 'BRISK', 'FLEET', 'HASTE',
      'HASTY', 'NIMBLE', 'AGILE', 'DASH', 'RUSH', 'ZOOM', 'ZIP', 'ZIPPY', 'SNAPPY',
      'SPRY', 'BOLT', 'DART', 'RACE', 'SPRINT', 'GALLOP', 'HURRY', 'PROMPT', 'EXPRESS',
      'SOON', 'FLASH', 'STREAK', 'PACE', 'FLY', 'FLYING', 'SOAR', 'CHOP', 'CRISP',
      'SUDDEN', 'VIVID', 'WHIZ', 'BLITZ', 'ACTIVE', 'SHARP', 'KEEN'
    ]),
    means_big: new Set([
      'BIG', 'LARGE', 'HUGE', 'GIANT', 'VAST', 'GREAT', 'GRAND', 'MEGA', 'BROAD',
      'WIDE', 'TALL', 'HIGH', 'DEEP', 'BULK', 'BULKY', 'HEFTY', 'STOUT', 'MASSIVE',
      'MIGHTY', 'GRANDLY', 'JUMBO', 'COLOSSAL', 'IMMENSE', 'MAMMOTH', 'TITAN', 'SUPER',
      'MAJOR', 'PLUMP', 'THICK', 'HEAVY', 'TOWERING', 'AMP', 'AMPLE', 'LOFTY',
      'NOBLE', 'EPIC', 'WHALE', 'GIANTLY', 'FULL', 'ROOMY'
    ]),
    means_bright: new Set([
      'BRIGHT', 'SHINY', 'SHINE', 'SHINING', 'GLOW', 'GLOWING', 'LIGHT', 'SUNNY',
      'SOLAR', 'CLEAR', 'VIVID', 'RADIANT', 'BEAM', 'BEAMING', 'GLEAM', 'GLINT',
      'FLASH', 'SPARK', 'SPARKLE', 'DAZZLE', 'BLAZE', 'FLAME', 'LIT', 'GOLD',
      'GOLDEN', 'AMBER', 'WHITE', 'CRISP', 'LUCID', 'STAR', 'STARRY', 'LUMEN',
      'BRILLIANT', 'LUMINOUS', 'GLOSS', 'GLOSSY', 'NEON', 'PEARL', 'SILVER', 'GLITTER',
      'AURA', 'RAY', 'RAYS', 'WARM', 'DAYLIT'
    ]),
    means_calm: new Set([
      'CALM', 'QUIET', 'STILL', 'PEACE', 'PEACEFUL', 'SERENE', 'GENTLE', 'MILD',
      'SOFT', 'MEEK', 'COOL', 'HUSH', 'HUSHED', 'MUTE', 'PLACID', 'TRANQUIL',
      'SOOTHE', 'REST', 'RESTFUL', 'EASE', 'EASY', 'CHILL', 'TAME', 'STEADY',
      'SMOOTH', 'LEVEL', 'EVEN', 'BALM', 'BALMY', 'MELLOW', 'ZEN', 'LULL',
      'SLEEP', 'SILENT', 'TAMED', 'POISE', 'POISED', 'WARMTH', 'COZY', 'SNUG'
    ]),
    rhymes_day: new Set([
      'DAY', 'BAY', 'GAY', 'HAY', 'JAY', 'LAY', 'MAY', 'NAY', 'PAY', 'RAY', 'SAY',
      'WAY', 'CLAY', 'GRAY', 'GREY', 'PLAY', 'PRAY', 'SLAY', 'STAY', 'SWAY', 'TRAY',
      'AWAY', 'OBEY', 'THEY', 'HEY', 'PREY', 'WHEY', 'SPRAY', 'STRAY', 'DELAY',
      'RELAY', 'REPAY', 'DECAY', 'ESSAY', 'ARRAY', 'TODAY', 'HOLIDAY', 'DISPLAY',
      'RUNWAY', 'HIGHWAY', 'MIDDAY', 'SUNDAY', 'MONDAY', 'FRIDAY', 'BIRTHDAY',
      'DOORWAY', 'GATEWAY', 'PATHWAY', 'SUBWAY', 'ALWAY', 'ALLAY', 'ASSAY', 'BELAY',
      'DRAY', 'FRAY', 'OKAY', 'SPLAY', 'XRAY'
    ]),
    category_colour: new Set([
      'RED', 'BLUE', 'GREEN', 'GOLD', 'PINK', 'GRAY', 'GREY', 'TEAL', 'CYAN',
      'LIME', 'MINT', 'SAGE', 'OLIVE', 'PLUM', 'ROSE', 'RUBY', 'JADE', 'NAVY',
      'AQUA', 'AMBER', 'CORAL', 'PEACH', 'CREAM', 'IVORY', 'EBONY', 'BLACK',
      'WHITE', 'BROWN', 'TAN', 'BEIGE', 'BUFF', 'RUST', 'OCHRE', 'SIENNA',
      'UMBER', 'MAUVE', 'LILAC', 'VIOLET', 'INDIGO', 'AZURE', 'COBALT', 'SILVER',
      'BRONZE', 'COPPER', 'YELLOW', 'ORANGE', 'PURPLE', 'SCARLET', 'CRIMSON',
      'MAROON', 'MAGENTA', 'LAVENDER', 'LEMON', 'CHERRY', 'KHAKI', 'SLATE', 'SAND'
    ]),
    category_animal: new Set([
      'CAT', 'DOG', 'FOX', 'OWL', 'BEE', 'ANT', 'BAT', 'COW', 'PIG', 'HEN', 'RAM',
      'EWE', 'YAK', 'ELK', 'EMU', 'APE', 'CUB', 'PUP', 'COD', 'EEL', 'BUG', 'FLY',
      'BEAR', 'DEER', 'WOLF', 'LYNX', 'HARE', 'FROG', 'TOAD', 'DUCK', 'SWAN', 'DOVE',
      'CROW', 'HAWK', 'WREN', 'GULL', 'LARK', 'SEAL', 'CRAB', 'CLAM', 'MOTH', 'WASP',
      'GOAT', 'MULE', 'PONY', 'COLT', 'LAMB', 'LION', 'PUMA', 'MOLE', 'VOLE', 'NEWT',
      'LIZARD', 'TIGER', 'ZEBRA', 'HORSE', 'SHEEP', 'MOUSE', 'OTTER', 'PANDA', 'KOALA',
      'EAGLE', 'ROBIN', 'RAVEN', 'CRANE', 'HERON', 'STORK', 'FINCH', 'SHARK', 'WHALE',
      'SQUID', 'SNAIL', 'SNAKE', 'VIPER', 'COBRA', 'GECKO', 'CAMEL', 'LLAMA', 'MOOSE',
      'BISON', 'HYENA', 'LEMUR', 'SLOTH', 'HIPPO', 'RHINO', 'BADGER', 'BEAVER', 'FERRET',
      'RABBIT', 'MONKEY', 'DONKEY', 'FALCON', 'PARROT', 'TURTLE', 'SALMON', 'WALRUS',
      'ALPACA', 'COUGAR', 'JAGUAR', 'BOBCAT', 'GOPHER', 'MARMOT', 'PELICAN', 'PUFFIN'
    ]),
    category_food: new Set([
      'PIE', 'TEA', 'HAM', 'JAM', 'EGG', 'OAT', 'RYE', 'FIG', 'NUT', 'PEA', 'SOY',
      'YAM', 'COD', 'BUN', 'ROLL', 'CAKE', 'TART', 'LOAF', 'SOUP', 'STEW', 'RICE',
      'CORN', 'BEAN', 'PEAS', 'KALE', 'LEEK', 'BEET', 'PLUM', 'PEAR', 'LIME', 'KIWI',
      'DATE', 'MILK', 'CURD', 'WHEY', 'BRIE', 'FUDGE', 'MINT', 'SALT', 'HERB', 'MEAT',
      'BEEF', 'PORK', 'LAMB', 'DUCK', 'FISH', 'TUNA', 'CRAB', 'CLAM', 'TACO', 'WRAP',
      'BREAD', 'TOAST', 'BAGEL', 'SCONE', 'DONUT', 'PIZZA', 'PASTA', 'SALAD', 'APPLE',
      'GRAPE', 'MELON', 'MANGO', 'PEACH', 'BERRY', 'LEMON', 'OLIVE', 'ONION', 'CHILI',
      'CURRY', 'BROTH', 'GRAVY', 'CREAM', 'HONEY', 'SYRUP', 'SUGAR', 'CANDY', 'COCOA',
      'ROAST', 'STEAK', 'BACON', 'SUSHI', 'RAMEN', 'CREPE', 'WAFFLE', 'MUFFIN', 'COOKIE',
      'CHEESE', 'BUTTER', 'YOGURT', 'NOODLE', 'CARROT', 'POTATO', 'TOMATO', 'PEPPER',
      'ORANGE', 'BANANA', 'CHERRY', 'ALMOND', 'WALNUT', 'PEANUT', 'PICKLE', 'PRETZEL'
    ])
  };

  // Extra general common English words (lengths 3-9) covering double letters,
  // S-starts, E-ends, ING substrings, and 4/5/6-letter builders.
  const EXTRA_WORDS = [
    'ABLE', 'ACID', 'ACORN', 'ACRE', 'ACTED', 'ACTOR', 'ADDED', 'ADMIT', 'ADOPT', 'ADULT',
    'AFTER', 'AGAIN', 'AGENT', 'AGREE', 'AHEAD', 'AISLE', 'ALARM', 'ALBUM', 'ALERT', 'ALIEN',
    'ALIGN', 'ALIKE', 'ALIVE', 'ALLEY', 'ALLOW', 'ALLOY', 'ALONE', 'ALONG', 'ALPHA', 'ALTAR',
    'ALTER', 'AMAZE', 'AMEND', 'AMONG', 'ANCHOR', 'ANGEL', 'ANGER', 'ANGLE', 'ANGRY', 'ANKLE',
    'ANNEX', 'APART', 'APPLY', 'APRON', 'ARBOR', 'ARCH', 'ARENA', 'ARGUE', 'ARISE', 'ARMOR',
    'AROMA', 'ARROW', 'ASSET', 'ATLAS', 'ATTIC', 'AUDIO', 'AUDIT', 'AUNT', 'AVAIL', 'AVOID',
    'AWAIT', 'AWAKE', 'AWARD', 'AWARE', 'AWFUL', 'AXIS', 'BABY', 'BACK', 'BADGE', 'BAKER',
    'BALL', 'BALLAD', 'BALLET', 'BALLOON', 'BAMBOO', 'BAND', 'BANK', 'BANNER', 'BARN', 'BARREL',
    'BASE', 'BASIL', 'BASIN', 'BASIS', 'BASKET', 'BATH', 'BEACH', 'BEAD', 'BEAK', 'BEARD',
    'BEAST', 'BEAT', 'BEAUTY', 'BECK', 'BELL', 'BELOW', 'BELT', 'BENCH', 'BEND', 'BESIDE',
    'BEST', 'BETTER', 'BEYOND', 'BIBLE', 'BIKE', 'BILL', 'BIND', 'BIRD', 'BIRTH', 'BITE',
    'BLADE', 'BLAME', 'BLANK', 'BLAST', 'BLEND', 'BLESS', 'BLIND', 'BLINK', 'BLOCK', 'BLOOM',
    'BLOWN', 'BLUES', 'BLUFF', 'BLUNT', 'BLUSH', 'BOARD', 'BOAST', 'BOAT', 'BODY', 'BOIL',
    'BOLD', 'BOND', 'BONE', 'BOOK', 'BOOM', 'BOOST', 'BOOTH', 'BOOT', 'BORDER', 'BORN',
    'BOSS', 'BOTH', 'BOTTLE', 'BOTTOM', 'BOUGH', 'BOUND', 'BOWL', 'BOXES', 'BRACE', 'BRAID',
    'BRAIN', 'BRAKE', 'BRANCH', 'BRAND', 'BRASS', 'BRAVE', 'BRAVO', 'BREAK', 'BREED', 'BREEZE',
    'BRICK', 'BRIDE', 'BRIDGE', 'BRIEF', 'BRING', 'BROKE', 'BROOK', 'BROOM', 'BRUSH', 'BUBBLE',
    'BUCKET', 'BUDDY', 'BUILD', 'BUILDER', 'BUILDING', 'BUILT', 'BUMP', 'BUNCH', 'BUNDLE',
    'BUNK', 'BUOY', 'BURN', 'BURST', 'BUSH', 'BUSY', 'BUTTON', 'BUYER', 'CABIN', 'CABLE',
    'CAFE', 'CAGE', 'CALL', 'CALLING', 'CALMLY', 'CAMP', 'CANAL', 'CANDLE', 'CANE', 'CANYON',
    'CAPE', 'CARD', 'CARE', 'CARGO', 'CARING', 'CARPET', 'CARRY', 'CART', 'CARVE', 'CASE',
    'CASH', 'CAST', 'CASTLE', 'CATCH', 'CAUSE', 'CAVE', 'CEASE', 'CEDAR', 'CELL', 'CENTER',
    'CHAIN', 'CHAIR', 'CHALK', 'CHAMP', 'CHANCE', 'CHANGE', 'CHAPEL', 'CHARM', 'CHART', 'CHASE',
    'CHEAP', 'CHECK', 'CHEEK', 'CHEF', 'CHEST', 'CHIEF', 'CHILD', 'CHIME', 'CHIN', 'CHOICE',
    'CHOIR', 'CHOOSE', 'CHORD', 'CHORE', 'CHOSEN', 'CIDER', 'CIRCLE', 'CITRUS', 'CITY', 'CIVIC',
    'CIVIL', 'CLAIM', 'CLAMP', 'CLANG', 'CLAP', 'CLASH', 'CLASP', 'CLASS', 'CLEAN', 'CLERK',
    'CLICK', 'CLIFF', 'CLIMB', 'CLING', 'CLIP', 'CLOCK', 'CLOSE', 'CLOTH', 'CLOUD', 'CLOVER',
    'CLOWN', 'CLUB', 'CLUE', 'COACH', 'COAL', 'COAST', 'COAT', 'COFFEE', 'COIL', 'COIN',
    'COLD', 'COLLAR', 'COLOR', 'COMET', 'COMIC', 'COMMON', 'CONE', 'COOK', 'COOLER', 'COPY',
    'CORD', 'CORE', 'CORK', 'CORNER', 'COST', 'COTTAGE', 'COTTON', 'COUCH', 'COUGH', 'COULD',
    'COUNT', 'COURT', 'COVER', 'COZY', 'CRAFT', 'CRANE', 'CRANK', 'CRASH', 'CRATE', 'CRAVE',
    'CRAWL', 'CRAZE', 'CREAK', 'CREATE', 'CREEK', 'CREEP', 'CREST', 'CREW', 'CRISP', 'CROSS',
    'CROWD', 'CROWN', 'CRUDE', 'CRUMB', 'CRUSH', 'CRUST', 'CUBE', 'CURE', 'CURL', 'CURVE',
    'CYCLE', 'DAILY', 'DAIRY', 'DAISY', 'DANCE', 'DANDY', 'DARE', 'DARK', 'DATA', 'DAWN',
    'DEAL', 'DEAN', 'DEAR', 'DECK', 'DEED', 'DEEM', 'DEFEND', 'DEGREE', 'DELTA', 'DENIM',
    'DENSE', 'DEPOT', 'DEPTH', 'DESK', 'DETAIL', 'DIARY', 'DICE', 'DINER', 'DINING', 'DINNER',
    'DIRECT', 'DIRT', 'DISH', 'DISK', 'DIVE', 'DOCK', 'DOLLAR', 'DOME', 'DONE', 'DOOR',
    'DOSE', 'DOUBLE', 'DOUBT', 'DOUGH', 'DOWN', 'DOZEN', 'DRAFT', 'DRAG', 'DRAIN', 'DRAMA',
    'DRANK', 'DRAPE', 'DRAW', 'DRAWER', 'DREAM', 'DRESS', 'DRIED', 'DRIFT', 'DRILL', 'DRINK',
    'DRIVE', 'DRONE', 'DROP', 'DROVE', 'DRUM', 'DRYER', 'DUAL', 'DUKE', 'DULL', 'DUNE',
    'DUSK', 'DUST', 'DUTY', 'DWELL', 'EACH', 'EAGER', 'EARL', 'EARLY', 'EARN', 'EARTH',
    'EAST', 'ECHO', 'EDGE', 'EDIT', 'ELBOW', 'ELDER', 'ELECT', 'ELITE', 'EMBER', 'EMERGE',
    'EMPIRE', 'EMPTY', 'ENABLE', 'ENDED', 'ENDING', 'ENEMY', 'ENERGY', 'ENGINE', 'ENJOY',
    'ENTER', 'ENTRY', 'EQUAL', 'EQUIP', 'ERASE', 'ERROR', 'ESCAPE', 'ESTATE', 'EVEN', 'EVENT',
    'EVERY', 'EXACT', 'EXAM', 'EXCEL', 'EXIST', 'EXIT', 'EXPAND', 'EXPECT', 'EXPERT', 'EXPORT',
    'EXTEND', 'EXTRA', 'FABLE', 'FACE', 'FACT', 'FADE', 'FAIL', 'FAINT', 'FAIR', 'FAIRY',
    'FAITH', 'FALL', 'FALSE', 'FAME', 'FAMILY', 'FANCY', 'FANG', 'FARM', 'FASHION', 'FAULT',
    'FAVOR', 'FEAST', 'FEEL', 'FELLOW', 'FENCE', 'FERRY', 'FEVER', 'FIBER', 'FIELD', 'FIERCE',
    'FIFTH', 'FIFTY', 'FIGHT', 'FILE', 'FILL', 'FILM', 'FILTER', 'FINAL', 'FIND', 'FINE',
    'FINGER', 'FINISH', 'FIRE', 'FIRM', 'FIRST', 'FIT', 'FIVE', 'FIXED', 'FLAG', 'FLAIR',
    'FLAKE', 'FLANK', 'FLAP', 'FLARE', 'FLAT', 'FLAVOR', 'FLAW', 'FLEECE', 'FLESH', 'FLICK',
    'FLIGHT', 'FLING', 'FLINT', 'FLIP', 'FLOAT', 'FLOCK', 'FLOOD', 'FLOOR', 'FLORA', 'FLOUR',
    'FLOW', 'FLOWER', 'FLUID', 'FLUKE', 'FLUTE', 'FOAM', 'FOCUS', 'FOGGY', 'FOLD', 'FOLK',
    'FOLLOW', 'FOND', 'FONT', 'FOOT', 'FORCE', 'FORD', 'FOREST', 'FORGE', 'FORK', 'FORM',
    'FORMAL', 'FORT', 'FORTH', 'FORTY', 'FORUM', 'FOSSIL', 'FOSTER', 'FOUND', 'FOUR', 'FOWL',
    'FRAME', 'FRANK', 'FREE', 'FREEZE', 'FRESH', 'FRIEND', 'FRILL', 'FRINGE', 'FRONT', 'FROST',
    'FROWN', 'FROZE', 'FRUIT', 'FUEL', 'FULLY', 'FUME', 'FUND', 'FUNNY', 'FURRY', 'FUSE',
    'FUTURE', 'FUZZY', 'GABLE', 'GAIN', 'GALA', 'GALAXY', 'GALE', 'GAME', 'GANG', 'GARAGE',
    'GARDEN', 'GARLIC', 'GARNET', 'GATE', 'GATHER', 'GAUGE', 'GAZE', 'GEAR', 'GEM', 'GENE',
    'GENIUS', 'GENRE', 'GHOST', 'GIFT', 'GILD', 'GINGER', 'GIRL', 'GIVE', 'GIVEN', 'GLADE',
    'GLANCE', 'GLARE', 'GLASS', 'GLAZE', 'GLIDE', 'GLOBE', 'GLOOM', 'GLORY', 'GLOVE', 'GOAL',
    'GOOD', 'GOODS', 'GOOSE', 'GORGE', 'GOSPEL', 'GRAB', 'GRACE', 'GRADE', 'GRAIN', 'GRANT',
    'GRAPH', 'GRASP', 'GRASS', 'GRATE', 'GRAVE', 'GRAZE', 'GREED', 'GREET', 'GRIEF', 'GRILL',
    'GRIN', 'GRIND', 'GRIP', 'GRIT', 'GROAN', 'GROOM', 'GROOVE', 'GROUND', 'GROUP', 'GROVE',
    'GROW', 'GROWN', 'GUARD', 'GUESS', 'GUEST', 'GUIDE', 'GUILD', 'GUILT', 'GUITAR', 'GULF',
    'GUSTO', 'GUTTER', 'HABIT', 'HALL', 'HALT', 'HAMMER', 'HAND', 'HANDLE', 'HANDY', 'HANG',
    'HAPPEN', 'HARBOR', 'HARD', 'HARDY', 'HARM', 'HARP', 'HARSH', 'HARVEST', 'HATCH', 'HAVE',
    'HAVEN', 'HAZE', 'HAZY', 'HEAD', 'HEAL', 'HEALTH', 'HEAP', 'HEAR', 'HEART', 'HEAT',
    'HEAVEN', 'HEDGE', 'HEED', 'HEEL', 'HEIGHT', 'HEIR', 'HELM', 'HELMET', 'HELP', 'HERO',
    'HEROIC', 'HIDDEN', 'HIDE', 'HILL', 'HINGE', 'HINT', 'HIRE', 'HISS', 'HIVE', 'HOBBY',
    'HOLD', 'HOLE', 'HOLLOW', 'HOME', 'HOMELY', 'HONEST', 'HOOD', 'HOOK', 'HOOP', 'HOPE',
    'HORIZON', 'HORN', 'HOST', 'HOTEL', 'HOUR', 'HOUSE', 'HOVER', 'HOWL', 'HUGE', 'HULL',
    'HUMAN', 'HUMBLE', 'HUMID', 'HUMOR', 'HUNDRED', 'HUNT', 'HURDLE', 'HURL', 'HURT', 'HUT',
    'HYMN', 'ICON', 'IDEA', 'IDEAL', 'IDLE', 'IDOL', 'IGLOO', 'IMAGE', 'IMPACT', 'IMPORT',
    'IMPLY', 'INCH', 'INCOME', 'INDEED', 'INDEX', 'INDOOR', 'INFANT', 'INFORM', 'INK', 'INLET',
    'INNER', 'INPUT', 'INSECT', 'INSIDE', 'INSIST', 'INTACT', 'INTENT', 'INTO', 'INVEST',
    'INVITE', 'IRON', 'ISLAND', 'ISLE', 'ISSUE', 'ITEM', 'JACKET', 'JAZZ', 'JEANS', 'JELLY',
    'JETTY', 'JEWEL', 'JIGSAW', 'JOB', 'JOIN', 'JOINT', 'JOKE', 'JOURNAL', 'JOURNEY', 'JUDGE',
    'JUICE', 'JUICY', 'JUMP', 'JUNE', 'JUNGLE', 'JUNIOR', 'JUST', 'KEEP', 'KEEPER', 'KEG',
    'KELP', 'KENNEL', 'KEPT', 'KERNEL', 'KETTLE', 'KEY', 'KICK', 'KID', 'KIND', 'KINDLE',
    'KING', 'KISS', 'KITE', 'KITTEN', 'KNACK', 'KNEAD', 'KNEE', 'KNEEL', 'KNIFE', 'KNIGHT',
    'KNIT', 'KNOB', 'KNOCK', 'KNOT', 'KNOW', 'KNOWN', 'LABEL', 'LABOR', 'LACE', 'LACK',
    'LADDER', 'LADY', 'LAGOON', 'LAKE', 'LAMP', 'LANCE', 'LAND', 'LANE', 'LANTERN', 'LAPEL',
    'LAPSE', 'LARDER', 'LASER', 'LASSO', 'LAST', 'LATE', 'LATHE', 'LATTER', 'LAUNCH', 'LAVA',
    'LAWN', 'LAYER', 'LEAD', 'LEADER', 'LEAF', 'LEAFY', 'LEAGUE', 'LEAK', 'LEAN', 'LEAP',
    'LEARN', 'LEASE', 'LEAST', 'LEDGE', 'LEFT', 'LEGAL', 'LEGEND', 'LEND', 'LENGTH', 'LENS',
    'LESS', 'LESSON', 'LETTER', 'LIBERTY', 'LIFE', 'LIFT', 'LIKE', 'LILY', 'LIMB', 'LIMIT',
    'LINE', 'LINEN', 'LINGER', 'LINK', 'LINT', 'LIP', 'LIQUID', 'LIST', 'LISTEN', 'LITER',
    'LITTLE', 'LIVE', 'LIVING', 'LOAD', 'LOAN', 'LOBBY', 'LOCAL', 'LOCK', 'LOCKET', 'LODGE',
    'LOFT', 'LOG', 'LOGIC', 'LONE', 'LONELY', 'LONG', 'LOOK', 'LOOM', 'LOOP', 'LOOSE',
    'LORD', 'LORE', 'LOSE', 'LOSS', 'LOST', 'LOTION', 'LOTUS', 'LOUD', 'LOUNGE', 'LOVE',
    'LOVELY', 'LOVER', 'LOWER', 'LOYAL', 'LUCK', 'LUCKY', 'LUGGAGE', 'LUMBER', 'LUMP', 'LUNAR',
    'LUNCH', 'LUNG', 'LURE', 'LUSH', 'LUSTER', 'LUTE', 'LUXURY', 'LYRIC', 'MACAW', 'MACE',
    'MACRO', 'MADE', 'MAGIC', 'MAGNET', 'MAID', 'MAIL', 'MAIN', 'MAKE', 'MAKER', 'MAKING',
    'MALL', 'MALT', 'MANAGE', 'MANE', 'MANOR', 'MANTEL', 'MANUAL', 'MAPLE', 'MARBLE', 'MARCH',
    'MARGIN', 'MARINE', 'MARK', 'MARKET', 'MARRY', 'MARSH', 'MASK', 'MASON', 'MASS', 'MAST',
    'MASTER', 'MATCH', 'MATE', 'MATTER', 'MATURE', 'MAXIM', 'MAYOR', 'MAZE', 'MEADOW', 'MEAL',
    'MEAN', 'MEANT', 'MEDAL', 'MEDIA', 'MEDIUM', 'MEET', 'MELODY', 'MELT', 'MEMBER', 'MEMORY',
    'MEND', 'MENTAL', 'MENU', 'MERCY', 'MERE', 'MERGE', 'MERIT', 'MESH', 'MESS', 'METAL',
    'METER', 'METHOD', 'MIDDLE', 'MIDST', 'MIGHT', 'MILE', 'MILL', 'MIMIC', 'MIND', 'MINE',
    'MINER', 'MINGLE', 'MINI', 'MINOR', 'MINUS', 'MINUTE', 'MIRROR', 'MIST', 'MISTY', 'MITTEN',
    'MIXER', 'MOAT', 'MOBILE', 'MODE', 'MODEL', 'MODERN', 'MODEST', 'MOIST', 'MOLD', 'MOMENT',
    'MONEY', 'MONK', 'MONTH', 'MOOD', 'MOON', 'MOOR', 'MORAL', 'MORE', 'MORNING', 'MORSEL',
    'MOSS', 'MOSSY', 'MOST', 'MOTEL', 'MOTHER', 'MOTION', 'MOTOR', 'MOTTO', 'MOUND', 'MOUNT',
    'MOUNTAIN', 'MOURN', 'MOUTH', 'MOVE', 'MOVER', 'MOVIE', 'MUCH', 'MUDDY', 'MUG', 'MURAL',
    'MUSIC', 'MUST', 'MYRRH', 'MYTH', 'NAIL', 'NAME', 'NAPKIN', 'NARROW', 'NATION', 'NATIVE',
    'NATURE', 'NEAR', 'NEARBY', 'NEAT', 'NECK', 'NEED', 'NEEDLE', 'NEIGH', 'NERVE', 'NEST',
    'NET', 'NEVER', 'NEWLY', 'NEWS', 'NEXT', 'NICE', 'NICHE', 'NICKEL', 'NIGHT', 'NINE',
    'NINTH', 'NOBLE', 'NOD', 'NOISE', 'NOISY', 'NOMAD', 'NONE', 'NOOK', 'NOON', 'NORM',
    'NORTH', 'NOSE', 'NOTE', 'NOTICE', 'NOUN', 'NOVEL', 'NUMBER', 'NURSE', 'NUTMEG', 'OAK',
    'OAR', 'OASIS', 'OATH', 'OBJECT', 'OCEAN', 'ODD', 'ODOR', 'OFFER', 'OFFICE', 'OFTEN',
    'OIL', 'OILY', 'OLDER', 'OMEN', 'ONCE', 'ONLY', 'ONTO', 'OPAL', 'OPEN', 'OPERA', 'OPTIC',
    'ORBIT', 'ORCHID', 'ORDER', 'ORGAN', 'ORIGIN', 'OTHER', 'OUNCE', 'OUR', 'OUT', 'OUTDO',
    'OUTER', 'OUTLET', 'OUTPUT', 'OVAL', 'OVEN', 'OVER', 'OWE', 'OWL', 'OWN', 'OWNER', 'OXEN',
    'OZONE', 'PACK', 'PACKET', 'PACT', 'PAD', 'PADDLE', 'PAGE', 'PAID', 'PAIL', 'PAIN',
    'PAINT', 'PAIR', 'PALACE', 'PALE', 'PALM', 'PAN', 'PANE', 'PANEL', 'PANIC', 'PANSY',
    'PAPER', 'PARADE', 'PARCEL', 'PARDON', 'PARENT', 'PARK', 'PARLOR', 'PART', 'PARTY', 'PASS',
    'PAST', 'PASTE', 'PATCH', 'PATH', 'PATIO', 'PATROL', 'PATRON', 'PAUSE', 'PAVE', 'PAVED',
    'PAW', 'PAWN', 'PEACE', 'PEAK', 'PEBBLE', 'PECAN', 'PECK', 'PEDAL', 'PEEK', 'PEEL',
    'PEER', 'PEN', 'PENCIL', 'PENNY', 'PEOPLE', 'PERCH', 'PERIL', 'PERIOD', 'PERK', 'PERMIT',
    'PERSON', 'PET', 'PETAL', 'PHASE', 'PHONE', 'PHOTO', 'PHRASE', 'PIANO', 'PICK', 'PICNIC',
    'PIECE', 'PIER', 'PIGEON', 'PIKE', 'PILE', 'PILLAR', 'PILLOW', 'PILOT', 'PIN', 'PINCH',
    'PINE', 'PING', 'PINT', 'PIONEER', 'PIPE', 'PISTON', 'PITCH', 'PIVOT', 'PIXEL', 'PLACE',
    'PLAIN', 'PLAN', 'PLANE', 'PLANET', 'PLANK', 'PLANT', 'PLATE', 'PLAZA', 'PLEAD', 'PLEAT',
    'PLEDGE', 'PLENTY', 'PLIERS', 'PLOT', 'PLOW', 'PLUCK', 'PLUG', 'PLUMB', 'PLUME', 'PLUNGE',
    'PLUS', 'PLUSH', 'POEM', 'POET', 'POETRY', 'POINT', 'POLE', 'POLICE', 'POLICY', 'POLISH',
    'POLITE', 'POLL', 'POND', 'POOL', 'POOR', 'POP', 'POPLAR', 'POPPY', 'PORCH', 'PORE',
    'PORT', 'PORTAL', 'POSE', 'POSH', 'POST', 'POSTER', 'POT', 'POTTER', 'POUCH', 'POUND',
    'POUR', 'POWDER', 'POWER', 'PRAISE', 'PRANK', 'PRAYER', 'PREFER', 'PRESS', 'PRETTY',
    'PRICE', 'PRIDE', 'PRIEST', 'PRIME', 'PRINCE', 'PRINT', 'PRIOR', 'PRISM', 'PRIZE', 'PROBE',
    'PROFIT', 'PROM', 'PRONE', 'PROOF', 'PROP', 'PROPER', 'PROSE', 'PROUD', 'PROVE', 'PROWL',
    'PRUNE', 'PUBLIC', 'PUDDLE', 'PUFF', 'PULL', 'PULP', 'PULSE', 'PUMP', 'PUNCH', 'PUPIL',
    'PUPPY', 'PURE', 'PURSE', 'PUSH', 'PUT', 'PUZZLE', 'PYLON', 'QUACK', 'QUAD', 'QUAIL',
    'QUAINT', 'QUAKE', 'QUART', 'QUARTZ', 'QUAY', 'QUEEN', 'QUELL', 'QUERY', 'QUEST', 'QUEUE',
    'QUILL', 'QUILT', 'QUIP', 'QUIRK', 'QUIT', 'QUITE', 'QUIVER', 'QUOTA', 'QUOTE', 'RACE',
    'RACK', 'RADAR', 'RADIO', 'RADISH', 'RAFT', 'RAGE', 'RAID', 'RAIL', 'RAIN', 'RAINY',
    'RAISE', 'RAKE', 'RALLY', 'RAMP', 'RANCH', 'RANGE', 'RANK', 'RARE', 'RASH', 'RATE',
    'RATIO', 'RATTLE', 'RAW', 'REACH', 'REACT', 'READ', 'READY', 'REAL', 'REALM', 'REAM',
    'REAP', 'REAR', 'REASON', 'REBEL', 'RECALL', 'RECENT', 'RECIPE', 'RECORD', 'REDEEM',
    'REED', 'REEF', 'REEL', 'REFER', 'REFINE', 'REFORM', 'REFUGE', 'REGAL', 'REGION', 'REIGN',
    'REIN', 'RELAX', 'RELIC', 'RELIEF', 'RELY', 'REMAIN', 'REMEDY', 'REMIND', 'REMOTE',
    'REMOVE', 'RENDER', 'RENEW', 'RENT', 'REPAIR', 'REPEAT', 'REPLY', 'REPORT', 'RESCUE',
    'RESIDE', 'RESIN', 'RESORT', 'RESULT', 'RETAIL', 'RETAIN', 'RETIRE', 'RETURN', 'REVEAL',
    'REVIEW', 'REWARD', 'RHYME', 'RHYTHM', 'RIB', 'RIBBON', 'RICH', 'RID', 'RIDDLE', 'RIDE',
    'RIDER', 'RIDGE', 'RIFLE', 'RIGHT', 'RIGID', 'RIM', 'RIND', 'RING', 'RINGING', 'RINSE',
    'RIOT', 'RIPE', 'RIPEN', 'RIPPLE', 'RISE', 'RISEN', 'RISING', 'RISK', 'RITE', 'RIVAL',
    'RIVER', 'RIVET', 'ROAD', 'ROAM', 'ROAR', 'ROBE', 'ROBOT', 'ROCK', 'ROCKET', 'ROCKY',
    'ROD', 'RODEO', 'ROGUE', 'ROLE', 'ROOF', 'ROOK', 'ROOM', 'ROOST', 'ROOT', 'ROPE',
    'ROSTER', 'ROTATE', 'ROTOR', 'ROUGH', 'ROUND', 'ROUTE', 'ROVE', 'ROVER', 'ROW', 'ROYAL',
    'RUB', 'RUBBER', 'RUDDER', 'RUDE', 'RUG', 'RUGGED', 'RUIN', 'RULE', 'RULER', 'RUMBLE',
    'RUMOR', 'RUN', 'RUNNER', 'RURAL', 'RUSH', 'RUSTIC', 'SABLE', 'SACK', 'SACRED', 'SAD',
    'SADDLE', 'SAFE', 'SAFETY', 'SAGA', 'SAIL', 'SAILOR', 'SAINT', 'SAKE', 'SALARY', 'SALE',
    'SALON', 'SALSA', 'SALUTE', 'SAME', 'SAMPLE', 'SANDAL', 'SANDY', 'SANE', 'SANG', 'SANK',
    'SAP', 'SASH', 'SATIN', 'SAUCE', 'SAUCER', 'SAUNA', 'SAVE', 'SAVOR', 'SAVORY', 'SAW',
    'SCALE', 'SCALP', 'SCAN', 'SCAR', 'SCARE', 'SCARF', 'SCENE', 'SCENT', 'SCHOOL', 'SCOOP',
    'SCOOT', 'SCOPE', 'SCORE', 'SCORN', 'SCOUT', 'SCOWL', 'SCRAP', 'SCREAM', 'SCREEN',
    'SCREW', 'SCRIBE', 'SCRIPT', 'SCROLL', 'SCRUB', 'SCUBA', 'SEAL', 'SEAM', 'SEARCH',
    'SEASON', 'SEAT', 'SECOND', 'SECRET', 'SECTOR', 'SECURE', 'SEED', 'SEEK', 'SEEM',
    'SEEN', 'SEIZE', 'SELECT', 'SELF', 'SELL', 'SELLER', 'SEND', 'SENIOR', 'SENSE', 'SENSOR',
    'SENT', 'SEQUEL', 'SERIES', 'SERMON', 'SERVE', 'SERVER', 'SET', 'SETTLE', 'SEVEN',
    'SEWER', 'SHACK', 'SHADE', 'SHADY', 'SHAFT', 'SHAKE', 'SHALL', 'SHAME', 'SHAPE', 'SHARE',
    'SHAVE', 'SHAWL', 'SHEAR', 'SHED', 'SHEEN', 'SHEER', 'SHEET', 'SHELF', 'SHELL', 'SHELTER',
    'SHIELD', 'SHIFT', 'SHINGLE', 'SHIP', 'SHIRT', 'SHOCK', 'SHOE', 'SHONE', 'SHOOK', 'SHOOT',
    'SHOP', 'SHORE', 'SHORT', 'SHOT', 'SHOULD', 'SHOUT', 'SHOVE', 'SHOVEL', 'SHOW', 'SHOWER',
    'SHOWN', 'SHRED', 'SHREW', 'SHRUB', 'SHRUG', 'SHUCK', 'SHUN', 'SHUNT', 'SHUT', 'SHY',
    'SICK', 'SIDE', 'SIEGE', 'SIFT', 'SIGH', 'SIGHT', 'SIGN', 'SIGNAL', 'SILK', 'SILKY',
    'SILL', 'SILLY', 'SILO', 'SILVER', 'SIMPLE', 'SIMPLY', 'SINCE', 'SING', 'SINGER',
    'SINGING', 'SINGLE', 'SINK', 'SIP', 'SIR', 'SIREN', 'SISTER', 'SIT', 'SITE', 'SIX',
    'SIXTH', 'SIXTY', 'SIZE', 'SKATE', 'SKETCH', 'SKI', 'SKID', 'SKILL', 'SKIM', 'SKIN',
    'SKIP', 'SKIRT', 'SKULL', 'SKY', 'SLAB', 'SLACK', 'SLAM', 'SLANG', 'SLANT', 'SLAP',
    'SLASH', 'SLED', 'SLEEK', 'SLEET', 'SLEEVE', 'SLEPT', 'SLICE', 'SLICK', 'SLIDE', 'SLIM',
    'SLIME', 'SLING', 'SLIP', 'SLIT', 'SLOPE', 'SLOT', 'SLOW', 'SLUG', 'SLUM', 'SLUMP',
    'SLUR', 'SMALL', 'SMART', 'SMASH', 'SMEAR', 'SMELL', 'SMELT', 'SMIRK', 'SMITH', 'SMOKE',
    'SMOKY', 'SNACK', 'SNAG', 'SNAP', 'SNARE', 'SNARL', 'SNEAK', 'SNEER', 'SNIFF', 'SNIP',
    'SNOB', 'SNOOP', 'SNORE', 'SNORT', 'SNOUT', 'SNOW', 'SNOWY', 'SNUB', 'SOAK', 'SOAP',
    'SOAPY', 'SOB', 'SOBER', 'SOCCER', 'SOCK', 'SOCKET', 'SODA', 'SOFA', 'SOFTEN', 'SOIL',
    'SOLAR', 'SOLD', 'SOLE', 'SOLEMN', 'SOLID', 'SOLO', 'SOLVE', 'SOME', 'SON', 'SONAR',
    'SONG', 'SONIC', 'SONNET', 'SOON', 'SOOT', 'SOOTHE', 'SOP', 'SORE', 'SORROW', 'SORRY',
    'SORT', 'SOUL', 'SOUND', 'SOUR', 'SOURCE', 'SOUTH', 'SOW', 'SPACE', 'SPADE', 'SPAN',
    'SPARE', 'SPASM', 'SPAWN', 'SPEAK', 'SPEAR', 'SPECK', 'SPEECH', 'SPELL', 'SPEND',
    'SPENT', 'SPHERE', 'SPICE', 'SPICY', 'SPIDER', 'SPIKE', 'SPILL', 'SPIN', 'SPINAL',
    'SPINDLE', 'SPINE', 'SPIRAL', 'SPIRIT', 'SPITE', 'SPLASH', 'SPLIT', 'SPOIL', 'SPOKE',
    'SPOKEN', 'SPONGE', 'SPOOL', 'SPOON', 'SPORT', 'SPOT', 'SPOUT', 'SPREAD', 'SPRIG',
    'SPRING', 'SPROUT', 'SPRUCE', 'SPUN', 'SPUR', 'SPY', 'SQUAD', 'SQUARE', 'SQUASH',
    'SQUAT', 'SQUEAK', 'SQUIRE', 'STAB', 'STABLE', 'STACK', 'STAFF', 'STAGE', 'STAG',
    'STAIN', 'STAIR', 'STAKE', 'STALE', 'STALK', 'STALL', 'STAMP', 'STAND', 'STAPLE',
    'STARE', 'STARK', 'START', 'STARVE', 'STATE', 'STATUE', 'STATUS', 'STAVE', 'STEAL',
    'STEAM', 'STEEL', 'STEEP', 'STEER', 'STEM', 'STEP', 'STEREO', 'STERN', 'STICK',
    'STIFF', 'STILT', 'STING', 'STINK', 'STINT', 'STIR', 'STITCH', 'STOCK', 'STOIC',
    'STOKE', 'STOLE', 'STOLEN', 'STOMP', 'STONE', 'STONY', 'STOOD', 'STOOL', 'STOOP',
    'STOP', 'STORE', 'STORM', 'STORMY', 'STORY', 'STOVE', 'STOW', 'STRAP', 'STRAW',
    'STREAM', 'STREET', 'STRESS', 'STRICT', 'STRIDE', 'STRIFE', 'STRIKE', 'STRING',
    'STRIP', 'STRIPE', 'STRIVE', 'STROKE', 'STROLL', 'STRONG', 'STROVE', 'STRUCK',
    'STRUM', 'STRUT', 'STUB', 'STUCK', 'STUD', 'STUDIO', 'STUDY', 'STUFF', 'STUMP',
    'STUN', 'STUNG', 'STUNT', 'STYLE', 'SUBTLE', 'SUCH', 'SUDDEN', 'SUFFER', 'SUIT',
    'SUITE', 'SULK', 'SUM', 'SUMMER', 'SUMMIT', 'SUMMON', 'SUN', 'SUNDIAL', 'SUNLIT',
    'SUNSET', 'SUPERB', 'SUPPER', 'SUPPLY', 'SURE', 'SURELY', 'SURF', 'SURGE', 'SURVEY',
    'SWAMP', 'SWARM', 'SWEAR', 'SWEAT', 'SWEEP', 'SWEET', 'SWELL', 'SWEPT', 'SWERVE',
    'SWIM', 'SWINE', 'SWING', 'SWIPE', 'SWIRL', 'SWISH', 'SWITCH', 'SWIVEL', 'SWOON',
    'SWOOP', 'SWORD', 'SWORE', 'SWORN', 'SWUNG', 'SYMBOL', 'SYNTAX', 'SYRUP', 'SYSTEM',
    'TABLE', 'TABLET', 'TACK', 'TACKLE', 'TACT', 'TACTIC', 'TAG', 'TAIL', 'TAILOR',
    'TAKE', 'TAKEN', 'TALE', 'TALENT', 'TALK', 'TALLY', 'TALON', 'TANG', 'TANGLE',
    'TANK', 'TAP', 'TAPE', 'TAPER', 'TARGET', 'TARP', 'TASK', 'TASTE', 'TASTY', 'TAUNT',
    'TAVERN', 'TAX', 'TAXI', 'TEACH', 'TEAM', 'TEAR', 'TEASE', 'TEDDY', 'TEEN', 'TEETH',
    'TELL', 'TEMPER', 'TEMPLE', 'TEMPO', 'TEMPT', 'TEN', 'TENANT', 'TEND', 'TENDER',
    'TENNIS', 'TENOR', 'TENSE', 'TENT', 'TENTH', 'TERM', 'TERRA', 'TERRACE', 'TERROR',
    'TEST', 'TEXT', 'THANK', 'THAT', 'THAW', 'THEFT', 'THEME', 'THEN', 'THEORY', 'THERE',
    'THESE', 'THIEF', 'THIGH', 'THING', 'THINK', 'THIRD', 'THIRST', 'THIRTY', 'THIS',
    'THORN', 'THOSE', 'THOUGH', 'THREAD', 'THREAT', 'THREE', 'THREW', 'THRIFT', 'THROAT',
    'THROB', 'THRONE', 'THRONG', 'THROW', 'THROWN', 'THRUST', 'THUMB', 'THUMP', 'THUS',
    'TICK', 'TICKET', 'TICKLE', 'TIDAL', 'TIDE', 'TIDY', 'TIE', 'TIER', 'TIGHT', 'TILE',
    'TILL', 'TILT', 'TIMBER', 'TIME', 'TIMELY', 'TIMID', 'TIN', 'TINGE', 'TINKER',
    'TINSEL', 'TINT', 'TINY', 'TIP', 'TIPTOE', 'TIRE', 'TIRED', 'TISSUE', 'TITLE',
    'TOASTER', 'TODAY', 'TODDLER', 'TOE', 'TOFFEE', 'TOIL', 'TOILET', 'TOKEN', 'TOLD',
    'TOLL', 'TOMB', 'TOME', 'TON', 'TONE', 'TONGS', 'TONGUE', 'TONIC', 'TOO', 'TOOK',
    'TOOL', 'TOOTH', 'TOP', 'TOPAZ', 'TOPIC', 'TOPPLE', 'TORCH', 'TORE', 'TORN',
    'TORSO', 'TORT', 'TOSS', 'TOTAL', 'TOTEM', 'TOUCH', 'TOUGH', 'TOUR', 'TOW', 'TOWARD',
    'TOWEL', 'TOWER', 'TOWN', 'TOY', 'TRACE', 'TRACK', 'TRACT', 'TRADE', 'TRAIL',
    'TRAIN', 'TRAIT', 'TRAMP', 'TRANCE', 'TRAP', 'TRASH', 'TRAVEL', 'TREAD', 'TREAT',
    'TREATY', 'TREE', 'TREK', 'TREND', 'TRIAL', 'TRIBE', 'TRICK', 'TRIED', 'TRIM',
    'TRIO', 'TRIP', 'TRIPLE', 'TRITE', 'TROLL', 'TROOP', 'TROPHY', 'TROT', 'TROUGH',
    'TROUPE', 'TROUT', 'TRUCE', 'TRUCK', 'TRUE', 'TRULY', 'TRUMP', 'TRUNK', 'TRUST',
    'TRUTH', 'TRY', 'TUB', 'TUBE', 'TUCK', 'TUFT', 'TUG', 'TULIP', 'TUMBLE', 'TUNE',
    'TUNNEL', 'TURBAN', 'TURF', 'TURN', 'TURNER', 'TURRET', 'TUSK', 'TUTOR', 'TWANG',
    'TWEAK', 'TWEED', 'TWEEZE', 'TWELVE', 'TWENTY', 'TWICE', 'TWIG', 'TWILIGHT', 'TWIN',
    'TWINE', 'TWIRL', 'TWIST', 'TWO', 'TYING', 'TYPE', 'TYRANT', 'UDDER', 'ULCER',
    'ULTRA', 'UMBRELLA', 'UNABLE', 'UNCLE', 'UNDER', 'UNDO', 'UNDONE', 'UNFAIR', 'UNFOLD',
    'UNIFY', 'UNION', 'UNIQUE', 'UNIT', 'UNITE', 'UNITY', 'UNLESS', 'UNLIKE', 'UNLOCK',
    'UNREST', 'UNSEEN', 'UNTIL', 'UNTRUE', 'UNWISE', 'UPHOLD', 'UPON', 'UPPER', 'UPSET',
    'UPTOWN', 'URBAN', 'URGE', 'URGENT', 'USAGE', 'USE', 'USED', 'USEFUL', 'USER',
    'USHER', 'USUAL', 'UTTER', 'VACANT', 'VAGUE', 'VAIN', 'VALE', 'VALET', 'VALID',
    'VALLEY', 'VALOR', 'VALUE', 'VALVE', 'VAN', 'VANE', 'VANISH', 'VANITY', 'VAPOR',
    'VARY', 'VASE', 'VAT', 'VAULT', 'VEER', 'VEIL', 'VEIN', 'VELVET', 'VENDOR', 'VENEER',
    'VENOM', 'VENT', 'VENUE', 'VERB', 'VERDICT', 'VERGE', 'VERIFY', 'VERSE', 'VERSION',
    'VERSUS', 'VERTEX', 'VERY', 'VESSEL', 'VEST', 'VET', 'VETO', 'VEX', 'VIABLE',
    'VIBRANT', 'VICAR', 'VICE', 'VICTIM', 'VICTOR', 'VIDEO', 'VIEW', 'VIGIL', 'VIGOR',
    'VILLA', 'VILLAGE', 'VINE', 'VINYL', 'VIOLA', 'VIOLET', 'VIOLIN', 'VIRTUE', 'VISA',
    'VISION', 'VISIT', 'VISOR', 'VISTA', 'VITAL', 'VOCAL', 'VODKA', 'VOGUE', 'VOICE',
    'VOID', 'VOLLEY', 'VOLUME', 'VOTE', 'VOUCH', 'VOW', 'VOWEL', 'VOYAGE', 'WADE',
    'WAFER', 'WAGE', 'WAGER', 'WAGON', 'WAIST', 'WAIT', 'WAIVE', 'WAKE', 'WAKEN',
    'WALK', 'WALKER', 'WALL', 'WALLET', 'WALLOW', 'WALTZ', 'WAND', 'WANDER', 'WANE',
    'WANT', 'WARD', 'WARDEN', 'WARE', 'WARMTH', 'WARN', 'WARP', 'WARRANT', 'WARREN',
    'WASH', 'WASTE', 'WATCH', 'WATER', 'WATERY', 'WATT', 'WAVE', 'WAVER', 'WAX', 'WAXY',
    'WEAK', 'WEALTH', 'WEAPON', 'WEAR', 'WEARY', 'WEAVE', 'WEAVER', 'WEB', 'WED',
    'WEDGE', 'WEED', 'WEEK', 'WEEKLY', 'WEEP', 'WEIGH', 'WEIGHT', 'WEIRD', 'WELCOME',
    'WELD', 'WELL', 'WELSH', 'WENT', 'WEPT', 'WERE', 'WEST', 'WET', 'WHARF', 'WHAT',
    'WHEAT', 'WHEEL', 'WHEN', 'WHERE', 'WHICH', 'WHIFF', 'WHILE', 'WHIM', 'WHINE',
    'WHIP', 'WHIR', 'WHIRL', 'WHISK', 'WHISPER', 'WHISTLE', 'WHO', 'WHOLE', 'WHOM',
    'WHOOP', 'WHOSE', 'WHY', 'WICK', 'WICKED', 'WICKER', 'WIDEN', 'WIDER', 'WIDOW',
    'WIDTH', 'WIELD', 'WIFE', 'WILD', 'WILL', 'WILLOW', 'WILT', 'WILY', 'WIMP', 'WIN',
    'WINCE', 'WINCH', 'WIND', 'WINDOW', 'WINDY', 'WINE', 'WING', 'WINGED', 'WINK',
    'WINNER', 'WINTER', 'WIPE', 'WIRE', 'WIRY', 'WISE', 'WISDOM', 'WISH', 'WISP',
    'WIT', 'WITCH', 'WITH', 'WITHIN', 'WITTY', 'WIVE', 'WIZARD', 'WOKE', 'WOKEN',
    'WOMAN', 'WOMEN', 'WON', 'WONDER', 'WOOD', 'WOODEN', 'WOODY', 'WOOL', 'WOOLEN',
    'WORD', 'WORE', 'WORK', 'WORKER', 'WORLD', 'WORM', 'WORN', 'WORRY', 'WORSE',
    'WORST', 'WORTH', 'WOULD', 'WOUND', 'WOVE', 'WOVEN', 'WRACK', 'WRATH', 'WREAK',
    'WREATH', 'WRECK', 'WRENCH', 'WREST', 'WRING', 'WRIST', 'WRITE', 'WRITER', 'WRONG',
    'WROTE', 'WRUNG', 'YARD', 'YARN', 'YAWN', 'YEAR', 'YEARLY', 'YEARN', 'YEAST',
    'YELL', 'YELP', 'YES', 'YET', 'YIELD', 'YODEL', 'YOGA', 'YOKE', 'YOLK', 'YONDER',
    'YOU', 'YOUNG', 'YOUR', 'YOUTH', 'ZANY', 'ZEAL', 'ZEST', 'ZINC', 'ZING', 'ZION',
    'ZIPPER', 'ZODIAC', 'ZONE', 'ZOO', 'ZOOMED'
  ];

  const DICTIONARY_SET = new Set();
  for (const set of Object.values(SETS)) {
    for (const w of set) {
      if (/^[A-Z]{3,9}$/.test(w)) DICTIONARY_SET.add(w);
    }
  }
  for (const w of EXTRA_WORDS) {
    if (/^[A-Z]{3,9}$/.test(w)) DICTIONARY_SET.add(w);
  }
  const DICTIONARY = Array.from(DICTIONARY_SET).sort();

  function hasDoubleLetter(word) {
    return /(.)\1/.test(word);
  }

  /** @type {Record<string, { id: string, category: string, label: string, prompt: string, hint: string, generousPattern: boolean, setKey?: string, matches: (word: string) => boolean }>} */
  const CONSTRAINTS = {
    means_happy: {
      id: 'means_happy',
      category: 'Meaning',
      label: 'means HAPPY',
      prompt: 'Spell a word that means HAPPY',
      hint: 'Think of joyful, cheerful, sunny words like GLAD, JOY, or MERRY.',
      generousPattern: false,
      setKey: 'means_happy',
      matches: (w) => SETS.means_happy.has(w)
    },
    means_fast: {
      id: 'means_fast',
      category: 'Meaning',
      label: 'means FAST',
      prompt: 'Spell a word that means FAST',
      hint: 'Think of speedy words like QUICK, SWIFT, BRISK, or DASH.',
      generousPattern: false,
      setKey: 'means_fast',
      matches: (w) => SETS.means_fast.has(w)
    },
    means_big: {
      id: 'means_big',
      category: 'Meaning',
      label: 'means BIG',
      prompt: 'Spell a word that means BIG',
      hint: 'Think of grand words like HUGE, VAST, GIANT, or GRAND.',
      generousPattern: false,
      setKey: 'means_big',
      matches: (w) => SETS.means_big.has(w)
    },
    means_bright: {
      id: 'means_bright',
      category: 'Meaning',
      label: 'means BRIGHT',
      prompt: 'Spell a word that means BRIGHT',
      hint: 'Think of radiant words like GLOW, SHINE, SUNNY, or VIVID.',
      generousPattern: false,
      setKey: 'means_bright',
      matches: (w) => SETS.means_bright.has(w)
    },
    means_calm: {
      id: 'means_calm',
      category: 'Meaning',
      label: 'means CALM',
      prompt: 'Spell a word that means CALM',
      hint: 'Think of tranquil words like QUIET, STILL, MILD, or PEACE.',
      generousPattern: false,
      setKey: 'means_calm',
      matches: (w) => SETS.means_calm.has(w)
    },
    len_4: {
      id: 'len_4',
      category: 'Length',
      label: 'exactly 4 letters',
      prompt: 'Spell a word with exactly 4 letters',
      hint: 'Any 4-letter English word from your rack builds this district.',
      generousPattern: true,
      matches: (w) => w.length === 4
    },
    len_5: {
      id: 'len_5',
      category: 'Length',
      label: 'exactly 5 letters',
      prompt: 'Spell a word with exactly 5 letters',
      hint: 'Any 5-letter English word from your rack builds this district.',
      generousPattern: true,
      matches: (w) => w.length === 5
    },
    len_6: {
      id: 'len_6',
      category: 'Length',
      label: 'exactly 6 letters',
      prompt: 'Spell a word with exactly 6 letters',
      hint: 'Any 6-letter word earns the +5 Clever! bonus too.',
      generousPattern: true,
      matches: (w) => w.length === 6
    },
    double_letter: {
      id: 'double_letter',
      category: 'Pattern',
      label: 'has a double letter',
      prompt: 'Spell a word with a double letter',
      hint: 'Look for adjacent twins like LL, EE, TT, or OO — plus a +5 Clever! bonus.',
      generousPattern: true,
      matches: (w) => hasDoubleLetter(w)
    },
    starts_s: {
      id: 'starts_s',
      category: 'Pattern',
      label: 'starts with S',
      prompt: 'Spell a word that starts with S',
      hint: 'Start with S and build any English word of 3 or more letters.',
      generousPattern: true,
      matches: (w) => w.startsWith('S')
    },
    ends_e: {
      id: 'ends_e',
      category: 'Pattern',
      label: 'ends with E',
      prompt: 'Spell a word that ends with E',
      hint: 'Finish your word with E (at least 3 letters long).',
      generousPattern: true,
      matches: (w) => w.endsWith('E')
    },
    contains_ing: {
      id: 'contains_ing',
      category: 'Pattern',
      label: 'contains ING',
      prompt: 'Spell a word that contains ING',
      hint: 'Include the sequence I-N-G anywhere, like SING, RING, or SPRING.',
      generousPattern: true,
      matches: (w) => w.includes('ING')
    },
    rhymes_day: {
      id: 'rhymes_day',
      category: 'Rhyme',
      label: 'rhymes with DAY',
      prompt: 'Spell a word that rhymes with DAY',
      hint: 'Words ending in -AY or -EY sound like DAY (PLAY, STAY, RAY, THEY).',
      generousPattern: true,
      setKey: 'rhymes_day',
      matches: (w) => SETS.rhymes_day.has(w) || /^[A-Z]+(AY|EY)$/.test(w)
    },
    category_colour: {
      id: 'category_colour',
      category: 'Related',
      label: 'a colour',
      prompt: 'Spell a word that is a colour',
      hint: 'Think of colours like TEAL, AMBER, GOLD, ROSE, or CORAL.',
      generousPattern: false,
      setKey: 'category_colour',
      matches: (w) => SETS.category_colour.has(w)
    },
    category_animal: {
      id: 'category_animal',
      category: 'Related',
      label: 'an animal',
      prompt: 'Spell a word that is an animal',
      hint: 'Think of creatures like FOX, OWL, BEAR, SWAN, or OTTER.',
      generousPattern: false,
      setKey: 'category_animal',
      matches: (w) => SETS.category_animal.has(w)
    },
    category_food: {
      id: 'category_food',
      category: 'Related',
      label: 'a food',
      prompt: 'Spell a word that is a food',
      hint: 'Think of foods like BREAD, PIE, APPLE, HONEY, or SOUP.',
      generousPattern: false,
      setKey: 'category_food',
      matches: (w) => SETS.category_food.has(w)
    }
  };

  const CITIES = [
    {
      id: 'sunnyvale',
      name: 'Sunnyvale',
      subtitle: 'Sunny Market Town',
      day: 1,
      accent: '#E69428',
      accentSoft: '#FBE5BE',
      wonder: 'The Sun Clock Tower',
      wonderShort: 'Sun Clock Tower',
      description: 'A warm amber market town ready for bustling stalls and bright facades.',
      districts: [
        { id: 'sv-1', name: 'Market Square', buildingType: 'market_stall', constraintId: 'means_happy' },
        { id: 'sv-2', name: 'Lantern Lane', buildingType: 'shop', constraintId: 'len_5' },
        { id: 'sv-3', name: 'Bell Plaza', buildingType: 'house', constraintId: 'rhymes_day' }
      ]
    },
    {
      id: 'riverton',
      name: 'Riverton',
      subtitle: 'River Port City',
      day: 2,
      accent: '#2A8589',
      accentSoft: '#CBEAE9',
      wonder: 'The Great River Bridge',
      wonderShort: 'Great River Bridge',
      description: 'A golden-teal harbor city where merchant boats glide beneath stone arches.',
      districts: [
        { id: 'rt-1', name: 'Harbor Quay', buildingType: 'house', constraintId: 'double_letter' },
        { id: 'rt-2', name: 'Canal Row', buildingType: 'shop', constraintId: 'category_colour' },
        { id: 'rt-3', name: 'Pier Terrace', buildingType: 'temple', constraintId: 'means_fast' }
      ]
    },
    {
      id: 'mountview',
      name: 'Mountview',
      subtitle: 'Mountain City',
      day: 3,
      accent: '#6B5296',
      accentSoft: '#E2D8F2',
      wonder: 'The Sky Observatory',
      wonderShort: 'Sky Observatory',
      description: 'A serene alpine crest where stone terraces rise toward twilight stars.',
      districts: [
        { id: 'mv-1', name: 'Pine Ridge', buildingType: 'park', constraintId: 'category_animal' },
        { id: 'mv-2', name: 'Summit Terrace', buildingType: 'temple', constraintId: 'starts_s' },
        { id: 'mv-3', name: 'Starlight Walk', buildingType: 'house', constraintId: 'means_bright' }
      ]
    }
  ];

  // Additional constraint rotations for replays after the first journey.
  const REPLAY_ROTATIONS = [
    ['means_big', 'len_4', 'ends_e', 'contains_ing', 'means_calm', 'category_food', 'len_6', 'double_letter', 'rhymes_day'],
    ['category_food', 'contains_ing', 'means_calm', 'len_6', 'means_big', 'ends_e', 'len_4', 'category_colour', 'starts_s']
  ];

  function getDistrictConstraintId(cityIndex, districtIndex, playthroughCount) {
    if (!playthroughCount || playthroughCount <= 0) {
      return CITIES[cityIndex].districts[districtIndex].constraintId;
    }
    const rot = REPLAY_ROTATIONS[(playthroughCount - 1) % REPLAY_ROTATIONS.length];
    return rot[cityIndex * 3 + districtIndex];
  }

  function letterCounts(letters) {
    const map = Object.create(null);
    for (const ch of letters) {
      map[ch] = (map[ch] || 0) + 1;
    }
    return map;
  }

  /**
   * Checks whether `word` can be formed using the available letters in `rack`.
   * @param {string} word
   * @param {string[]} rack
   * @returns {boolean}
   */
  function canSpellFromRack(word, rack) {
    const w = String(word || '').toUpperCase().trim();
    if (!w) return false;
    const avail = letterCounts(rack.map((c) => String(c).toUpperCase()));
    for (let i = 0; i < w.length; i++) {
      const ch = w[i];
      if (!avail[ch]) return false;
      avail[ch] -= 1;
    }
    return true;
  }

  const IMPOSSIBLE_BIGRAMS = new Set([
    'QX', 'QZ', 'QJ', 'QK', 'JQ', 'JX', 'JZ', 'ZX', 'ZQ', 'VX', 'VQ', 'XQ', 'KX', 'KZ'
  ]);

  /**
   * Permissive orthographic check so valid English words outside our built-in
   * dictionary are generously accepted when they satisfy a pattern/length rule.
   * @param {string} word
   * @returns {boolean}
   */
  function isPlausibleEnglishWord(word) {
    if (!/^[A-Z]{3,9}$/.test(word)) return false;
    if (!/[AEIOUY]/.test(word)) return false;
    if (/(.)\1\1/.test(word)) return false;
    if (/[^AEIOUY]{5,}/.test(word)) return false;
    if (/[AEIOU]{4,}/.test(word)) return false;
    for (let i = 0; i < word.length - 1; i++) {
      if (IMPOSSIBLE_BIGRAMS.has(word.slice(i, i + 2))) return false;
    }
    return true;
  }

  function matchesWithMorphology(word, set) {
    if (set.has(word)) return true;
    const suffixes = ['S', 'ES', 'ED', 'ER', 'EST', 'LY', 'ING', 'Y'];
    for (const suf of suffixes) {
      if (word.endsWith(suf) && word.length - suf.length >= 3) {
        const stem = word.slice(0, word.length - suf.length);
        if (set.has(stem) || set.has(stem + 'E')) return true;
      }
    }
    return false;
  }

  /**
   * Validates a spelled word against the rack and the active district constraint.
   * Generously accepts valid English words matching pattern/length/rhyme constraints
   * and morphological variants of semantic/category sets.
   */
  function validateWord(rawWord, constraintId, rack) {
    const word = String(rawWord || '').toUpperCase().replace(/[^A-Z]/g, '');
    const constraint = CONSTRAINTS[constraintId];
    if (!constraint) {
      return { ok: false, reason: 'invalid_constraint', gentleMessage: 'Try another word for this district.' };
    }
    if (word.length < 3) {
      return {
        ok: false,
        reason: 'too_short',
        gentleMessage: 'Try another word — spell at least 3 letters.'
      };
    }
    if (Array.isArray(rack) && rack.length > 0 && !canSpellFromRack(word, rack)) {
      return {
        ok: false,
        reason: 'not_in_rack',
        gentleMessage: 'Try another word using only the letters on your rack.'
      };
    }

    const inDict = DICTIONARY_SET.has(word);
    const set = constraint.setKey ? SETS[constraint.setKey] : null;
    const matchesDirect = constraint.matches(word);
    const matchesMorph = set ? matchesWithMorphology(word, set) : false;
    const matches = matchesDirect || matchesMorph;

    if (!matches) {
      return {
        ok: false,
        reason: 'constraint_mismatch',
        gentleMessage: `Try another word that fits "${constraint.label}".`
      };
    }

    // In dictionary and matches constraint -> accept immediately.
    if (inDict) {
      return { ok: true, word, generous: false };
    }

    // Generous acceptance for valid English words outside the built-in list.
    if (constraint.generousPattern && isPlausibleEnglishWord(word)) {
      return { ok: true, word, generous: true };
    }

    if (matchesMorph && isPlausibleEnglishWord(word)) {
      return { ok: true, word, generous: true };
    }

    return {
      ok: false,
      reason: 'unknown_word',
      gentleMessage: 'Try another common English word — the district is waiting!'
    };
  }

  /**
   * Computes coins for an accepted word:
   * Base 10 + 2 per letter beyond 3 + 5 Clever! bonus for double letters or 6+ letters.
   */
  function scoreWord(rawWord) {
    const word = String(rawWord || '').toUpperCase().trim();
    const base = 10;
    const lengthBonus = 2 * Math.max(0, word.length - 3);
    const hasDouble = hasDoubleLetter(word);
    const isLong = word.length >= 6;
    const clever = hasDouble || isLong;
    const cleverBonus = clever ? 5 : 0;
    return {
      word,
      base,
      lengthBonus,
      clever,
      cleverBonus,
      hasDouble,
      isLong,
      total: base + lengthBonus + cleverBonus
    };
  }

  /**
   * Finds all built-in dictionary words playable from `rack` matching `constraintId`.
   */
  function findPlayableWords(rack, constraintId) {
    const constraint = CONSTRAINTS[constraintId];
    if (!constraint) return [];
    const results = [];
    for (let i = 0; i < DICTIONARY.length; i++) {
      const w = DICTIONARY[i];
      if (constraint.matches(w) && canSpellFromRack(w, rack)) {
        results.push(w);
      }
    }
    return results;
  }

  // Weighted English letter pool balanced for pleasant 9-letter racks.
  const WEIGHTED_POOL =
    'EEEEEEEEAAAAARRRRIIIIOOOOTTTTNNNNSSSSLLLCCCDDDPPPMMMHHHGGGBBBFFYYWWKVXZ';

  function shuffleArray(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function mergeWordCounts(baseCounts, word) {
    const next = Object.assign(Object.create(null), baseCounts);
    const wc = letterCounts(word.split(''));
    let total = 0;
    for (const k of Object.keys(next)) total += next[k];
    for (const ch of Object.keys(wc)) {
      const cur = next[ch] || 0;
      if (wc[ch] > cur) {
        total += wc[ch] - cur;
        next[ch] = wc[ch];
      }
    }
    return total <= 9 ? next : null;
  }

  /**
   * Deals a 9-letter rack guaranteed to contain at least one playable dictionary word
   * matching `constraintId`, prioritizing racks that permit multiple valid words.
   * @param {string} constraintId
   * @param {function(): number} [rng]
   * @returns {string[]}
   */
  function dealRack(constraintId, rng) {
    const rand = typeof rng === 'function' ? rng : Math.random;
    const constraint = CONSTRAINTS[constraintId];
    if (!constraint) {
      throw new Error('Unknown constraintId: ' + constraintId);
    }

    const candidates = DICTIONARY.filter((w) => w.length <= 8 && constraint.matches(w));
    if (candidates.length === 0) {
      throw new Error('No candidate words for constraint: ' + constraintId);
    }

    // Prefer 3-6 letter anchors so the player has room to craft alternatives.
    const preferred = candidates.filter((w) => w.length >= 3 && w.length <= 6);
    const anchorPool = preferred.length > 0 ? preferred : candidates;

    let bestRack = null;
    let bestCount = 0;

    for (let attempt = 0; attempt < 24; attempt++) {
      const anchor = anchorPool[Math.floor(rand() * anchorPool.length)];
      let counts = letterCounts(anchor.split(''));

      // Try blending a second matching word so players enjoy multiple valid choices.
      for (let t = 0; t < 5; t++) {
        const partner = anchorPool[Math.floor(rand() * anchorPool.length)];
        if (partner !== anchor) {
          const merged = mergeWordCounts(counts, partner);
          if (merged) {
            counts = merged;
            break;
          }
        }
      }

      const rack = [];
      for (const ch of Object.keys(counts)) {
        for (let k = 0; k < counts[ch]; k++) rack.push(ch);
      }

      while (rack.length < 9) {
        const ch = WEIGHTED_POOL[Math.floor(rand() * WEIGHTED_POOL.length)];
        rack.push(ch);
      }

      shuffleArray(rack, rand);
      const matches = findPlayableWords(rack, constraintId);
      if (matches.length > bestCount) {
        bestCount = matches.length;
        bestRack = rack;
      }
      if (bestCount >= 2 && attempt >= 3) break;
    }

    return bestRack;
  }

  return {
    CITIES,
    CONSTRAINTS,
    DICTIONARY,
    DICTIONARY_SET,
    SETS,
    createRng,
    getDistrictConstraintId,
    canSpellFromRack,
    isPlausibleEnglishWord,
    validateWord,
    scoreWord,
    findPlayableWords,
    dealRack
  };
});
