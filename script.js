const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function closeAll(f) {
  $$('.ddb').forEach(b => {
    b.setAttribute('aria-expanded', 'false');
    $('#' + b.getAttribute('aria-controls')).classList.remove('open');
    if (f) b.focus();
  });
}

$$('.ddb').forEach(b => b.addEventListener('click', () => {
  const o = b.getAttribute('aria-expanded') === 'true';
  closeAll();
  if (!o) {
    b.setAttribute('aria-expanded', 'true');
    $('#' + b.getAttribute('aria-controls')).classList.add('open');
  }
}));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const t = document.activeElement.closest('.dd');
    closeAll();
    if (t) t.querySelector('.ddb').focus();
  }

  const m = document.activeElement.closest('.ddm');
  if (m && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault();
    const a = [...m.querySelectorAll('a')];
    const i = a.indexOf(document.activeElement);
    a[(i + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length].focus();
  }

  if (e.key === 'ArrowDown' && document.activeElement.classList.contains('ddb')) {
    e.preventDefault();
    document.activeElement.click();
    const l = $('#' + document.activeElement.getAttribute('aria-controls') + ' a');
    if (l) l.focus();
  }
});

document.addEventListener('click', e => {
  if (!e.target.closest('.dd')) closeAll();
});

if ($('#mt')) {
  $('#mt').addEventListener('click', e => {
    const n = $('#nav');
    const o = n.classList.toggle('open');
    e.target.setAttribute('aria-expanded', o);
    e.target.textContent = o ? 'Close' : 'Menu';
  });
}

if (innerWidth <= 900) {
  $$('.hg').forEach(d => d.open = false);
}

function doSearch(e) {
  e.preventDefault();
  const q = $('#q').value.trim();
  if (!q) {
    $('#err').textContent = 'Enter a search term.';
    $('#q').focus();
    return;
  }
  location.href = 'page.html?q=' + encodeURIComponent(q);
}

['#sf', '#sf2'].forEach(s => {
  if ($(s)) $(s).addEventListener('submit', doSearch);
});

/* text size */
let ts = +(localStorage.getItem('ts') || 100);

function setTs(v) {
  ts = Math.min(150, Math.max(85, v));
  document.documentElement.style.zoom = ts + '%';
  try {
    localStorage.setItem('ts', ts);
  } catch (_) {}
}

setTs(ts);

const g = i => document.getElementById(i);
if (g('ts-')) g('ts-').addEventListener('click', () => setTs(ts - 10));
if (g('ts+')) g('ts+').addEventListener('click', () => setTs(ts + 10));

/* site index for search */
const IDX = [
  ["Citizen's Charter / Departments", "Services"],
  ["CART", "Services"],
  ["Ordinances and Resolutions", "Services"],
  ["Web Portal", "Services"],
  ["Job Portal", "Services"],
  ["Directory", "About Cavite City"],
  ["City Officials", "About Cavite City"],
  ["Barangay Officials", "About Cavite City"],
  ["NGO", "About Cavite City"],
  ["Historical Background", "About Cavite City"],
  ["Mission and Vision", "About Cavite City"],
  ["News & Advisories", "News"],
  ["Public Consultation / RPVARA", "Latest articles"],
  ["RPVARA", "Latest articles"],
  ["Anti Red Tape", "Latest articles (archive)"],
  ["2026 CART Directory (PDF)", "Documents"],
  ["2024 CART, EO No. 03 (PDF)", "Documents"],
  ["Memorandum Circular", "Documents"],
  ["Contact Us", "Contact"],
  ["Terms of Use", "Footer"],
  ["Privacy Policy", "Footer"],
  ["Emergency hotlines", "Emergency", "index.html#hotlines"]
];

const L = (t, x) => x || 'page.html?title=' + encodeURIComponent(t);

if ($('#body')) {
  const p = new URLSearchParams(location.search);
  const q = (p.get('q') || '').trim();
  const title = p.get('title');

  if (q) {
    document.title = 'Search: ' + q;
    $('#bc').textContent = 'Search results';
    $('#t').textContent = 'Search results for "' + q + '"';
    $('#q').value = q;

    const w = q.toLowerCase().split(/\s+/);
    const r = IDX.filter(i =>
      w.every(x => (i[0] + ' ' + i[1]).toLowerCase().includes(x))
    );

    $('#body').innerHTML = r.length
      ? '<p class="mut">' + r.length + ' result' + (r.length > 1 ? 's' : '') + ' found.</p>' +
        '<ul class="res">' +
        r.map(i =>
          '<li><a href="' + L(i[0], i[2]) + '">' +
          i[0] + ' <span class="mut">· ' + i[1] + '</span></a></li>'
        ).join('') +
        '</ul>'
      : '<p>No results found. Try a different word, or use the links on the <a href="index.html">homepage</a>.</p>';
  } else {
    const t = title || 'Page';
    document.title = t + ' · Cavite City';
    $('#bc').textContent = t;
    $('#t').textContent = t;
    $('#body').innerHTML =
      '<p style="max-width:60ch">This page is a placeholder. Its official content will be added once it is provided by the City Government.</p>' +
      '<p><a class="btn" style="display:inline-flex;align-items:center;text-decoration:none;color:#fff" href="index.html">Back to homepage</a></p>';
  }
}

/* live weather (Open-Meteo, no key). Falls back to labeled sample data. */
if ($('#wx')) {
  const W = {
    0: 'Clear',
    1: 'Mostly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Fog',
    51: 'Light drizzle',
    53: 'Drizzle',
    55: 'Heavy drizzle',
    61: 'Light rain',
    63: 'Rain',
    65: 'Heavy rain',
    80: 'Rain showers',
    81: 'Rain showers',
    82: 'Heavy showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm',
    99: 'Thunderstorm'
  };

  fetch('https://api.open-meteo.com/v1/forecast?latitude=14.479&longitude=120.897&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=Asia%2FManila')
    .then(r => r.json())
    .then(d => {
      const c = d.current;
      $('#wx1').textContent = (W[c.weather_code] || 'Weather') + ' · ' + Math.round(c.temperature_2m) + '°C';
      $('#wx2').textContent =
        'Humidity ' + c.relative_humidity_2m +
        '% · Precipitation ' + c.precipitation +
        ' mm · Wind ' + Math.round(c.wind_speed_10m) + ' km/h';
      $('#wxt').textContent = 'LIVE';
      $('#wxt').style.background = '#D1FAE5';
      $('#wxn').textContent = 'Source: Open-Meteo, updated ' + c.time.replace('T', ' ');
    })
    .catch(() => {
      $('#wxn').textContent = 'Live weather could not load. Showing sample data.';
    });
}
