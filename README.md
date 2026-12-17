# Astro Fullstack Playground

小規模な社内管理システムを想定し、会員の検索・登録・編集・削除を通して Astro の SSR、API Endpoints、Actions を比較する検証用アプリです。両方式で同じフォームと業務ルール、PostgreSQL の `members` テーブルを使用します。

**認証・認可は未実装です。** ローカル環境でテストデータを使ってください。どちらの方式で変更しても同じ会員データに反映されます。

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

## 次の検証候補（未実装）

- 管理画面のログイン利用者と管理対象の会員を分け、Middleware でセッションを確認して `locals` に利用者を設定する。
- 閲覧・登録・更新・削除の権限を Service で検証し、画面・API・Actions の各入口で同じ制限がかかることを確認する。
- SSR から内部 API への `fetch` ではブラウザの Cookie が自動で渡らない。信頼できる接続先への認証情報の引き継ぎと、直接 Service を呼ぶ構成を比較する。

## 参考資料

[Astro のルーティング](https://docs.astro.build/en/guides/routing/) ・ [Actions](https://docs.astro.build/en/guides/actions/) ・ [Middleware](https://docs.astro.build/en/guides/middleware/) ・ [認証](https://docs.astro.build/en/guides/authentication/)
