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
});

// 첫 화면 배경 영상: 소리 없이 자동 반복한다. 움직임 줄이기를 켠 기기에서는 멈춘 채로 둔다
const bg = $('#bg');
if (bg) {
  const label = () => { $('#bgb').textContent = bg.paused ? '배경 영상 재생' : '배경 영상 멈추기'; };
  bg.onplay = bg.onpause = label;
  $('#bgb').onclick = () => bg.paused ? bg.play() : bg.pause();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { bg.autoplay = false; bg.pause(); }
  label();
}

// 홍보영상: 누르면 재생한다. 앞부분을 미리 못 받은 영상은 기본 조작 막대만으로는 화면을 눌러도 재생되지 않아 단추를 얹었다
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

// 블로그 새 글: blog.json은 GitHub 작업(.github/workflows/blog.yml)이 2시간마다 고친다
const blog = $('#blog');
if (blog) {
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const post = p => {
    const a = el('a', { href: `https://blog.naver.com/toad9328/${p.no}`, target: '_blank', rel: 'noopener' });
    // 네이버 사진은 다른 사이트에서 부르면 막힐 수 있어 출처를 보내지 않는다
    if (p.img) a.append(el('img', { referrerPolicy: 'no-referrer', loading: 'lazy', alt: '', width: 92, height: 92, src: p.img }));
    a.append(el('span', {}, el('b', { textContent: p.title }), el('time', { dateTime: p.date, textContent: p.date.replaceAll('-', '. ') })));
    return el('li', {}, a);
  };
  fetch('blog.json').then(r => r.json()).then(groups => groups.filter(g => g.posts.length).forEach(g =>
    blog.append(el('div', {}, el('h4', { textContent: g.name }), el('ul', {}, ...g.posts.map(post))))
  )).catch(() => {});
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

// 바닥글 로고 옆 방문 수: 사이트 전체 누적. 못 불러오면 아무것도 보이지 않는다
// GoatCounter는 같은 주소의 답을 4시간 저장해 두므로, 집계를 시작하기 전 날짜(1970~2023년)를 매번 바꿔 넣어 새로 세게 한다
// shortcut: 열 때마다 새로 센다, 방문이 하루 수천 회가 되면 10분마다 바뀌는 날짜로 고친다
const since = new Date(Math.random() * 1.7e12).toISOString().slice(0, 10);
fetch(`https://ssggedu.goatcounter.com/counter/TOTAL.json?start=${since}`).then(r => r.json()).then(({ count }) => {
  const n = Number(count.replace(/\D/g, ''));
  if (!n) return;
  const e = Object.assign(document.createElement('span'), { className: 'visits num', textContent: '누적 방문 ' });
  e.append(Object.assign(document.createElement('b'), { textContent: n.toLocaleString('ko-KR') }));
  $('footer .logo').after(e);
}).catch(() => {});
