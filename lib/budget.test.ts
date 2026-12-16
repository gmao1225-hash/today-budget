// 실행: node lib/budget.test.ts
import assert from "node:assert";
import { daysLeft, todayLeft } from "./budget.ts";

assert.equal(daysLeft("2026-12-17", "2026-12-25"), 8);
assert.equal(daysLeft("2026-12-30", "2027-01-01"), 2); // 해 넘김
assert.equal(daysLeft("2026-12-26", "2026-12-25"), 1); // 용돈날 지남 → 최소 1일

// 8만원, 8일 남음 → 하루 1만원. 오늘 커피 4,500원 → 5,500원
let r = todayLeft(80000, "2026-12-25", [{ amount: 4500, date: "2026-12-17" }], "2026-12-17");
assert.deepEqual(r, { perDay: 10000, spentToday: 4500, left: 5500 });

// 어제 2만원 씀 → 남은 6만원 / 7일
r = todayLeft(80000, "2026-12-25", [{ amount: 20000, date: "2026-12-17" }], "2026-12-18");
assert.equal(r.perDay, Math.floor(60000 / 7));

console.log("모든 계산 테스트 통과");
