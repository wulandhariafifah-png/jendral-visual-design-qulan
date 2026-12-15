[![header](https://capsule-render.vercel.app/api?type=egg&color=0:1a1a2e,100:2c2c54&height=220&section=header&text=WakuWaku&fontSize=60&fontAlignY=42&desc=Manga%20Panel%20Layout%20Editor&descSize=18&descAlignY=62&fontColor=ffffff&descColor=ccccff)](https://github.com/izag8216/wakuwaku)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](https://opensource.org/licenses/MIT)
[![Zero API](https://img.shields.io/badge/Zero%20API-Standalone-brightgreen?style=for-the-badge)]()
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)]()
[![Platform: Browser](https://img.shields.io/badge/Platform-Browser-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)]()

[English](README.md)

インディー漫画家向けの無料ブラウザWYSIWYGコマ割りエディタ。クリック＆ドラッグでコマ割りレイアウトを作成 -- ソフトウェアのインストール不要。

## 特徴

- **クリック＆ドラッグ** でコマ（矩形）を作成
- **16種類のテンプレート** -- 4コマ、少年6コマ、Webtoon、見開き、非対称レイアウト等
- **ページプリセット** -- B5、A4、A5、Webtoon、USコミックサイズ
- **枠線カスタマイズ** -- 太さ、色、角丸
- **間隔調整** -- コマ間の余白を設定
- **画像インポート** -- 画像をコマにドラッグ、自動クリッピング
- **エクスポート** -- PNG (2x)、SVG、PDF
- **保存/読込** -- JSONプロジェクトファイル + localStorage自動保存
- **Undo/Redo** -- 50ステップの履歴
- **キーボードショートカット** -- Ctrl+Z/Y、Delete、Ctrl+S

## 使い方

```bash
# クローン
git clone https://github.com/izag8216/wakuwaku.git
cd wakuwaku

# ブラウザで開く
open index.html                    # macOS
xdg-open index.html                # Linux
start index.html                   # Windows
```

ビルド不要。依存パッケージのインストール不要。`index.html`を開くだけ。

## 操作方法

1. **コマ作成** -- キャンバス上でクリック＆ドラッグ
2. **移動/リサイズ** -- コマをクリックして選択、ドラッグで移動、角ハンドルでリサイズ
3. **削除** -- コマを選択して `Delete` または `Backspace`
4. **テンプレート適用** -- ドロップダウンから選択して「Apply」
5. **画像インポート** -- コマ選択後「Import」で画像ファイルを選択
6. **エクスポート** -- PNG、SVG、PDFボタンでダウンロード
7. **保存/読込** -- JSONファイルで保存、30秒ごとに自動保存

## 名前の由来

**WakuWaku** = 枠（わく）+ ワクワク -- 二重の語呂合わせ

## ライセンス

MIT License -- 詳細は [LICENSE](LICENSE) を参照。

サードパーティライセンス: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)
