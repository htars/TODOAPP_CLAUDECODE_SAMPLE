# TODO App with IndexedDB

フル機能のTODOアプリケーション。IndexedDBを使用した強力なデータベース機能を搭載。

## 機能

### 基本機能
- TODOの追加、削除、完了/未完了の切り替え
- リアルタイムでの統計表示（合計/未完了/完了件数）

### 高度な機能
- **優先度設定**: 高/中/低の3段階で優先度を設定可能（色分け表示）
- **期限設定**: 各TODOに期限日を設定可能（期限切れは赤字で警告表示）
- **カテゴリ/タグ**: TODOを分類するためのカテゴリ設定
- **フィルタリング**:
  - 状態別（すべて/未完了/完了）
  - 優先度別
  - カテゴリ別

### データベース機能
- **IndexedDB**: ブラウザ組み込みの強力なデータベースを使用
- **インデックス**: 優先度、カテゴリ、期限、完了状態などにインデックスを作成し、高速検索を実現
- **トランザクション**: データの整合性を保証
- **自動移行**: LocalStorageから既存データを自動的にIndexedDBへ移行

## ファイル構成

```
/home/hiyama/work/sandbox/todo/
├── index.html      # アプリケーションのHTML構造
├── style.css       # スタイリング（レスポンシブデザイン対応）
├── db.js           # IndexedDBデータベースラッパークラス
├── app.js          # アプリケーションロジック
└── README.md       # このファイル
```

## 使用方法

1. ブラウザで `index.html` を開く
   ```bash
   # Linuxの場合
   xdg-open index.html

   # WSLの場合
   explorer.exe index.html

   # 特定のブラウザで開く場合
   google-chrome index.html
   firefox index.html
   ```

2. TODOの追加
   - テキスト入力欄にタスクを入力
   - 優先度を選択（低/中/高）
   - 期限日を設定（任意）
   - カテゴリ/タグを入力（任意）
   - 「追加」ボタンをクリック

3. TODOの管理
   - チェックボックスをクリック: 完了/未完了を切り替え
   - 削除ボタンをクリック: TODOを削除
   - フィルターボタン: 表示するTODOを絞り込み

## データベースの詳細

### TodoDatabase クラス

IndexedDBを扱いやすくするためのラッパークラスです。

#### 主要メソッド

- `init()`: データベースを初期化
- `addTodo(todo)`: 新しいTODOを追加
- `getAllTodos()`: すべてのTODOを取得
- `getTodoById(id)`: IDでTODOを取得
- `updateTodo(todo)`: TODOを更新
- `deleteTodo(id)`: TODOを削除
- `getTodosByIndex(indexName, value)`: インデックスを使用して検索
- `clearAllTodos()`: すべてのTODOを削除
- `getCount()`: TODOの総数を取得
- `bulkAdd(todos)`: 複数のTODOを一括追加

#### インデックス

以下のフィールドにインデックスが作成されています：
- `completed`: 完了状態
- `priority`: 優先度
- `category`: カテゴリ
- `dueDate`: 期限日
- `createdAt`: 作成日時

### データ永続化

- データはブラウザのIndexedDBに保存されます
- ページをリロードしてもデータは保持されます
- ブラウザのデータをクリアするとデータは削除されます
- LocalStorageに保存されていた旧データは自動的にIndexedDBへ移行されます

## 技術スタック

- **HTML5**: セマンティックなマークアップ
- **CSS3**: グラデーション、トランジション、レスポンシブデザイン
- **JavaScript (ES6+)**: クラス、async/await、アロー関数
- **IndexedDB**: ブラウザ組み込みデータベース

## ブラウザ対応

IndexedDBをサポートするすべてのモダンブラウザで動作します：
- Google Chrome
- Firefox
- Microsoft Edge
- Safari
- Opera

## 開発者向け情報

### デバッグ

ブラウザの開発者ツールを開いてコンソールを確認してください：
- データベース初期化のログ
- データ移行のログ
- エラーメッセージ

### IndexedDBの確認

Chrome DevToolsの場合：
1. F12キーで開発者ツールを開く
2. Applicationタブを選択
3. 左側のStorage > IndexedDB > TodoAppDBを展開
4. todosストアを選択してデータを確認

### カスタマイズ

`db.js:1`のTodoDatabaseクラスを拡張して、さらなる機能を追加できます：
- 検索機能の強化
- 並び替え機能
- データのエクスポート/インポート
- 複数のストア（タグ、カテゴリなど）の追加
