"""네이버 블로그의 공지 · 교육뉴스(입시뉴스 포함) · 영어교실 글을 2개씩 골라 blog.json에 적는다.

목록을 받지 못하면 오류로 끝나고 blog.json은 그대로 남는다.
shortcut: 네이버 모바일 화면이 쓰는 비공식 주소라 예고 없이 바뀔 수 있다. 막히면 rss.blog.naver.com으로 바꾼다(공지 구분은 없음).
"""
import html
import json
import re
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

BLOG = "toad9328"
OUT = Path(__file__).resolve().parent.parent / "blog.json"


def get(path):
    req = urllib.request.Request(
        f"https://m.blog.naver.com/{path}",
        headers={"User-Agent": "Mozilla/5.0", "Referer": f"https://m.blog.naver.com/{BLOG}"},
    )
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode("utf-8")


def pick(notices, news, english):
    """공지를 먼저 고르고, 공지로 나온 글은 다른 칸에서 뺀다."""
    if not news or not english:
        raise ValueError("교육뉴스나 영어교실 목록이 비어 있음")
    seen, out = set(), []
    for name, posts in (("공지", notices), ("교육뉴스", news), ("영어교실", english)):
        chosen = [p for p in posts if p["logNo"] not in seen and p.get("postOpenType", "ALL_OPEN") == "ALL_OPEN"][:2]
        seen.update(p["logNo"] for p in chosen)
        out.append((name, chosen))
    return out


def card(p):
    m = re.search(r'<meta property="og:image" content="(https://[^"]+)"', get(f"{BLOG}/{p['logNo']}"))
    day = datetime.fromtimestamp(p["addDate"] / 1000, timezone(timedelta(hours=9)))
    return {
        "no": p["logNo"],
        "title": html.unescape(p["titleWithInspectMessage"]),
        "date": day.strftime("%Y-%m-%d"),
        "img": html.unescape(m[1]) if m else "",
    }


def main():
    def api(path):
        return json.loads(get(f"api/blogs/{BLOG}/{path}"))["result"]

    def category(no):
        return api(f"post-list?categoryNo={no}&itemCount=10&page=1")["items"]

    # 교육뉴스(19) 칸에는 입시뉴스(25)도 함께 최신순으로 싣는다
    news = sorted(category(19) + category(25), key=lambda p: p["addDate"], reverse=True)
    groups = pick(api("notice-post-list")["noticePostViewList"], news, category(22))
    data = [{"name": name, "posts": [card(p) for p in posts]} for name, posts in groups]
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(OUT.read_text(encoding="utf-8"))


def check():
    post = lambda n, **k: {"logNo": n, **k}
    got = pick([post(1), post(2, postOpenType="PRIVATE"), post(3)], [post(3), post(4), post(5), post(6)], [post(7)])
    assert [[p["logNo"] for p in ps] for _, ps in got] == [[1, 3], [4, 5], [7]]


if __name__ == "__main__":
    check()
    main()
