"use strict";

/* =========================================================
   非同期通信デモ
   ボタンを押すと、各処理がどの順番で実行されるかをログに表示します。
   ※ このファイルは「ブラウザ用」です。画面のログにも表示するため
     log() という独自関数を使っていますが、中身は console.log と同じ感覚で読めます。
   ========================================================= */

// ----- ログ表示の準備 -----
const logEl = document.getElementById("log");

/**
 * 画面のログエリアに1行追加する関数
 * @param {string} message 表示する文字
 * @param {string} type    色分け用の種別（info/start/success/error/wait）
 */
function log(message, type = "info") {
  // 現在時刻（時:分:秒.ミリ秒）を作る
  const now = new Date();
  const time =
    String(now.getHours()).padStart(2, "0") + ":" +
    String(now.getMinutes()).padStart(2, "0") + ":" +
    String(now.getSeconds()).padStart(2, "0") + "." +
    String(now.getMilliseconds()).padStart(3, "0");

  const line = document.createElement("div");
  line.className = "log-line log-" + type;
  line.innerHTML = `<span class="log-time">${time}</span>${message}`;
  logEl.appendChild(line);
  logEl.scrollTop = logEl.scrollHeight; // 自動で一番下までスクロール

  // 開発者ツールのコンソールにも出す
  console.log(message);
}

/** 指定ミリ秒だけ待つ Promise を返す便利関数（デモで何度も使う） */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* =========================================================
   ① 同期 vs 非同期（実行順）
   setTimeout は「予約だけして次に進む」ことを確認する
   ========================================================= */
function demoOrder() {
  log("A：最初の処理（同期）", "start");

  setTimeout(() => {
    log("B：1秒後に実行される処理（非同期）", "success");
  }, 1000);

  log("C：最後の処理（同期）", "start");
  log("→ 予約だけして先に進むので A → C → B の順になります", "info");
}

/* =========================================================
   ② コールバック地獄
   「終わったら次の関数を呼ぶ」を入れ子で書くと深くなる
   ========================================================= */
function demoCallback() {
  log("ログイン開始…", "wait");

  // 1秒ごとに次のコールバックを呼んでいく（入れ子がどんどん深くなる）
  setTimeout(() => {
    log("①ログイン完了 → データ取得へ", "info");
    setTimeout(() => {
      log("②データ取得完了 → 画面更新へ", "info");
      setTimeout(() => {
        log("③画面更新完了 → 通知送信へ", "info");
        setTimeout(() => {
          log("④通知送信完了！（ネストが深くて読みにくい…）", "success");
        }, 800);
      }, 800);
    }, 800);
  }, 800);
}

/* =========================================================
   ③ Promise（then / catch）
   resolve されると then、reject されると catch が呼ばれる
   ========================================================= */

/** 注文した品物を1秒後に届ける Promise を作る関数 */
function createOrder(shouldSucceed) {
  return new Promise((resolve, reject) => {
    log("注文を受け付けました（1秒お待ちください）", "wait");
    setTimeout(() => {
      if (shouldSucceed) {
        resolve("ピザ🍕"); // 成功：商品を渡す
      } else {
        reject("在庫切れ😢"); // 失敗：理由を渡す
      }
    }, 1000);
  });
}

function demoPromiseOk() {
  createOrder(true)
    .then((item) => {
      log("成功！受け取った商品： " + item, "success");
    })
    .catch((reason) => {
      log("失敗… 理由： " + reason, "error");
    })
    .finally(() => {
      log("（成功でも失敗でも、最後に finally が動きます）", "info");
    });
}

function demoPromiseNg() {
  createOrder(false)
    .then((item) => {
      log("成功！受け取った商品： " + item, "success");
    })
    .catch((reason) => {
      log("失敗… 理由： " + reason, "error");
    })
    .finally(() => {
      log("（成功でも失敗でも、最後に finally が動きます）", "info");
    });
}

/* =========================================================
   ④ async / await
   ・順番に await ＝ 1つずつ待つ（遅い）
   ・Promise.all  ＝ まとめて待つ（速い）
   ========================================================= */

/** 1秒かけて「ユーザーNの名前」を返す（取得処理のフリ） */
function fetchUserName(n) {
  return new Promise((resolve) => {
    setTimeout(() => resolve("ユーザー" + n), 1000);
  });
}

// 順番に取得：1秒 × 3回 ＝ 約3秒かかる
async function demoAwaitSerial() {
  log("【順番に取得】開始（合計およそ3秒かかります）", "start");

  const name1 = await fetchUserName(1); // 1秒待つ
  log("取得： " + name1, "info");

  const name2 = await fetchUserName(2); // さらに1秒待つ
  log("取得： " + name2, "info");

  const name3 = await fetchUserName(3); // さらに1秒待つ
  log("取得： " + name3, "info");

  log("完了！1つずつ待ったので遅い", "success");
}

