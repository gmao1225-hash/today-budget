"use client";

import { useEffect, useRef, useState } from "react";
import { type Spend, daysLeft, todayLeft, todayStr } from "@/lib/budget";

type Data = { allowance: number; payday: string; spends: Spend[] };
const KEY = "today-budget";
const won = (n: number) => n.toLocaleString("ko-KR") + "원";

// 링크를 넣으면 하단에 버튼이 나타남 (비어 있으면 숨김)
const DONATE_URL = ""; // 예: 토스 익명 송금 링크, Buy Me a Coffee
const FEEDBACK_URL = ""; // 예: 구글 폼 링크

// 숫자가 바뀔 때 이전 값에서 새 값으로 0.6초 동안 굴러가게 함 (토스식 카운트)
function useCountUp(target: number) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = target;
      setShown(target);
      return;
    }
    const start = performance.now();
    const begin = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 600);
      const v = Math.round(begin + (target - begin) * (1 - (1 - t) ** 3));
      setShown(v);
      from.current = v;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

const input =
  "h-14 w-full rounded-2xl bg-surface px-4 text-lg text-ink placeholder:text-ink-subtle outline-none focus:bg-canvas focus:ring-2 focus:ring-primary";
const primaryBtn =
  "h-14 rounded-2xl bg-primary text-[17px] font-bold text-ink transition active:scale-[0.97] active:bg-primary-strong";

export default function Home() {
  const [data, setData] = useState<Data | null>(null);
  const [loaded, setLoaded] = useState(false);

  // localStorage는 브라우저에만 있어서 화면이 뜬 뒤에 읽는다
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) setData(JSON.parse(saved));
    setLoaded(true);
  }, []);

  const save = (d: Data | null) => {
    setData(d);
    if (d) localStorage.setItem(KEY, JSON.stringify(d));
    else localStorage.removeItem(KEY);
  };

  if (!loaded) return null;
  return data ? <Main data={data} save={save} /> : <Setup save={save} />;
}

function Setup({ save }: { save: (d: Data) => void }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col bg-canvas px-6 pt-20 pb-8">
      <form
        className="rise flex flex-1 flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const allowance = Number(f.get("allowance"));
          const payday = String(f.get("payday"));
          if (allowance > 0 && payday) save({ allowance, payday, spends: [] });
        }}
      >
        <h1 className="font-cute text-[38px] leading-tight">
          오늘 얼마<br />써도 될까요?
        </h1>
        <p className="mt-3 text-[17px] text-ink-muted">용돈이랑 다음 용돈날만 알려 주세요 🐷</p>

        <label className="mt-12 block">
          <span className="text-sm text-ink-muted">남은 용돈</span>
          <input name="allowance" type="number" inputMode="numeric" min={1} required placeholder="300,000원"
            className={`${input} mt-2 tabular-nums`} />
        </label>
        <label className="mt-6 block">
          <span className="text-sm text-ink-muted">다음 용돈 받는 날</span>
          <input name="payday" type="date" required min={todayStr()} className={`${input} mt-2`} />
        </label>

        <button className={`${primaryBtn} mt-auto w-full`}>시작하기</button>
      </form>
    </main>
  );
}

