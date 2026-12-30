"use client";

import { useEffect, useRef, useState } from "react";

/* ================================================================
   새벽감자탕 — 원페이지 초안
   - 사진이 준비되면 <ImagePanel> 의 placeholder 그라데이션을
     실제 <Image> 로 교체하면 패럴랙스 효과는 그대로 작동합니다.
   - 주소/전화/가격 등 실제 정보는 TODO 주석 참고.
================================================================ */

/* ---------- 스크롤 리빌: [data-reveal] 요소에 .is-visible 부여 ---------- */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ---------- 스크롤 진행도 (0~1): 밤 → 새벽 배경 전환에 사용 ---------- */
function useScrollProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.body.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(window.scrollY / max, 1) : 0);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return progress;
}

/* ---------- 숫자 카운트업 ---------- */
function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 1600;
        const tick = (now: number) => {
          const t = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setVal(Math.round(to * eased));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref}>
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ---------- 풀블리드 이미지 패널 (패럴랙스 + 줌) ----------
   TODO: 사진 나오면 placeholder div 자리에
   <Image src="/photos/xxx.jpg" fill className="object-cover" alt="..." />
   를 넣으면 됩니다. 패럴랙스 래퍼는 그대로 둘 것. */
function ImagePanel({
  label,
  caption,
  tone,
}: {
  label: string;
  caption: string;
  tone: "broth" | "bone" | "ember";
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const wrap = wrapRef.current;
        const img = imgRef.current;
        if (!wrap || !img) return;
        const rect = wrap.getBoundingClientRect();
        const vh = window.innerHeight;
        // 뷰포트 중앙 기준 -1 ~ 1
        const t = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
        const clamped = Math.max(-1, Math.min(1, t));
        img.style.transform = `translateY(${clamped * -7}%) scale(${1.18 - Math.abs(clamped) * 0.06})`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const tones = {
    broth:
      "radial-gradient(120% 90% at 50% 100%, #c96f2e 0%, #7a3d14 42%, #1a1510 100%)",
    bone: "radial-gradient(110% 100% at 30% 20%, #4a3f2e 0%, #241e16 55%, #0e0c09 100%)",
    ember:
      "radial-gradient(130% 110% at 70% 80%, #b5402c 0%, #5c2012 48%, #140a07 100%)",
  };

  return (
    <section
      ref={wrapRef}
      className="relative h-[72vh] md:h-[88vh] overflow-hidden"
    >
      <div
        ref={imgRef}
        className="absolute inset-0 will-change-transform"
        style={{ background: tones[tone], transform: "scale(1.18)" }}
      >
        {/* placeholder 안내 — 실제 사진 넣으면 이 div 통째로 삭제 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="rounded-full border border-dashed border-bone/30 px-5 py-2 text-xs tracking-[0.3em] text-bone/40">
            📷 {label} 사진 교체 자리
          </span>
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent to-night/60" />
      <figcaption className="absolute bottom-10 left-6 md:left-16" data-reveal>
        <p className="reveal font-display text-2xl md:text-4xl font-bold text-bone drop-shadow-lg">
          {caption}
        </p>
      </figcaption>
    </section>
  );
}

/* ================================================================ */

export default function Home() {
  useReveal();
  const progress = useScrollProgress();
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroShift, setHeroShift] = useState(0);

  // 히어로 패럴랙스: 타이틀이 배경보다 느리게 올라감
  useEffect(() => {
    const onScroll = () => setHeroShift(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <main className="relative font-body">
      {/* 새벽이 밝아오는 배경: 스크롤할수록 남빛 → 동트는 주황 */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 transition-opacity"
        style={{
          opacity: progress * 0.85,
          background:
            "linear-gradient(to top, rgba(201,111,46,0.35) 0%, rgba(22,35,58,0.9) 55%, #0c1322 100%)",
        }}
      />

      {/* ---------- 상단 네비 ---------- */}
      <header className="fixed top-0 z-50 flex w-full items-center justify-between px-6 py-5 md:px-12">
        <a href="#top" className="font-display text-lg font-bold tracking-wider">
          새벽감자탕
        </a>
        <nav className="hidden gap-8 text-sm text-bone/70 md:flex">
          <a href="#story" className="hover:text-broth">이야기</a>
          <a href="#menu" className="hover:text-broth">메뉴</a>
          <a href="#visit" className="hover:text-broth">오시는 길</a>
        </nav>
        {/* TODO: 실제 전화번호로 교체 */}
        <a
          href="tel:02-000-0000"
          className="rounded-full border border-broth/60 px-4 py-1.5 text-sm text-broth transition hover:bg-broth hover:text-night"
        >
          전화 주문
        </a>
      </header>

      {/* ---------- 히어로 ---------- */}
      <section
        id="top"
        ref={heroRef}
        className="relative flex h-svh flex-col items-center justify-center overflow-hidden text-center"
      >
        {/* 김 피어오르는 효과 */}
        {[
          { left: "22%", w: 180, dur: "8s", delay: "0s", drift: "40px" },
          { left: "48%", w: 260, dur: "11s", delay: "2s", drift: "-30px" },
          { left: "68%", w: 150, dur: "9s", delay: "4.5s", drift: "50px" },
          { left: "35%", w: 200, dur: "13s", delay: "6s", drift: "-45px" },
        ].map((s, i) => (
          <span
            key={i}
            className="steam"
            style={
              {
                left: s.left,
                width: s.w,
                height: s.w,
                "--dur": s.dur,
                "--delay": s.delay,
                "--drift": s.drift,
              } as React.CSSProperties
            }
          />
        ))}

        <div
          style={{ transform: `translateY(${heroShift * 0.35}px)` }}
          className="px-6 will-change-transform"
        >
          <p className="mb-5 text-sm tracking-[0.5em] text-broth">
            SINCE 새벽 4:00
          </p>
          <h1 className="font-display text-5xl font-extrabold leading-[1.25] md:text-8xl">
            새벽 네 시,
            <br />
            국물이 <span className="text-broth">끓기 시작한다</span>
          </h1>
          <p className="mx-auto mt-8 max-w-md text-base leading-relaxed text-bone/60 md:text-lg">
            남들이 잠든 시간부터 우려낸 사골 육수.
            <br />
            뽀얗게 우러난 진심을 한 그릇에 담았습니다.
          </p>
        </div>

        <div className="scroll-cue absolute bottom-10 text-bone/50">
          <span className="block text-xs tracking-[0.4em]">SCROLL</span>
          <span className="mt-1 block text-xl">↓</span>
        </div>
      </section>

      {/* ---------- 이미지 패널 1 ---------- */}
      <ImagePanel
        tone="broth"
        label="끓는 감자탕 솥"
        caption="“24시간, 불 앞을 지킵니다”"
      />

      {/* ---------- 브랜드 스토리 ---------- */}
      <section id="story" className="mx-auto max-w-3xl px-6 py-28 md:py-40">
        <p className="reveal mb-4 text-sm tracking-[0.4em] text-broth" data-reveal>
          우리의 새벽
        </p>
        <h2
          className="reveal font-display text-3xl font-bold leading-snug md:text-5xl"
          data-reveal
        >
          좋은 국물에는
          <br />
          지름길이 없습니다
        </h2>
        <div
          className="reveal mt-10 space-y-6 text-base leading-loose text-bone/70 md:text-lg"
          data-reveal
        >
          {/* TODO: 사장님 실제 스토리로 교체 */}
          <p>
            매일 새벽 네 시, 가장 먼저 불을 켭니다. 국내산 돼지등뼈를 찬물에
            담가 핏물을 빼고, 한 번 삶아 잡내를 걷어낸 뒤에야 비로소 육수가
            시작됩니다.
          </p>
          <p>
            센 불과 약한 불을 오가며 꼬박 하루. 뽀얗게 우러난 국물에 묵은지와
            감자, 들깨와 깻잎을 더하면 — 새벽감자탕의 하루가 완성됩니다.
          </p>
        </div>
      </section>

      {/* ---------- 숫자 밴드 ---------- */}
      <section className="border-y border-bone/10 bg-night-soft/40 py-20">
        <div className="mx-auto grid max-w-4xl grid-cols-1 gap-12 px-6 text-center md:grid-cols-3">
          {[
            { n: 24, suffix: "시간", label: "매일 우려내는 사골 육수" },
            { n: 100, suffix: "%", label: "국내산 돼지등뼈" },
            { n: 15, suffix: "년", label: "한 자리를 지킨 시간" }, // TODO: 실제 연차
          ].map((s) => (
            <div key={s.label} className="reveal" data-reveal>
              <p className="font-display text-5xl font-extrabold text-broth md:text-6xl">
                <CountUp to={s.n} suffix={s.suffix} />
              </p>
              <p className="mt-3 text-sm text-bone/60">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- 메뉴 ---------- */}
      <section id="menu" className="mx-auto max-w-5xl px-6 py-28 md:py-40">
        <p className="reveal mb-4 text-sm tracking-[0.4em] text-broth" data-reveal>
          대표 메뉴
        </p>
        <h2
          className="reveal font-display text-3xl font-bold md:text-5xl"
          data-reveal
        >
          오늘 새벽에 끓인 것들
        </h2>
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* TODO: 실제 메뉴·가격으로 교체 */}
          {[
            {
              name: "감자탕",
              desc: "묵은지와 들깨가 어우러진 대표 메뉴 (소·중·대)",
              price: "28,000원~",
            },
            {
              name: "뼈해장국",
              desc: "새벽 육수 그대로, 속을 풀어주는 한 그릇",
              price: "11,000원",
            },
            {
              name: "뼈찜",
              desc: "매콤하게 조려낸 등뼈에 치즈 사리까지",
              price: "32,000원~",
            },
          ].map((m, i) => (
            <div
              key={m.name}
              className="menu-card reveal rounded-2xl border border-bone/15 p-8"
              data-reveal
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <h3 className="font-display text-2xl font-bold">{m.name}</h3>
              <p className="mt-3 min-h-12 text-sm leading-relaxed text-bone/60">
                {m.desc}
              </p>
              <p className="mt-6 text-lg font-semibold text-broth">{m.price}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- 이미지 패널 2 ---------- */}
      <ImagePanel
        tone="ember"
        label="테이블 위 한 상"
        caption="“새벽의 한 그릇이 하루를 깨운다”"
      />

      {/* ---------- 오시는 길 ---------- */}
      <section id="visit" className="mx-auto max-w-3xl px-6 py-28 text-center md:py-40">
        <p className="reveal mb-4 text-sm tracking-[0.4em] text-broth" data-reveal>
          오시는 길
        </p>
        <h2
          className="reveal font-display text-3xl font-bold md:text-5xl"
          data-reveal
        >
          언제 와도, 끓고 있습니다
        </h2>
        <div className="reveal mt-10 space-y-3 text-bone/70" data-reveal>
          {/* TODO: 실제 주소·영업시간·전화번호 */}
          <p>서울시 ○○구 ○○로 123, 1층</p>
          <p>매일 00:00 – 24:00 (연중무휴)</p>
          <p className="font-semibold text-bone">02-000-0000</p>
        </div>
        <div
          className="reveal mt-10 flex h-64 items-center justify-center rounded-2xl border border-dashed border-bone/20 text-sm text-bone/40"
          data-reveal
        >
          🗺 지도(네이버/카카오) 임베드 자리
        </div>
        <a
          href="tel:02-000-0000"
          className="reveal mt-12 inline-block rounded-full bg-broth px-10 py-4 text-lg font-bold text-night transition hover:bg-ember"
          data-reveal
        >
          전화로 예약·포장 주문
        </a>
      </section>

      {/* ---------- 푸터 ---------- */}
      <footer className="border-t border-bone/10 px-6 py-10 text-center text-sm text-bone/40">
        <p className="font-display text-base text-bone/60">새벽감자탕</p>
        <p className="mt-2">
          © 2026 새벽감자탕 · 인스타그램 @saebyeok_gamjatang{/* TODO */}
        </p>
      </footer>
    </main>
  );
}
