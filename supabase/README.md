# Supabase セットアップ手順

1. [supabase.com](https://supabase.com) で新規プロジェクトを作成する。
2. プロジェクトの `Settings > API` から `Project URL` と `anon public` キーを取得し、リポジトリ直下に `.env.local` を作成して設定する（`.env.local.example` を参照）。

   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```

3. マイグレーションを適用する。Supabase CLI を使う場合:

   ```
   supabase link --project-ref <project-ref>
   supabase db push
   ```

   CLIを使わない場合は、Supabaseダッシュボードの `SQL Editor` で `supabase/migrations/0001_init.sql` の内容をそのまま実行する。

4. `Database > Replication` で `players` / `entry_logs` が `supabase_realtime` publication に含まれていることを確認する（マイグレーションで自動追加されるが、念のため確認）。

## 注意事項

このアプリは認証なしの内部ツールとして設計されている。マイグレーションはRLSを有効にした上で「誰でも読み書き可」というポリシーを設定しているため、`.env.local` のURL/anonキーが漏洩すると外部から自由にデータを読み書きできてしまう。運営スタッフ限定のネットワーク（会場LAN・VPN等）での利用を想定し、URLを公開しないこと。将来的にスタッフ認証を追加する場合はSupabase Authを導入し、RLSポリシーを`auth.uid()`ベースのものに差し替える。
