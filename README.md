# Astro Fullstack Playground

小規模な社内管理システムを想定し、会員の検索・登録・編集・削除を通して Astro の SSR、API Endpoints、Actions を比較する検証用アプリです。両方式で同じフォームと業務ルール、PostgreSQL の `members` テーブルを使用します。

**認証・認可は未実装です。** ローカル環境でテストデータを使ってください。どちらの方式で変更しても同じ会員データに反映されます。

## 技術検証の目的

技術選定にあたり、次の2点を判断するための材料を集めます。

1. 一覧・検索・入力フォームが中心の社内業務システムで、Astro を Next.js の代替候補にできるか。
2. 独立したバックエンドアプリケーションを用意せず、画面・API・業務処理を一つのアプリケーションとして安全に開発・保守・運用できるか。

## 現時点の評価（中間報告）

**会員管理のように、画面遷移と CRUD が中心の用途では Astro を採用候補にできます。** Node.js アダプターの standalone モードで、SSR、HTTP API、業務処理、DB アクセスを一つのアプリケーションで実行できました。バックエンドの役割は Astro と Node.js が担い、PostgreSQL は別サービスとして稼働します。

確認した範囲はローカル環境での機能検証です。Next.js で同じ機能を実装した場合の工数・性能や、本番で対応できる利用者数はまだ比較・測定していません。

### 実装から分かったこと

| 観点 | 確認できたこと | 採用時の判断材料 |
| --- | --- | --- |
| 画面と業務処理の連携 | 編集画面では SSR から Service を直接呼び出し、更新時は Actions から同じ Service を利用できた | 画面内で完結する処理では内部 HTTP 通信を省ける。外部向けの HTTP API が必要な場合は Endpoints を併用できる |
| フォーム処理 | 登録・編集・削除を両方式で実装し、入力エラーやメール重複を確認した | Actions は入力検証と結果の受け渡しを簡略化できる。空欄の扱い、入力値の復元、業務エラーの変換には実装が必要 |
| 保守性 | 両方式でフォーム、Service、Repository を共有できた | 業務ルールを一か所に集約できる。各層の責務や例外の扱いはチームで規約を決める必要がある |
| 型とデータの整合性 | TypeScript の strict 設定、Zod の実行時検証、DB の一意制約を併用した | 型情報は実行時に消えるため、外部入力の検証、DB 制約、業務ルールのテストを組み合わせる |

### 構成を選ぶ目安

システムの規模に加え、画面内で共有する状態の複雑さと、処理ごとに独立した運用が必要かを見ます。

- **Astro を優先して検討する場合** — 一覧、詳細、編集、確認といった画面遷移が中心で、対話的な操作が検索補助や確認ダイアログなどに限られる場合。
- **Next.js と比較したい場合** — 表計算のような連続編集、複数パネルの連動、リアルタイム更新が画面の大部分を占める場合。同じ代表画面を実装し、状態管理や変更のしやすさを比較する。
- **バックエンドの分離を検討する場合** — 複数のアプリが業務 API を共有し、独立したリリースや負荷対策が必要な場合。夜間集計などは、まず Service を共有する別プロセスで実行できるか検討する。

