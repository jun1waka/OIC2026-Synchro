/* =========================================================
   04. async / await

   実行： node 04_async_await.js
   ねらい：Promise を同期処理のように読みやすく書く。
          try/catch でのエラー処理、順番待ち vs まとめ待ちの速度差。
   ========================================================= */

// 指定ミリ秒待つ Promise（時間のかかる処理のフリ）
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 1秒かけて「ユーザーNの名前」を返す
async function fetchUserName(n) {
  await sleep(1000);
  return "ユーザー" + n;
}

// わざと失敗する処理（reject する）
function failTask() {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error("サーバーエラー")), 600);
  });
}

// --- (1) await の基本：結果が返るまで待ってから次へ ---
async function basic() {
  console.log("[基本] 取得開始");
  const name = await fetchUserName(1); // 返ってくるまで待つ
  console.log("[基本] 取得:", name);
}

// --- (2) try / catch でエラーを受け取る ---
async function handleError() {
  try {
    console.log("[エラー処理] 開始");
    const data = await failTask();
    console.log("[エラー処理] 成功:", data); // ここは実行されない
  } catch (error) {
    console.log("[エラー処理] catch でキャッチ:", error.message);
  } finally {
    console.log("[エラー処理] finally は必ず実行される");
  }
}

// --- (3) 順番に待つ：1秒 × 3 ＝ 約3秒（遅い）---
async function waitSerial() {
  console.time("[順番] 所要時間");
  const a = await fetchUserName(1);
  const b = await fetchUserName(2);
  const c = await fetchUserName(3);
  console.log("[順番] 取得:", a, b, c);
  console.timeEnd("[順番] 所要時間"); // 約3000ms
}

// --- (4) まとめて待つ：Promise.all で同時に ＝ 約1秒（速い）---
async function waitParallel() {
  console.time("[まとめ] 所要時間");
  const [a, b, c] = await Promise.all([
    fetchUserName(1),
    fetchUserName(2),
    fetchUserName(3),
  ]);
  console.log("[まとめ] 取得:", a, b, c);
  console.timeEnd("[まとめ] 所要時間"); // 約1000ms
}

// --- 上から順番に実行（それぞれの完了を待ってから次へ）---
async function main() {
  await basic();
  await handleError();
  await waitSerial();
  await waitParallel();
  console.log("すべてのデモ完了！");
}

main();

/*
  ▼ ポイント
  ・async をつけた関数の中でだけ await が使える
  ・await は「Promise の結果が返るまで待つ」
  ・エラー（reject）は try / catch で受け取る
  ・関係ない処理は Promise.all で同時に走らせると速い（[順番] 約3秒 / [まとめ] 約1秒）
*/
