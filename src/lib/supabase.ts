import {
  createClientComponentClient,
  createRouteHandlerClient,
} from "@supabase/auth-helpers-nextjs";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://dummy.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "dummy_anon_key";

// Client Components用
export const createClientSupabase = () =>
  createClientComponentClient({
    supabaseUrl,
    supabaseKey: supabaseAnonKey,
  });

// Server Components/API Routes用
export const createServerSupabase = () => createRouteHandlerClient({ cookies });

// Admin操作用（サーバーサイドのみ）
export const createAdminSupabase = () =>
  createClient(
    supabaseUrl,
    process.env.SUPABASE_SERVICE_ROLE_KEY || "dummy_service_key",
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

// デフォルト エクスポート（後方互換性） - エラー回避のためnull チェック
export default supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