[今後の検証方針](#今後の検証方針) に、採用判断までに確認したい項目をまとめています。

## 起動する

### Docker Compose でアプリと DB を起動

リポジトリのルートで実行します。Node.js 24 のアプリコンテナと PostgreSQL 17 が起動します。

```sh
docker compose up -d --build
docker compose exec app npx drizzle-kit migrate
```

空の DB にサンプル会員を50件追加する場合のみ、次を実行します。同じメールアドレスが存在すると一意制約に抵触するため、繰り返し実行しないでください。

```sh
docker compose exec app npm run db:seed
```

[会員一覧](http://localhost:4321/members) で名前・メールアドレスを検索し、各行の Endpoints 列と Actions 列から編集・削除を試せます。停止には `docker compose stop` を使います。

### WSL で Astro を直接起動する場合

上の構成とポートが重なるため、Compose の app が起動中なら先に `docker compose stop app` で停止します。Node.js は `package.json` の指定（22.23.4 以上）を満たすものを使用します。

```sh
docker compose up -d --wait db
npm ci
# compose.yaml のローカル開発用 DB にホストから接続
export DATABASE_URL=postgresql://astro:astro@127.0.0.1:5432/astro_db
npx drizzle-kit migrate
npx astro dev --background
```

同じシェルで `npx astro dev status`、`npx astro dev logs`、`npx astro dev stop` を使います。別のシェルから DB に接続する場合は、そのシェルでも `DATABASE_URL` を設定します。

## どこに何を書くか

Astro がルーティングや Actions の入口として扱うファイルと、このプロジェクトで役割別に分けたコードがあります。特に `lib/` 以下はプロジェクト独自の整理です。

```text
src/
├── pages/                  URL に対応する画面と HTTP の入口
│   ├── members/            会員一覧・登録・編集と削除用の POST 処理
│   ├── api/members/        外部からも呼べる JSON API
│   ├── ssr-test.astro      SSR の確認
│   └── db-test.astro       DB 接続の確認
├── actions/index.ts        フォーム入力の検証と Action の定義
├── middleware.ts           /api/ 配下の例外を JSON レスポンスに変換
├── layouts/                BaseLayout と管理画面用の AdminLayout
├── components/
│   ├── common/             入力欄・エラー表示・ページネーション
│   └── members/            登録と編集で共有する MemberForm
├── styles/                 Tailwind CSS・daisyUI の共通設定
└── lib/
    ├── schemas/            Zod による入力・レスポンスの定義と型
    ├── client/
    │   ├── api/            HTTP リクエストとレスポンスの検証
    │   └── errors/         HTTP エラーを表す ApiError
    └── server/
        ├── forms/          Endpoints 版の初期表示・送信・再表示
        ├── validation/     Zod の検証失敗を業務アプリ用の例外に変換
        ├── errors/         AppError と派生クラス
        ├── services/       メール重複や対象の存在などの業務ルール
        ├── repositories/   Drizzle による検索・集計・更新
        └── db/             PostgreSQL 接続とテーブル定義（schema/）
```

`lib/client/` の「client」は HTTP API の呼び出し側を指します。現在は Astro のサーバー側からも利用しています。DB 接続や秘密情報はブラウザに渡さず、サーバー側で扱います。

## 同じ操作を2通りで追う

| 操作 | Endpoints 版 | Actions 版 |
| --- | --- | --- |
| 一覧・検索 | 両方式で共通の `/members?query=名前&page=1` | 同じ一覧を使用 |
| 登録 | [登録画面](http://localhost:4321/members/create) | [登録画面](http://localhost:4321/members/create-action) |
| 編集 | `/members/:id/edit` | `/members/:id/edit-action` |
| 削除 | 確認後に `POST /members/:id/delete` | 同じ確認画面から `deleteMember` を実行 |

### 編集を例にした読み方

**Endpoints 版**では [edit.astro](src/pages/members/%5Bid%5D/edit.astro) が [handleMemberForm](src/lib/server/forms/member-form.ts) に初期値取得と更新の関数を渡します。ブラウザから画面への送信は POST、SSR から JSON API への更新は PUT です。

```text
edit.astro → handleMemberForm → memberApi → apiClient
  → GET / PUT /api/members/:id → memberService → memberRepository → PostgreSQL
```

[API の入口](src/pages/api/members/%5Bid%5D.ts) で入力を検証します。業務エラーは [Middleware](src/middleware.ts) が JSON に変換し、[apiClient](src/lib/client/api/api-client.ts) が ApiError としてフォーム処理に返します。

**Actions 版**では [edit-action.astro](src/pages/members/%5Bid%5D/edit-action.astro) が初期表示で直接 Service を呼びます。更新時は [updateMember](src/actions/index.ts) がフォームを検証し、編集画面の URL から会員 ID を取得します。

```text
初期表示  edit-action.astro → memberService.findById → memberRepository → PostgreSQL
更新      MemberForm → updateMember → memberService.update → memberRepository → PostgreSQL
```

画面は `Astro.getActionResult()` で結果を受け取ります。入力エラーは `isInputError()` で項目別に表示し、業務エラーは ActionError に変換します。失敗時は送信値を復元し、成功時は両方式とも 303 で会員一覧に戻ります。

### 変更するときの目安

- **入力項目を増やす**場合は [Zod スキーマ](src/lib/schemas/member.schema.ts)、[MemberForm](src/components/members/MemberForm.astro)、両方式の入力値取得・再表示、保存処理を確認します。
- **業務ルールを変える**場合は [Service](src/lib/server/services/member.service.ts) に集約します。例として、編集時のメール重複チェックでは本人の ID を除外しています。
- **検索条件を変える**場合は一覧画面、検索スキーマ、[Repository](src/lib/server/repositories/member.repository.ts) を確認します。
- **テーブルを変える**場合は [DB スキーマ](src/lib/server/db/schema/members.ts) を編集し、`npx drizzle-kit generate` で生成した `drizzle/` 配下の SQL をレビューしてから `npx drizzle-kit migrate` で適用します。

## 動作確認

| コマンド | 目的 |
| --- | --- |
| `npm run check` | Astro と TypeScript の型チェック |
| `npm run lint` | ESLint |
| `npm run build` | Node.js アダプターで SSR 用にビルド |
| `node dist/server/entry.mjs` | ビルド済みアプリを起動。DB 接続設定と空きポートが必要 |

Compose の app 内で実行する場合は各コマンドの先頭に `docker compose exec app` を付けます。

手動で比較するときは、テスト会員を登録し、別の会員と同じメールアドレスで更新して入力値とエラー表示を確認します。続いて正常な更新、検索、削除のキャンセル、削除確定を両方式で試します。

## 今後の検証方針

次の順序で検証し、各項目の結果と残った制約を記録します。優先順位は現時点の案です。

| 順位 | 検証項目 | 確認すること |
| --- | --- | --- |
| 1 | 認証・認可 | 未ログイン時と権限不足時に、画面・API・Actions のどの入口からも不正な操作ができないか |
| 2 | DB 制約違反 | 同じメールアドレスの同時登録で、片方だけが成功し、もう片方には重複エラーが返るか |
| 3 | トランザクション | 注文・注文明細・在庫更新を一括処理し、途中で失敗したらすべてロールバックできるか |
| 4 | 排他制御 | 同じ会員を2人が編集したとき、後から送信した古いデータによる上書きを検出できるか |
| 5 | 自動テスト・CI | 業務ルールと両方式の異常系を自動で検証し、型エラーやテスト失敗をリリース前に検出できるか |
| 6 | 操作・監査ログ | 機密情報を記録せずに、誰がいつどのデータを操作し、どういう結果になったか追跡できるか |
| 7 | ファイル処理 | CSV 取込や Excel 出力で、不正な入力や大容量ファイルを扱えるか |
| 8 | デプロイ・負荷試験 | Node.js 常駐環境とサーバーレス環境で、DB 接続数、実行時間、セッションの保持、障害時の復旧方法を比較できるか |
| 9 | Next.js との比較 | 同じ要件・データ・負荷条件で、実装工数、仕様変更の影響範囲、応答時間、運用コストを比較する |

### 最初に試す認証・認可

- 管理画面のログイン利用者と管理対象の会員を分け、Middleware でセッションを確認して `locals` に利用者を設定する。
- 閲覧・登録・更新・削除の権限を Service で検証し、画面・API・Actions の各入口で同じ制限がかかることを確認する。
- SSR から内部 API への `fetch` ではブラウザの Cookie が自動で渡らない。信頼できる接続先への認証情報の引き継ぎと、直接 Service を呼ぶ構成を比較する。

## 参考資料

[Astro のルーティング](https://docs.astro.build/en/guides/routing/) ・ [Actions](https://docs.astro.build/en/guides/actions/) ・ [Middleware](https://docs.astro.build/en/guides/middleware/) ・ [認証](https://docs.astro.build/en/guides/authentication/)
