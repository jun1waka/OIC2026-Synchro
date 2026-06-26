# 非同期通信入門（Promise / async・await）

JavaScript の **非同期処理** を、図と実際に動くプログラムで学ぶための教材です。

> 対象：JavaScript の基本文法（変数・関数・配列・オブジェクト）を一通り学んだ人

---

## この教材で学ぶこと

1. 同期処理と非同期処理のちがい
2. なぜ非同期処理が必要なのか
3. コールバック関数とその問題点（コールバック地獄）
4. Promise（プロミス）の使い方
5. async / await の使い方
6. fetch を使った実際の通信

---

## 1. 同期処理と非同期処理

### 同期処理（synchronous）

プログラムを **上から順番に、1つずつ** 実行する方法です。
1つの処理が終わるまで、次の処理は始まりません。

```js
console.log("1番目");
console.log("2番目");
console.log("3番目");
// 出力： 1番目 → 2番目 → 3番目
```

問題は「**時間のかかる処理**」があったときです。
たとえばサーバーからデータを取ってくる処理に3秒かかるとすると、
その3秒間、**画面が固まって何も操作できなくなります**。

```
[同期処理のイメージ]

データ取得（3秒）━━━━━━━━━━▶ 完了 │ 次の処理
                                  ↑
                       この3秒間、画面は固まる😱
```

### 非同期処理（asynchronous）

時間のかかる処理を **「裏で」進めておき、終わったら教えてもらう** 方法です。
待っている間も、他の処理を進められます。

```
[非同期処理のイメージ]

データ取得を依頼 ─┐
                  │（裏で進行中…）
次の処理を実行 ◀─┘
        ⋮
   データ取得完了！ ◀── 終わったら通知が来る
```

JavaScript では、次のようなものが非同期処理です。

- `setTimeout`（一定時間後に実行）
- `fetch`（サーバーとの通信）
- ファイルの読み込み、画像の読み込み など

---

## 2. 非同期処理の「順番」に注意

非同期処理を理解する最初の関門が、**実行される順番** です。

```js
console.log("A");

setTimeout(() => {
  console.log("B");   // 1秒後に実行される
}, 1000);

console.log("C");
```

直感だと「A → B → C」と思いがちですが、実際の出力は…

```
A
C
B   ← 1秒後
```

`setTimeout` は「1秒後にやってね」と **予約だけして次に進む** ため、
先に `C` が表示され、あとから `B` が表示されます。

➡ デモページの「① 実行順を見る」で実際に確かめてみましょう。

---

## 3. コールバック関数

「処理が終わったら、この関数を呼んでね」と **あとから実行する関数を渡す** 方法です。

```js
// 1秒後に「処理完了」の関数を呼んでもらう
setTimeout(() => {
  console.log("処理完了！");
}, 1000);
```

この「あとから呼ばれる関数」を **コールバック関数** と言います。

### 問題点：コールバック地獄（callback hell）

「Aが終わったらB、Bが終わったらC…」と順番に処理したいとき、
コールバックを入れ子にしていくと、どんどん右に深くなって読みにくくなります。

```js
login(() => {
  fetchData(() => {
    updateScreen(() => {
      sendNotification(() => {
        console.log("やっと完了…");   // ネストが深くてつらい😵
      });
    });
  });
});
```

これを解決するために生まれたのが **Promise** です。

---

## 4. Promise（プロミス）

Promise は「**未来に結果が返ってくることを約束するオブジェクト**」です。

### 3つの状態

| 状態 | 意味 |
|------|------|
| pending（待機）   | まだ結果が出ていない |
| fulfilled（成功） | 処理が成功した（`resolve` が呼ばれた） |
| rejected（失敗）  | 処理が失敗した（`reject` が呼ばれた） |

### Promise の作り方

```js
const promise = new Promise((resolve, reject) => {
  // 時間のかかる処理（ここでは1秒待つ例）
  setTimeout(() => {
    const success = true;
    if (success) {
      resolve("成功データ");   // 成功なら resolve
    } else {
      reject("エラー発生");    // 失敗なら reject
    }
  }, 1000);
});
```

### Promise の使い方（then / catch）

```js
promise
  .then((data) => {
    console.log("成功:", data);   // resolve された値が data に入る
  })
  .catch((error) => {
    console.log("失敗:", error);  // reject された値が error に入る
  })
  .finally(() => {
    console.log("成功・失敗どちらでも最後に実行");
  });
```

### then をつなげる（チェーン）

`then` の中で次の Promise を `return` すると、横に深くならず
**縦に** 処理をつなげられます。コールバック地獄が解消されます。

```js
login()
  .then(() => fetchData())
  .then(() => updateScreen())
  .then(() => sendNotification())
  .then(() => console.log("完了！"))   // ネストせずスッキリ✨
  .catch((err) => console.log("どこかで失敗:", err));
```

### 複数の処理をまとめる4つの方法（all / allSettled / race / any）

複数の非同期処理を **同時に** 走らせて、まとめて扱う方法が4つあります。
「**全部待つのか／一番早いのだけ採用するのか**」「**失敗をどう扱うのか**」がちがいます。

| メソッド | いつ終わる？ | 結果 | 1つ失敗すると？ |
|----------|------------|------|----------------|
| `Promise.all`        | 全部成功したとき | 成功した値の配列 | **即失敗**（残りは待たない） |
| `Promise.allSettled` | 全部決着したとき | 成功・失敗の一覧 | 止まらず最後まで待つ |
| `Promise.race`       | 最初に決着したとき | 最初の1件（成功でも失敗でも） | それが一番早ければ失敗になる |
| `Promise.any`        | 最初に成功したとき | 最初に成功した1件 | 無視して次の成功を待つ |

#### Promise.all：全部そろったら次へ（1つでも失敗したら即終了）

