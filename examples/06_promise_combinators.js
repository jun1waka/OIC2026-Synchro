/* =========================================================
   06. Promise の便利メソッド（all / allSettled / race / any）

   実行： node 06_promise_combinators.js
   ねらい：複数の Promise をまとめて扱う4つの方法の「ちがい」を学ぶ
          ・all        … 全部成功で次へ。1つでも失敗したら即失敗
          ・allSettled … 成功も失敗も全部待って、結果を一覧で受け取る
          ・race       … 一番早く決着（成功でも失敗でも）したものを採用
          ・any        … 一番早く成功したものを採用。全部失敗なら失敗
   ========================================================= */

// 指定ミリ秒後に resolve する Promise（成功するタスクのフリ）
function succeedAfter(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

// 指定ミリ秒後に reject する Promise（失敗するタスクのフリ）
function failAfter(ms, reason) {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(reason)), ms);
  });
}

// --- (1) Promise.all：全部成功すれば結果の配列。1つでも失敗で即 reject ---
async function demoAll() {
  console.log("\n=== Promise.all ===");

  // すべて成功するケース
  try {
    const results = await Promise.all([
      succeedAfter(300, "A"),
      succeedAfter(100, "B"),
      succeedAfter(200, "C"),
    ]);
    console.log("[all] 全部成功:", results); // ["A", "B", "C"]（元の順番で並ぶ）
  } catch (error) {
    console.log("[all] 失敗:", error.message);
  }

  // 1つでも失敗すると、その時点で catch に飛ぶ（残りは待たない）
  try {
    const results = await Promise.all([
      succeedAfter(300, "A"),
      failAfter(100, "Bで失敗"),
      succeedAfter(200, "C"),
    ]);
    console.log("[all] 全部成功:", results); // ここは実行されない
  } catch (error) {
    console.log("[all] 1つでも失敗で即終了:", error.message);
  }
}

// --- (2) Promise.allSettled：成功も失敗も全部待って、結果を一覧で受け取る ---
async function demoAllSettled() {
  console.log("\n=== Promise.allSettled ===");

  // reject があっても止まらず、全員の結果がそろうのを待つ
  const results = await Promise.allSettled([
    succeedAfter(300, "A"),
    failAfter(100, "Bで失敗"),
    succeedAfter(200, "C"),
  ]);

  // 各要素は { status, value } または { status, reason } になる
  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      console.log(`[allSettled] ${i}: 成功 →`, result.value);
    } else {
      console.log(`[allSettled] ${i}: 失敗 →`, result.reason.message);
    }
  });
}

// --- (3) Promise.race：一番早く決着したものを採用（成功・失敗どちらでも）---
async function demoRace() {
  console.log("\n=== Promise.race ===");

  // 一番早いのが成功なら、その値が返る
  try {
    const winner = await Promise.race([
      succeedAfter(200, "速い成功"),
      succeedAfter(400, "遅い成功"),
    ]);
    console.log("[race] 最初に決着:", winner); // "速い成功"
  } catch (error) {
    console.log("[race] 最初に決着（失敗）:", error.message);
  }

  // 一番早いのが失敗なら、たとえ後から成功があっても失敗になる
  try {
    const winner = await Promise.race([
      failAfter(100, "速い失敗"),
      succeedAfter(300, "遅い成功"),
    ]);
    console.log("[race] 最初に決着:", winner);
  } catch (error) {
    console.log("[race] 最初に決着（失敗）:", error.message); // "速い失敗"
  }
}

// --- (4) Promise.any：一番早く成功したものを採用。全部失敗なら失敗 ---
async function demoAny() {
  console.log("\n=== Promise.any ===");

  // 失敗は無視して、最初に成功したものを返す
  try {
    const winner = await Promise.any([
      failAfter(100, "Aで失敗"),
      succeedAfter(200, "Bが成功"),
      succeedAfter(300, "Cが成功"),
    ]);
    console.log("[any] 最初の成功:", winner); // "Bが成功"
  } catch (error) {
    console.log("[any] 失敗:", error.message);
  }

  // 全部失敗したときだけ AggregateError になる
  try {
    const winner = await Promise.any([
      failAfter(100, "Aで失敗"),
      failAfter(200, "Bで失敗"),
    ]);
    console.log("[any] 最初の成功:", winner);
  } catch (error) {
    // error.errors に各 Promise の失敗理由が配列で入る
    console.log("[any] 全部失敗:", error.constructor.name); // AggregateError
    console.log("[any] 失敗理由:", error.errors.map((e) => e.message));
  }
}

// --- 上から順番に実行 ---
async function main() {
  await demoAll();
  await demoAllSettled();
  await demoRace();
  await demoAny();
  console.log("\nすべてのデモ完了！");
}

main();

/*
  ▼ まとめ（どれを使う？）
  ・all        … 全部そろって初めて意味がある処理（例：3つのデータを合体）
  ・allSettled … 失敗しても他は続行したい・結果を一覧したい（例：複数APIの成否集計）
  ・race       … 一番早い結果だけ欲しい・タイムアウト判定（例：遅すぎたら打ち切り）
  ・any        … どれか1つ成功すればOK（例：複数ミラーから取れた方を使う）
*/
