const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const menu = on => {
  $('nav').classList.toggle('on', on);
  $('#mb').setAttribute('aria-expanded', on);
};
$('#mb').onclick = () => menu(!$('nav').classList.contains('on'));
$$('nav a').forEach(a => a.addEventListener('click', () => menu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('nav').classList.contains('on')) { menu(false); $('#mb').focus(); }
});

// 첫 화면 네 가지 안내
$$('.tabs button').forEach((b, i) => b.onclick = () => {
  $$('.tabs button').forEach((x, j) => x.setAttribute('aria-pressed', i === j));
  $$('.slide').forEach((x, j) => x.classList.toggle('on', i === j));
  $$('.pic').forEach((x, j) => x.classList.toggle('on', i === j));
});

// 홍보영상: 화면에 보이면 소리 없이 자동 반복 재생(소리 켠 자동재생은 브라우저가 막는다), 벗어나면 멈춘다.
// 보이기 전에는 영상 파일을 받지 않는다. 방문자가 직접 멈췄거나 '동작 줄이기'를 켠 기기에서는 저절로 재생하지 않는다.
const film = $('#film');
if (film) {
  let auto = !matchMedia('(prefers-reduced-motion:reduce)').matches;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (auto) film.play().catch(() => {}); }
    else if (!film.paused) { auto = true; film.pause(); }
    else if (film.currentTime) auto = false;
  }, { threshold: .35 }).observe(film);
  $('#snd').onclick = () => {
    film.muted = !film.muted;
    if (!film.muted) { film.volume = 1; film.currentTime = 0; film.play(); }
  };
  film.onvolumechange = () => { $('#snd').textContent = film.muted ? '소리 켜고 처음부터 보기' : '소리 끄기'; };
}

// 학사 일정: 시험 일정은 달력 칸의 data-ev(JSON)에 있다
const cal = $('#cal');
if (cal) {
  const ev = JSON.parse(cal.dataset.ev), now = new Date();
  const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const today = iso(now.getFullYear(), now.getMonth(), now.getDate());
  let y = now.getFullYear(), m = now.getMonth();
  const draw = () => {
    $('#ym').textContent = `${y}년 ${m + 1}월`;
    const last = new Date(y, m + 1, 0).getDate();
    let h = [...'일월화수목금토'].map(d => `<span class="h">${d}</span>`).join('') + '<span></span>'.repeat(new Date(y, m, 1).getDay());
    for (let d = 1; d <= last; d++) {
      const k = iso(y, m, d), hit = ev.filter(e => e.a <= k && k <= e.b);
      h += `<span class="${k === today ? 't' : ''}">${d}${hit.some(e => e.k === '중') ? '<i class="m"></i>' : ''}${hit.some(e => e.k === '고') ? '<i class="hi"></i>' : ''}</span>`;
    }
    $('#days').innerHTML = h;
    const list = ev.filter(e => e.a <= iso(y, m, last) && e.b >= iso(y, m, 1));
    $('#ev').innerHTML = list.map(e => `<li>${e.t}</li>`).join('') || '<li>등록된 시험 일정이 없습니다. 학교가 일정을 발표하면 올립니다.</li>';
  };
  $('#pv').onclick = () => { if (--m < 0) { m = 11; y--; } draw(); };
  $('#nx').onclick = () => { if (++m > 11) { m = 0; y++; } draw(); };
  draw();
}

// 레벨테스트 안내 창
const pop = $('#pop');
if (pop) {
  const day = new Date().toDateString();
  let hide = false;
  try { hide = localStorage.getItem('pop') === day || !!sessionStorage.getItem('pop'); } catch {}
  if (!hide && !location.hash) pop.showModal();
  // 한 번 닫으면 이번 방문 동안은 다시 띄우지 않는다
  pop.onclose = () => { try { sessionStorage.setItem('pop', 1); } catch {} };
  $('#nomore').onclick = () => { try { localStorage.setItem('pop', day); } catch {} };
}

// 방문자 집계(GoatCounter). main.js를 쓰지 않는 leveltest-apply.html에는 태그로 따로 있다
const gc = document.createElement('script');
gc.dataset.goatcounter = 'https://ssggedu.goatcounter.com/count';
gc.async = true;
gc.src = 'https://gc.zgo.at/count.js';
document.body.append(gc);
