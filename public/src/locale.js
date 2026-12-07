import { BIOMES } from './catalog.js';

let language = 'en';

export function languageFor(requested, saved, browser) {
  if (requested === 'en' || requested === 'ko') return requested;
  if (saved === 'en' || saved === 'ko') return saved;
  return /^ko(?:-|$)/i.test(browser ?? '') ? 'ko' : 'en';
}

export function setLanguage(value) {
  language = value === 'ko' ? 'ko' : 'en';
}

export const getLanguage = () => language;

const text = {
  game: ['Fathomfall', '패덤폴'],
  home: ['Fathomfall title screen', '패덤폴 타이틀 화면'],
  gameMenu: ['Game menu', '게임 메뉴'],
  metaDescription: ['A top-down roguelike set in a collapsed mine. Shoot crystal veins, wire up relics, and take the lift deeper.', '무너진 광산을 탐사하는 탑다운 로그라이크. 광맥을 부수고 유물을 연결해 지하 깊숙이 내려가세요.'],
  genre: ['Top-down roguelike', '탑다운 로그라이크'],
  subtitle: ['Break ore veins, wire up relics, and fight your way down an abandoned mine.', '광맥을 부수고 유물을 연결해, 버려진 광산 깊숙이 내려가세요.'],
  start: ['Start descent', '탐사 시작'],
  daily: ['Daily dive', '오늘의 탐사'],
  dailyRules: ['Everyone plays the same seed. It changes daily at 00:00 UTC.', '모두 같은 시드로 플레이합니다. 매일 한국 시간 오전 9시에 바뀝니다.'],
  dailyBest: ['Daily best', '오늘의 최고 점수'],
  bestScore: ['Best {score} · Chamber {depth}/6', '최고 점수 {score} · 구역 {depth}/6'],
  entryLift: ['Mosswell · Surface lift', '이끼샘 · 지상 승강장'],
  settings: ['Settings', '설정'],
  language: ['Language', '언어'],
  controls: ['Controls', '조작법'],
  guide: ['Field guide', '탐사 도감'],
  guideSections: ['Field guide sections', '탐사 도감 목차'],
  chambers: ['Chambers', '구역'],
  relics: ['Relics', '유물'],
  audio: ['Audio', '소리'],
  mute: ['Mute audio', '음소거'],
  unmute: ['Unmute audio', '음소거 해제'],
  reduced: ['Reduced effects', '화면 효과 줄이기'],
  on: ['On', '켜짐'],
  off: ['Off', '꺼짐'],
  close: ['Close', '닫기'],
  ready: ['Ready', '준비 완료'],
  hull: ['Hull', '장갑'],
  charge: ['Charge', '충전'],
  level: ['Lv {level}', '레벨 {level}'],
  ore: ['Ore', '광석'],
  dash: ['Dash', '대시'],
  remaining: ['{time}s', '{time}초'],
  score: ['Score', '점수'],
  pause: ['Pause', '일시 정지'],
  pauseTitle: ['Pause (Esc)', '일시 정지 (Esc)'],
  joystick: ['Movement joystick', '이동 조이스틱'],
  deckRelics: ['Pause and inspect the relic circuit', '일시 정지하고 유물 회로 보기'],
  autoFire: ['Auto-fire', '자동 사격'],
  autoFireOn: ['Auto-fire on', '자동 사격 켜짐'],
  autoFireOff: ['Auto-fire off', '자동 사격 꺼짐'],
  arena: ['Combat arena. Move with WASD, aim with the mouse, hold click to fire, and press Space to dash.', '전투 구역입니다. WASD로 이동, 마우스로 조준, 클릭을 누르고 있으면 사격, 스페이스바로 대시합니다.'],
  arenaTouch: ['Combat arena. Move with the left stick and dash with the right button. Shots aim automatically.', '전투 구역입니다. 왼쪽 조이스틱으로 이동하고 오른쪽 버튼으로 대시합니다. 조준과 사격은 자동입니다.'],
  takeLift: ['Take the lift', '승강기 타기'],
  depth: ['Chamber {depth} / 6', '구역 {depth} / 6'],
  guardian: ['Guardian', '수호자'],
  guardianDown: ['Guardian defeated', '수호자 격파'],
  guardianRage: ['Guardian enraged', '수호자 격노'],
  chamberClear: ['Chamber clear', '구역 돌파'],
  cleared: ['Clear', '돌파 완료'],
  cavernQuiet: ['The mine falls quiet', '광산에 정적이 흐릅니다'],
  wave: ['Wave {wave}', '{wave}차 공세'],
  waveCount: ['Wave {wave} / 3', '공세 {wave} / 3'],
  hintKeys: ['WASD move · Hold click to fire · Space dash', 'WASD 이동 · 클릭 유지로 사격 · 스페이스바 대시'],
  hintTouch: ['Move with the stick · Shots aim automatically', '조이스틱으로 이동 · 자동 조준 및 사격'],
  hintHarvest: ['Break remaining veins or take the lift', '남은 광맥을 부수거나 승강기를 타세요'],
  hintCache: ['Walk over the cache to open it', '보급함에 다가가면 열립니다'],
  cacheFound: ['Supply cache opened', '보급함을 열었습니다'],
  newRun: ['New descent', '새 탐사'],
  chooseRig: ['Choose a weapon', '무기 선택'],
  enter: ['Enter the Mosswell', '이끼샘으로 진입'],
  seed: ['Run seed', '탐사 시드'],
  seedShort: ['Seed', '시드'],
  seedRandom: ['Random', '무작위'],
  seedError: ['Use 4–12 English letters or digits.', '영문자와 숫자 4~12자를 입력하세요.'],
  returnDraft: ['Back to draft', '유물 선택으로'],
  newRelic: ['New relic', '새 유물'],
  emptySocket: ['Empty socket {slot}', '빈 슬롯 {slot}'],
  rank: ['Rank {rank}', '{rank}등급'],
  circuit: ['Relic circuit', '유물 회로'],
  circuitMove: ['Choose two sockets to move or swap relics.', '슬롯 두 개를 차례로 선택해 유물을 옮기거나 교환하세요.'],
  circuitTight: ['Relics link when matching edges touch.', '같은 계열의 유물을 맞닿게 놓으면 연결됩니다.'],
  circuitPreview: ['Slot {slot} · {effect}', '{slot}번 슬롯 · {effect}'],
  circuitReplacement: ['Replace {name}', '{name} 교체'],
  circuitChooseReplace: ['Choose a socket to replace.', '교체할 슬롯을 선택하세요.'],
  circuitFull: ['Your circuit is full. Replace an installed relic or go back to the draft.', '회로가 가득 찼습니다. 장착된 유물을 교체하거나 선택 화면으로 돌아가세요.'],
  placeRelic: ['Place {name}', '{name} 배치'],
  relicInstalled: ['{name} installed', '{name} 장착 완료'],
  chargeLevel: ['Charge level {level}', '충전 레벨 {level}'],
  takeRelic: ['Take a relic', '유물 선택'],
  forge: ['Forge', '대장간'],
  oreCount: ['{ore} ore', '광석 {ore}개'],
  chamberCleared: ['Chamber {depth} cleared', '구역 {depth} 돌파'],
  wayDown: ['The way down', '하강 준비'],
  nextChamber: ['Next · {name}', '다음 구역 · {name}'],
  chooseRoute: ['Choose a route', '경로 선택'],
  paused: ['Descent paused', '탐사 일시 정지'],
  resume: ['Resume descent', '탐사 계속'],
  endRun: ['End run', '탐사 종료'],
  confirmEnd: ['End this descent?', '탐사를 종료할까요?'],
  discardRun: ['Current run progress will be lost.', '현재 탐사 진행 상황이 사라집니다.'],
  back: ['Back', '돌아가기'],
  personalBest: ['Personal best', '개인 최고 기록'],
  complete: ['Descent complete', '탐사 성공'],
  runEnded: ['Run ended', '탐사 종료'],
  won: ['Heart of the mine', '광산의 심장'],
  lost: ['The mine holds', '광산을 돌파하지 못했습니다'],
  victory: ['All three guardians defeated.', '수호자 셋을 모두 격파했습니다.'],
  defeat: ['Hull lost to {source}.', '{source}에 맞아 장갑이 파손되었습니다.'],
  creatures: ['Creatures', '처치'],
  time: ['Time', '시간'],
  weaponBuild: ['{weapon} build', '{weapon} 구성'],
  copySeed: ['Copy seed link', '시드 링크 복사'],
  seedCopied: ['Seed link copied', '시드 링크를 복사했습니다'],
  seedLink: ['Seed link', '시드 링크'],
  replay: ['Replay seed', '같은 시드로 다시 시작'],
  titleScreen: ['Title screen', '타이틀 화면'],
  keyboard: ['Mouse & keyboard', '키보드와 마우스'],
  touch: ['Touch', '터치'],
  move: ['Move', '이동'],
  aimFire: ['Aim & fire', '조준 및 사격'],
  mouse: ['Mouse', '마우스'],
  holdClick: ['Hold click', '클릭 유지'],
  automatic: ['Automatic', '자동'],
  stick: ['Left stick', '왼쪽 조이스틱'],
  rightButton: ['Right button', '오른쪽 버튼'],
  topBar: ['Top bar', '상단 버튼'],
  or: ['or', '또는'],
  controlTip: ['A dash passes through hostile shots. Rock cover blocks shots from both sides.', '대시로 적 탄환을 통과할 수 있습니다. 바위 엄폐물은 아군과 적의 탄환을 모두 막습니다.'],
  controlsShort: ['Move · Aim · Dash', '이동 · 조준 · 대시'],
  specialLinks: ['Special links', '특수 연결'],
  fieldCharge: ['Mint shards grant charge. At full charge, choose another relic.', '민트색 조각을 모으면 충전됩니다. 충전량이 가득 차면 유물을 하나 선택합니다.'],
  fieldOre: ['Shoot ore veins to collect amber ore. Spend it on repairs, tuning, and relics at the forge.', '광맥을 쏴서 주황빛 광석을 모으세요. 대장간에서 수리, 무기 강화, 유물 선택에 쓸 수 있습니다.'],
  fieldCover: ['Use rock cover to break enemy fire. Look for copper supply caches in side pockets.', '바위 뒤에 숨어 적의 사격을 피하세요. 옆길에 있는 구리색 보급함도 찾아보세요.'],
  fieldRoute: ['Each lift offers two routes. The route changes the next fight or its rewards.', '승강기마다 두 갈래 경로가 있습니다. 선택에 따라 다음 전투나 보상이 달라집니다.'],
  noScript: ['Enable JavaScript to play Fathomfall.', '패덤폴을 플레이하려면 자바스크립트를 켜세요.']
};