```js
// 全部成功すれば、成功した値が「元の順番で」配列に入る
Promise.all([fetchA(), fetchB(), fetchC()])
  .then(([a, b, c]) => {
    console.log("全部そろった:", a, b, c);
  })
  .catch((err) => {
    // どれか1つでも reject されると、その時点でここに来る
    console.log("どれかが失敗:", err);
  });
```

➡ 例：3つのデータを取得して **合体** したいとき。1つでも欠けたら意味がない処理向き。

#### Promise.allSettled：成功も失敗も全部待って一覧で受け取る

```js
const results = await Promise.allSettled([fetchA(), fetchB(), fetchC()]);
// results = [
//   { status: "fulfilled", value: ... },   // 成功は value
//   { status: "rejected",  reason: ... },  // 失敗は reason
//   { status: "fulfilled", value: ... },
// ]
```

➡ 例：複数のAPIに問い合わせて **成功・失敗を集計** したいとき。失敗しても他は続けたい処理向き。

#### Promise.race：一番早く決着したものを採用（成功・失敗どちらでも）

```js
// 一番早く終わったものが採用される。早いのが失敗なら失敗になる
const winner = await Promise.race([fetchA(), timeout(3000)]);
```

➡ 例：**タイムアウト** 判定。「3秒で返らなければ打ち切り」のような処理向き。

#### Promise.any：一番早く成功したものを採用（全部失敗なら失敗）

```js
// 失敗は無視して、最初に成功したものを返す
// 全部失敗したときだけ AggregateError になる（err.errors に全失敗理由が入る）
const winner = await Promise.any([fetchMirror1(), fetchMirror2(), fetchMirror3()]);
```

➡ 例：複数のミラーサーバーから **取れた方を使う** とき。どれか1つ成功すればOKな処理向き。

---

## 5. async / await

Promise をさらに **同期処理のように分かりやすく書ける** 構文です。
現在の主流の書き方です。

- `async` … 関数の前につける。その関数は Promise を返す関数になる
- `await` … Promise の結果が返ってくるまで「待つ」。`async` 関数の中でだけ使える

### then で書いた場合 vs await で書いた場合

```js
// ▼ then で書く
function process() {
  fetchData()
    .then((data) => {
      console.log(data);
    });
}

// ▼ async / await で書く（読みやすい！）
async function process() {
  const data = await fetchData();   // 結果が返るまで待つ
  console.log(data);
}
```

### エラー処理は try / catch

`await` で待っている Promise が `reject` された場合は、`try / catch` で受け取ります。

```js
async function process() {
  try {
    const data = await fetchData();
    console.log("成功:", data);
  } catch (error) {
    console.log("失敗:", error);
  }
}
```

### 順番に待つ vs まとめて待つ

```js
// ▼ 順番に待つ（合計3秒。1つずつ終わるのを待つ）
const a = await fetchA();   // 1秒待つ
const b = await fetchB();   // さらに1秒待つ
const c = await fetchC();   // さらに1秒待つ

// ▼ まとめて待つ（合計1秒。同時に走らせる。速い！）
const [a, b, c] = await Promise.all([fetchA(), fetchB(), fetchC()]);
```

> ポイント：**お互いに関係のない処理は `Promise.all` で同時に**走らせると速くなります。

---

## 6. fetch で実際に通信する

`fetch` は、サーバーからデータを取得するための関数で、Promise を返します。

```js
async function fetchUser() {
  try {
    // ① サーバーにリクエストを送る（応答が返るまで待つ）
    const response = await fetch("https://jsonplaceholder.typicode.com/users/1");

    // ② 通信が成功したか確認
    if (!response.ok) {
      throw new Error("通信エラー: " + response.status);
    }

    // ③ 受け取ったデータを JSON に変換（これも非同期なので await）
    const user = await response.json();

    console.log("名前:", user.name);
  } catch (error) {
    console.log("取得に失敗:", error);
  }
}
```

> このデモでは、無料のテスト用 API である
> [JSONPlaceholder](https://jsonplaceholder.typicode.com/) を利用しています。

---

## 動かしてみよう

### ブラウザで動かす（おすすめ）

`index.html` をブラウザで開き、ボタンを押すと
**実行される順番がログに表示** されます。
F12 で開発者ツールのコンソールも一緒に見ると理解が深まります。

### Node.js で動かす

`examples/` フォルダ内の各ファイルは、ターミナルから単体で実行できます。

```bash
node examples/01_sync_async.js
node examples/02_callback.js
node examples/03_promise.js
node examples/04_async_await.js
node examples/05_fetch.js
node examples/06_promise_combinators.js
```

---

## ファイル構成

```
非同期通信/
├── README.md                  この解説
├── index.html                 対話型デモのトップページ
├── css/
│   └── style.css              デモページの見た目
├── js/
│   └── demo.js                デモの動作（コメント多め）
└── examples/                  Node.js でも動く単体サンプル
    ├── 01_sync_async.js       同期 vs 非同期（実行順）
    ├── 02_callback.js         コールバックとコールバック地獄
    ├── 03_promise.js          Promise（then / catch / all）
    ├── 04_async_await.js      async / await
    ├── 05_fetch.js            fetch での通信
    └── 06_promise_combinators.js  all / allSettled / race / any のちがい
```

---

## まとめ

| 書き方 | 特徴 |
|--------|------|
| コールバック | 入れ子が深くなると読みにくい（コールバック地獄） |
| Promise（then） | チェーンで横に深くならない。`catch` でエラー処理 |
| async / await | 同期処理のように書けて一番読みやすい（現在の主流） |

**迷ったら async / await を使いましょう。**
そのうえで「関係ない処理を同時に走らせたい」ときは `Promise.all` を使います。