function Main({ data, save }: { data: Data; save: (d: Data | null) => void }) {
  const [amount, setAmount] = useState("");
  const [toast, setToast] = useState("");
  const today = todayStr();
  const { perDay, spentToday, left } = todayLeft(data.allowance, data.payday, data.spends, today);
  const shown = useCountUp(left);
  const todaySpends = data.spends.filter((s) => s.date === today);
  // 남은 비율에 따라 기분 이모지: 넉넉 → 아슬 → 초과
  const mood = left < 0 ? "😱" : left >= perDay / 2 ? "😎" : "🥲";
  const used = perDay > 0 ? Math.min(1, spentToday / perDay) : 1;

  return (
    <main className="mx-auto w-full max-w-md flex-1 space-y-3 px-4 pt-14 pb-10">
      {/* 큰 숫자 카드: 흰 카드 하나에 핵심 숫자 하나 */}
      <section className="rise rounded-[28px] bg-canvas p-7">
        <div className="flex items-start justify-between">
          <p className="text-[15px] text-ink-muted">💸 오늘 쓸 수 있는 돈</p>
          <span className="text-4xl" aria-hidden>{mood}</span>
        </div>
        <p className={`font-cute text-[56px] leading-none tabular-nums ${shown < 0 ? "text-danger" : ""}`}
          aria-live="polite">
          {won(shown)}
        </p>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-surface" role="progressbar"
          aria-label="오늘 예산 사용량" aria-valuenow={Math.round(used * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className={`h-full rounded-full transition-[width] duration-500 ${left < 0 ? "bg-danger" : "bg-primary"}`}
            style={{ width: `${used * 100}%` }} />
        </div>
        <div className="mt-3 flex justify-between text-[13px] text-ink-muted tabular-nums">
          <span>{won(spentToday)} 씀</span>
          <span>하루 {won(perDay)}</span>
        </div>
        <button
          onClick={async () => {
            const text = left < 0 ? `오늘 벌써 ${won(-left)} 초과했어요 😇 너는 오늘 얼마 써도 돼?`
              : `나 오늘 ${won(left)}까지 쓸 수 있대 😎 너는 오늘 얼마 써도 돼?`;
            const url = location.origin;
            // 폰은 공유창(카톡·인스타 등), 공유창이 없는 PC는 링크 복사
            if (navigator.share) {
              try { await navigator.share({ text, url }); } catch { /* 사용자가 공유창을 닫음 */ }
              return;
            }
            try {
              await navigator.clipboard.writeText(`${text} ${url}`);
              setToast("링크를 복사했어요");
            } catch {
              setToast("복사하지 못했어요");
            }
            setTimeout(() => setToast(""), 2000);
          }}
          className="mt-5 h-12 w-full rounded-2xl bg-primary-weak text-[15px] font-bold text-ink transition active:scale-[0.97]"
        >
          친구한테 공유하기
        </button>
      </section>

      <section className="rise grid grid-cols-2 gap-3" style={{ animationDelay: "60ms" }}>
        <div className="rounded-3xl bg-canvas p-5">
          <p className="text-[13px] text-ink-muted">📅 용돈날까지</p>
          <p className="mt-1 font-cute text-[28px] tabular-nums">{daysLeft(today, data.payday)}일</p>
        </div>
        <div className="rounded-3xl bg-canvas p-5">
          <p className="text-[13px] text-ink-muted">🎁 다음 용돈날</p>
          <p className="mt-1 font-cute text-[28px] tabular-nums">{data.payday.slice(5).replace("-", ".")}</p>
        </div>
      </section>

      <section className="rise rounded-3xl bg-canvas p-5" style={{ animationDelay: "120ms" }}>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const n = Number(amount);
            if (n > 0) save({ ...data, spends: [...data.spends, { amount: n, date: today }] });
            setAmount("");
          }}
        >
          <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" inputMode="numeric" min={1}
            placeholder="방금 쓴 돈" aria-label="방금 쓴 돈" className={`${input} tabular-nums`} />
          <button className={`${primaryBtn} shrink-0 px-6`}>썼어요</button>
        </form>

        {todaySpends.length > 0 && (
          <ul className="mt-4 divide-y divide-surface">
            {todaySpends.map((s, i) => (
              <li key={i} className="flex justify-between py-3 text-[15px]">
                <span className="text-body">오늘 지출</span>
                <span className="font-semibold tabular-nums">-{won(s.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {(DONATE_URL || FEEDBACK_URL) && (
        <section className="grid grid-cols-2 gap-3 pt-6">
          {DONATE_URL && (
            <a href={DONATE_URL} target="_blank" rel="noopener noreferrer"
              className="flex h-12 items-center justify-center rounded-2xl bg-canvas text-[15px] font-semibold text-body active:scale-[0.97] transition">
              ☕ 커피 사주기
            </a>
          )}
          {FEEDBACK_URL && (
            <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer"
              className="flex h-12 items-center justify-center rounded-2xl bg-canvas text-[15px] font-semibold text-body active:scale-[0.97] transition">
              💬 의견 보내기
            </a>
          )}
        </section>
      )}

      {toast && (
        <div role="status" className="fixed inset-x-0 bottom-8 mx-auto w-fit rounded-full bg-ink px-5 py-3 text-[15px] text-white shadow-[0_8px_24px_rgba(43,26,14,0.2)]">
          {toast}
        </div>
      )}

      <footer className="flex items-center justify-between px-2 pt-4 text-[13px] text-ink-subtle">
        <span>기록은 이 기기에만 저장돼요</span>
        <button onClick={() => confirm("기록을 모두 지우고 처음부터 할까요?") && save(null)} className="underline">
          처음부터
        </button>
      </footer>
    </main>
  );
}