export function t(key, values = {}) {
  const template = text[key]?.[language === 'ko' ? 1 : 0] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

const korean = {
  weapon: {
    spindle: ['스핀들', '빠르고 정확하게 연사합니다. 명중 시 발동하는 유물과 잘 맞습니다.', '연사총'],
    flarebell: ['플레어벨', '탄환 다섯 발을 넓게 발사합니다. 가까이 붙으면 전탄을 맞힐 수 있습니다.', '산탄총'],
    aftercoil: ['애프터코일', '무거운 관통탄을 쏩니다. 적을 일렬로 모아 한 번에 맞히세요.', '관통포']
  },
  relic: {
    tempo: ['축전기', '등급당 발사 속도가 18% 증가합니다.'],
    fork: ['갈래 번개', '네 번째 명중마다 주변 적에게 번개가 튑니다. 등급이 높을수록 번개 피해가 증가합니다.'],
    prism: ['프리즘 렌즈', '등급당 탄환이 적 하나를 더 관통합니다.'],
    echo: ['메아리실', '세 번째 사격마다 탄환 한 발을 더 쏩니다. 등급이 높을수록 추가 탄환의 피해가 증가합니다.'],
    split: ['쌍전류', '사격할 때 양옆으로 위력이 낮은 탄환을 추가로 쏩니다. 등급이 높을수록 추가 탄환이 강해집니다.'],
    hull: ['나무껍질 장갑', '등급당 최대 장갑이 20 증가합니다. 강화 시 늘어난 만큼 수리됩니다.'],
    magnet: ['채집 덩굴', '등급당 획득 범위가 55 늘어나고 전리품이 더 빨리 끌려옵니다.'],
    slip: ['미끄럼뿌리', '등급당 대시 재사용 대기시간이 0.24초 줄어듭니다.'],
    leech: ['심장 씨앗', '적을 다섯 마리 쓰러뜨릴 때마다 등급당 장갑을 4 회복합니다.'],
    wisp: ['등불 정령', '주위를 도는 정령이 가까운 적에게 사격합니다. 등급이 높을수록 더 자주 쏩니다.'],
    cinder: ['잿불 핵', '등급당 탄환 피해가 20% 증가합니다.'],
    shatter: ['파열 씨앗', '쓰러진 적이 폭발해 주변 적에게 피해를 줍니다. 등급이 높을수록 폭발 범위가 넓어집니다.'],
    burn: ['화로 가루', '탄환이 맞은 적을 2초 동안 불태웁니다. 등급이 높을수록 화상 피해가 증가합니다.'],
    flash: ['발화점', '대시할 때 주변 적에게 피해를 주고 적 탄환을 지웁니다. 등급이 높을수록 범위가 넓어집니다.'],
    fault: ['단층선', '체력이 40% 미만인 적에게 주는 탄환 피해가 등급당 30% 증가합니다.']
  },
  school: {
    arc: ['전류', '연결당 발사 속도 +8%'],
    root: ['뿌리', '연결당 대시 대기시간 −0.14초'],
    ember: ['불씨', '연결당 피해 +10%']
  },
  fusion: {
    'Storm Choir': ['폭풍 합주', '갈래 번개가 적 하나에게 더 튑니다.'],
    'Wild Hunt': ['야생 사냥', '대시하면 등불 정령이 탄환 세 발을 쏩니다.'],
    Chainfire: ['연쇄 발화', '파열 씨앗의 폭발로 적에게 화상을 입힙니다.']
  },
  route: {
    grove: ['고요한 샛길', '장갑을 22 회복하고, 다음 구역의 적이 느려집니다.'],
    vein: ['풍부한 광맥', '다음 구역에 부술 수 있는 광맥이 두 곳 더 생깁니다.'],
    surge: ['거센 물살', '적이 늘어나고 15% 빨라지지만, 충전 조각을 30% 더 떨어뜨립니다.']
  },
  forge: {
    repair: ['장갑 수리', '장갑 36 회복'],
    temper: ['코일 강화', '이번 탐사의 피해 +14%'],
    redraw: ['유물 정제', '유물을 하나 더 선택']
  }
};

export function catalogText(group, id, entry) {
  const translation = language === 'ko' ? korean[group]?.[id] : null;
  if (!translation) return entry;
  const [name, description, type] = translation;
  if (group === 'school') return { ...entry, name, bonus: description };
  return { ...entry, name, description, ...(type ? { type } : {}) };
}

const koreanBiomes = [
  ['이끼샘', '등불 숲', '텅 빈 과수원', '뿌리 망령'],
  ['수정굴', '파편 지대', '굴절의 전당', '프리즘 파수꾼'],
  ['잿불맥', '잿더미 선반', '마지막 화로', '도가니의 심장']
];

export function biomeText(zone) {
  if (language === 'en') return BIOMES[zone];
  const [name, first, second, boss] = koreanBiomes[zone];
  return { name, rooms: [first, second], boss };
}

const damageSource = {
  skitter: ['a skitter', '질주충의 돌진'], seer: ['a seer', '예언충의 몸통'], ram: ['a ram', '돌격충의 돌진'],
  bloom: ['a bloom', '포자꽃의 몸통'], split: ['a splitter', '분열충의 몸통'], mite: ['a mite', '새끼 분열충'],
  seerShot: ['a seer bolt', '예언충의 탄환'], bloomShot: ['a bloom spore', '포자꽃의 포자'],
  glassVent: ['a glass vent', '수정 분출구의 파편'], emberVent: ['a cinder vent', '잿불 분출구의 불꽃'],
  shot: ['a stray shot', '적 탄환']
};

export function defeatText(source, zone) {
  const name = source === 'boss' ? biomeText(zone).boss :
    (damageSource[source] ?? damageSource.shot)[language === 'ko' ? 1 : 0];
  return language === 'ko' && source === 'boss'
    ? name + '의 공격에 장갑이 파손되었습니다.'
    : t('defeat', { source: name });
}
