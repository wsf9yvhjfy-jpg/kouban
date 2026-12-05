# 香盤表 Kouban

アニメーション制作用の香盤表・進行管理アプリ。ブラウザだけで動き、PWA としてホーム画面に入れて使えます。

## ファイル構成

```
kouban/
├─ index.html              アプリ本体（これ1つで動く）
├─ manifest.webmanifest    アプリ名・アイコン・起動設定
├─ sw.js                   Service Worker（オフライン起動と更新の管理）
├─ .nojekyll               GitHub Pages の変換を無効化
├─ README.md
└─ icons/
   ├─ icon-192.png
   ├─ icon-512.png
   ├─ icon-maskable-512.png   Android のアイコン切り抜き用
   ├─ apple-touch-icon.png    iPhone / iPad 用（180px）
   └─ favicon-32.png
```

すべて相対パスなので、リポジトリ直下に置いても `kouban/` のようなサブフォルダに置いても動きます。

## 公開手順（GitHub Pages）

1. リポジトリを作り、このフォルダの中身を push する
2. リポジトリの Settings → Pages → Build and deployment
   - Source: **Deploy from a branch**
   - Branch: **main** / **/(root)**
3. 数十秒待つと `https://<ユーザー名>.github.io/<リポジトリ名>/` で開く
4. Chrome ならアドレスバーのインストールボタン、iPhone / iPad なら Safari の共有メニューから「ホーム画面に追加」

HTTPS でないと Service Worker は動きません。GitHub Pages は自動で HTTPS になるので、そのままで大丈夫です。

## アプリを更新するとき

**`sw.js` の先頭にある `APP_VERSION` を必ず書き換えてから push してください。**

```js
const APP_VERSION = "1.5.0";   // ← 1.5.1、1.6.0 … と上げる
```

ここを変えないと、古いキャッシュが使われ続けて更新が届きません。

正しく上げておけば、次に起動したとき画面上部に緑の帯で「新しいバージョンが届いています」と出ます。「今すぐ更新」を押すと入れ替わります。編集中の内容は更新の直前に自動保存されます。

## データの保存について

- 編集内容はブラウザの中（localStorage）に自動保存されます。サーバーには何も送られません
- 保存先は**ブラウザ・端末ごとに別**です。とくに iPhone / iPad では、Safari で開いたときとホーム画面から起動したときで保存先が分かれます。片方で作ったデータはもう片方には出てきません
- 端末をまたいで持ち運ぶときや、確実に残したいときは、ツールバーの「保存」で JSON ファイルを書き出してください。「開く」で読み戻せます
