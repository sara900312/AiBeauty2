import { useEffect, useState } from "react";
import { supabase } from "../integrations/supabase/client";
import { Loader2, LogOut, Trash2, Play, Sparkles } from "lucide-react";
import { toast } from "../hooks/use-toast";

const ADMIN_EMAIL = "anon91938@gmail.com";

interface ProductRow {
  id: number;
  name: string;
  price: number;
  category: string | null;
  published: boolean | null;
  main_image_url: string | null;
}

export default function AdminPanel() {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<any>(null);
  const [sqlText, setSqlText] = useState("");
  const [executing, setExecuting] = useState(false);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [search, setSearch] = useState("");

  // Bootstrap admin user (idempotent) + check session
  useEffect(() => {
    (async () => {
      await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/bootstrap-admin`,
        { method: "POST" },
      ).catch(() => {});

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
        setSession(s);
      });
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);

      return () => subscription.unsubscribe();
    })();
  }, []);

  // Load products when logged in
  useEffect(() => {
    if (session?.user?.email === ADMIN_EMAIL) {
      loadProducts();
    }
  }, [session]);

  const loadProducts = async () => {
    setProductsLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("id, name, price, category, published, main_image_url")
      .order("id", { ascending: false })
      .limit(500);
    if (error) toast({ title: "خطأ بالتحميل", description: error.message, variant: "destructive" });
    setProducts((data as ProductRow[]) ?? []);
    setProductsLoading(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast({ title: "فشل تسجيل الدخول", description: error.message, variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const runSQL = async () => {
    if (!sqlText.trim()) return;
    setExecuting(true);
    try {
      const { data: { session: s } } = await supabase.auth.getSession();
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-sql`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${s?.access_token}`,
          },
          body: JSON.stringify({ sql: sqlText }),
        },
      );
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "خطأ");
      toast({ title: "تم التنفيذ ✅", description: `الصفوف: ${j.rowCount}` });
      await loadProducts();
    } catch (err: any) {
      toast({ title: "خطأ التنفيذ", description: err.message, variant: "destructive" });
    }
    setExecuting(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    setSqlText(text);
    toast({ title: "تم تحميل الملف", description: `${f.name} (${text.length} حرف)` });
  };

  const deleteOne = async (id: number) => {
    if (!confirm(`حذف المنتج #${id}؟`)) return;
    setSqlText(`DELETE FROM public.products WHERE id = ${id};`);
    setTimeout(() => runSQL(), 100);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // ===== LOGIN VIEW =====
  if (!session || session.user?.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-card border border-border rounded-3xl p-8 shadow-card space-y-5"
        >
          <div className="text-center space-y-2">
            <div className="inline-flex w-14 h-14 gradient-hero rounded-2xl items-center justify-center shadow-glow">
              <Sparkles className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-extrabold">لوحة الإدارة</h1>
            <p className="text-sm text-muted-foreground">منطقة محمية</p>
          </div>
          <input
            type="email"
            placeholder="البريد"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            required
            dir="ltr"
          />
          <input
            type="password"
            placeholder="كلمة السر"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            required
            dir="ltr"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full gradient-hero text-primary-foreground font-bold py-3 rounded-xl shadow-glow hover:scale-[1.02] transition-transform disabled:opacity-50"
          >
            {loading ? "..." : "دخول"}
          </button>
          {session && session.user?.email !== ADMIN_EMAIL && (
            <p className="text-sm text-destructive text-center">
              هذا الحساب غير مخوّل. <button type="button" onClick={handleLogout} className="underline">تسجيل خروج</button>
            </p>
          )}
        </form>
      </div>
    );
  }

  const filtered = products.filter(
    (p) =>
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      String(p.id).includes(search),
  );

  // ===== ADMIN DASHBOARD =====
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg">لوحة إدارة Neomart</h1>
              <p className="text-xs text-muted-foreground">{session.user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-xl font-bold hover:opacity-90"
          >
            <LogOut className="w-4 h-4" /> خروج
          </button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* SQL Runner */}
        <section className="bg-card border border-border rounded-3xl p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="font-extrabold text-xl">🗄️ تنفيذ SQL / رفع ملف</h2>
            <div className="flex gap-2">
              <label className="px-4 py-2 bg-secondary text-secondary-foreground rounded-xl font-bold cursor-pointer hover:opacity-90">
                📂 رفع ملف SQL
                <input type="file" accept=".sql,text/plain" onChange={handleFileUpload} className="hidden" />
              </label>
              <button
                onClick={runSQL}
                disabled={executing || !sqlText.trim()}
                className="flex items-center gap-2 px-4 py-2 gradient-hero text-primary-foreground rounded-xl font-bold disabled:opacity-50"
              >
                {executing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                تنفيذ
              </button>
            </div>
          </div>
          <textarea
            value={sqlText}
            onChange={(e) => setSqlText(e.target.value)}
            placeholder="-- مثال:&#10;INSERT INTO public.products (name, price, category, published) VALUES ('منتج', 5000, 'makeup', true);&#10;-- أو:&#10;DELETE FROM public.products WHERE id = 123;"
            className="w-full h-64 px-4 py-3 rounded-xl border border-input bg-muted/30 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            dir="ltr"
          />
          <p className="text-xs text-muted-foreground">
            ⚠️ يُمنع التعامل مع جداول النظام (auth, storage, ...). كل تنفيذ يمر عبر مصادقة المسؤول.
          </p>
        </section>

        {/* Products List */}
        <section className="bg-card border border-border rounded-3xl p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="font-extrabold text-xl">📦 المنتجات ({products.length})</h2>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="بحث..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="px-3 py-2 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                onClick={loadProducts}
                className="px-3 py-2 bg-secondary text-secondary-foreground rounded-xl font-bold text-sm"
              >
                تحديث
              </button>
            </div>
          </div>

          {productsLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-auto rounded-xl border border-border max-h-[600px]">
              <table className="w-full text-sm">
                <thead className="bg-muted sticky top-0">
                  <tr>
                    <th className="text-right p-3">ID</th>
                    <th className="text-right p-3">صورة</th>
                    <th className="text-right p-3">الاسم</th>
                    <th className="text-right p-3">السعر</th>
                    <th className="text-right p-3">الفئة</th>
                    <th className="text-right p-3">منشور</th>
                    <th className="text-right p-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-t border-border hover:bg-muted/30">
                      <td className="p-3 font-mono text-xs">{p.id}</td>
                      <td className="p-3">
                        {p.main_image_url ? (
                          <img src={p.main_image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-muted" />
                        )}
                      </td>
                      <td className="p-3 max-w-xs truncate">{p.name}</td>
                      <td className="p-3 font-bold">{Number(p.price).toLocaleString()} د.ع</td>
                      <td className="p-3 text-xs text-muted-foreground">{p.category}</td>
                      <td className="p-3">
                        {p.published ? <span className="text-secondary">✓</span> : <span className="text-destructive">✗</span>}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => deleteOne(p.id)}
                          className="p-2 rounded-lg text-destructive hover:bg-destructive/10"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">لا توجد منتجات</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