// まとめて取得：3つ同時に走らせるので約1秒で終わる
async function demoAwaitParallel() {
  log("【まとめて取得】開始（同時に走らせるのでおよそ1秒）", "start");

  // 3つの取得を同時にスタートし、全部終わるのを待つ
  const names = await Promise.all([
    fetchUserName(1),
    fetchUserName(2),
    fetchUserName(3),
  ]);

  log("取得： " + names.join(" / "), "info");
  log("完了！同時に走らせたので速い", "success");
}

/* =========================================================
   ⑤ fetch（実際の通信）
   テスト用 API からユーザー情報を取得する
   ========================================================= */
async function demoFetch() {
  log("サーバーにリクエスト送信中…", "wait");
  try {
    // ① リクエストを送り、応答が返るまで待つ
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/users/1"
    );

    // ② 通信が成功したか確認（404 などはここで弾く）
    if (!response.ok) {
      throw new Error("通信エラー ステータス：" + response.status);
    }

    // ③ 受け取ったデータを JSON に変換（これも非同期なので await）
    const user = await response.json();

    log("取得成功！", "success");
    log("名前： " + user.name, "info");
    log("メール： " + user.email, "info");
    log("会社： " + user.company.name, "info");
  } catch (error) {
    log("取得に失敗： " + error.message, "error");
    log("（インターネットに接続しているか確認してください）", "info");
  }
}

/* =========================================================
   ⑥ Promise の便利メソッド（all / allSettled / race / any）
   複数の Promise をまとめて扱う4つの方法のちがいを見る
   ========================================================= */

/** ms ミリ秒後に value で成功する Promise（成功タスクのフリ） */
function succeedAfter(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/** ms ミリ秒後に reason で失敗する Promise（失敗タスクのフリ） */
function failAfter(ms, reason) {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new Error(reason)), ms)
  );
}

// all：全部成功すれば配列。1つでも失敗したら即 catch（残りは待たない）
async function demoAll() {
  log("Promise.all：全部成功するまで待つ（1つでも失敗で即終了）", "start");
  try {
    const results = await Promise.all([
      succeedAfter(800, "A"),
      failAfter(400, "Bで失敗"),
      succeedAfter(1200, "C"),
    ]);
    log("全部成功： " + results.join(" / "), "success");
  } catch (error) {
    log("1つでも失敗で即終了： " + error.message, "error");
  }
}

// allSettled：成功も失敗も全部待って、結果を一覧で受け取る
async function demoAllSettled() {
  log("Promise.allSettled：成功も失敗も全部待つ", "start");
  const results = await Promise.allSettled([
    succeedAfter(800, "A"),
    failAfter(400, "Bで失敗"),
    succeedAfter(1200, "C"),
  ]);
  results.forEach((result, i) => {
    if (result.status === "fulfilled") {
      log(`${i}: 成功 → ` + result.value, "success");
    } else {
      log(`${i}: 失敗 → ` + result.reason.message, "error");
    }
  });
  log("全員の結果がそろいました", "info");
}

// race：一番早く決着したもの（成功・失敗どちらでも）を採用
async function demoRace() {
  log("Promise.race：一番早く決着したものを採用（早い失敗を混ぜています）", "start");
  try {
    const winner = await Promise.race([
      failAfter(400, "速い失敗"),
      succeedAfter(900, "遅い成功"),
    ]);
    log("最初に決着： " + winner, "success");
  } catch (error) {
    log("最初に決着（失敗）： " + error.message, "error");
  }
}

// any：一番早く成功したものを採用。失敗は無視。全部失敗なら AggregateError
async function demoAny() {
  log("Promise.any：一番早く成功したものを採用（失敗は無視）", "start");
  try {
    const winner = await Promise.any([
      failAfter(400, "Aで失敗"),
      succeedAfter(900, "Bが成功"),
      succeedAfter(1300, "Cが成功"),
    ]);
    log("最初の成功： " + winner, "success");
  } catch (error) {
    // 全部失敗したときだけここに来る（error.errors に全失敗理由が入る）
    log("全部失敗： " + error.constructor.name, "error");
  }
}

/* =========================================================
   ボタンと処理を結びつける
   ========================================================= */
const demos = {
  order: demoOrder,
  callback: demoCallback,
  "promise-ok": demoPromiseOk,
  "promise-ng": demoPromiseNg,
  "await-serial": demoAwaitSerial,
  "await-parallel": demoAwaitParallel,
  fetch: demoFetch,
  all: demoAll,
  allSettled: demoAllSettled,
  race: demoRace,
  any: demoAny,
};

document.querySelectorAll(".btn[data-demo]").forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.demo; // data-demo の値
    log("──────── ボタン：" + button.textContent + " ────────", "start");
    demos[name](); // 対応する関数を実行
  });
});

// ログクリアボタン
document.getElementById("clear-log").addEventListener("click", () => {
  logEl.innerHTML = "";
});
