/* =========================================================
   03. Promise（then / catch / チェーン / Promise.all）

   実行： node 03_promise.js
   ねらい：resolve→then、reject→catch、そして縦につなげるチェーンを学ぶ
   ========================================================= */

// --- Promise を返す関数を作る ---
// shouldSucceed が true なら resolve、false なら reject する
function order(item, shouldSucceed) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldSucceed) {
        resolve(item + " を用意できました"); // 成功
      } else {
        reject(item + " は在庫切れです"); // 失敗
      }
    }, 600);
  });
}

// --- (1) 成功するケース：then が呼ばれる ---
order("ピザ", true)
  .then((result) => {
    console.log("成功:", result);
  })
  .catch((reason) => {
    console.log("失敗:", reason);
  });

// --- (2) 失敗するケース：catch が呼ばれる ---
order("寿司", false)
  .then((result) => {
    console.log("成功:", result);
  })
  .catch((reason) => {
    console.log("失敗:", reason);
  });

// --- (3) チェーン：then を縦につなげて順番に処理する ---
order("前菜", true)
  .then((result) => {
    console.log("チェーン1:", result);
    return order("メイン", true); // 次の Promise を return するのがコツ
  })
  .then((result) => {
    console.log("チェーン2:", result);
    return order("デザート", true);
  })
  .then((result) => {
    console.log("チェーン3:", result);
    console.log("→ コース料理 完了！（横に深くならない）");
  })
  .catch((reason) => {
    console.log("どこかで失敗:", reason);
  });

// --- (4) Promise.all：複数を同時に走らせ、全部終わったら受け取る ---
Promise.all([
  order("飲み物A", true),
  order("飲み物B", true),
  order("飲み物C", true),
]).then((results) => {
  console.log("Promise.all 完了:", results);
});

/*
  ▼ ポイント
  ・then は「成功したとき」、catch は「失敗したとき」に動く
  ・then の中で次の Promise を return すると、縦につなげられる（チェーン）
  ・関係ない処理は Promise.all で同時に走らせると速い
  （出力の順番は処理時間によって前後します）
*/
