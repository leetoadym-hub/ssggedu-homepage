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

// 홍보영상: 누르면 재생한다. 미리 받지 않는 영상은 기본 조작 막대만으로는 화면을 눌러도 재생되지 않아 단추를 얹었다
const film = $('#film');
if (film) {
  $('#play').onclick = () => { film.play(); film.focus(); };
  film.addEventListener('play', () => $('#play').remove(), { once: true });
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
