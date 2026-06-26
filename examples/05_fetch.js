/* =========================================================
   05. fetch での通信

   実行： node 05_fetch.js
   ねらい：実際にサーバーからデータを取得する一連の流れを学ぶ
   ※ インターネット接続が必要。
   ※ Node.js は v18 以降なら fetch がそのまま使えます。
   ========================================================= */

// テスト用の無料 API（JSONPlaceholder）を利用
const URL = "https://jsonplaceholder.typicode.com/users/1";

// --- (1) async / await で書く（おすすめ）---
async function fetchUser() {
  try {
    console.log("リクエスト送信中…");

    // ① サーバーにリクエストを送り、応答が返るまで待つ
    const response = await fetch(URL);

    // ② 通信が成功したか確認（404 や 500 はここで弾く）
    if (!response.ok) {
      throw new Error("通信エラー ステータス：" + response.status);
    }

    // ③ 受け取ったデータを JSON に変換（これも非同期なので await）
    const user = await response.json();

    // ④ 必要な情報を取り出して使う
    console.log("取得成功！");
    console.log("名前 :", user.name);
    console.log("メール:", user.email);
    console.log("会社 :", user.company.name);
  } catch (error) {
    console.log("取得に失敗:", error.message);
  }
}

fetchUser();

/*
  ▼ 参考：同じ処理を then で書くとこうなる

  fetch(URL)
    .then((response) => {
      if (!response.ok) throw new Error("通信エラー:" + response.status);
      return response.json();   // 次の then に JSON を渡す
    })
    .then((user) => {
      console.log("名前:", user.name);
    })
    .catch((error) => {
      console.log("取得に失敗:", error.message);
    });

  → async / await の方が「上から下に読める」ので分かりやすい。
*/
