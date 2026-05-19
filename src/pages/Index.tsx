import { useEffect, useState } from "react";
import { Sparkles, Zap, MessageCircle, Heart, Cpu } from "lucide-react";
import { ChatBot } from "../components/ChatBot";
import { supabase } from "../integrations/supabase/client";
import { CATEGORY_LABELS } from "../data/products";
import neomartLogo from "../assets/neomart-logo.png";

const Index = () => {
  const [stats, setStats] = useState({ total: 0, categories: 0 });

  useEffect(() => {
    const load = async () => {
      const { count } = await supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("published", true);

      setStats({
        total: count ?? 0,
        categories: Object.keys(CATEGORY_LABELS).length - 1,
      });
    };
    load();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/70 border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={neomartLogo} alt="Neomart logo" className="h-12 md:h-14 w-auto object-contain drop-shadow-md" />
            <div className="hidden sm:block">
              <p className="text-[10px] text-muted-foreground font-bold">AI Inquiry Bot</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-bold">
            <a href="#bot" className="text-foreground hover:text-primary transition-colors">البوت</a>
            
            <a href="#features" className="text-foreground hover:text-primary transition-colors">المميزات</a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 right-10 w-72 h-72 gradient-primary opacity-30 rounded-full blur-3xl animate-blob" />
          <div className="absolute bottom-10 left-10 w-72 h-72 gradient-beauty opacity-30 rounded-full blur-3xl animate-blob" style={{ animationDelay: '3s' }} />
          <div className="absolute top-40 left-1/3 w-72 h-72 gradient-accent opacity-20 rounded-full blur-3xl animate-blob" style={{ animationDelay: '5s' }} />
        </div>

        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-card border border-border px-4 py-2 rounded-full shadow-soft">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
              <span className="text-xs font-bold text-foreground">مدعوم بالذكاء الاصطناعي</span>
              <Sparkles className="w-3 h-3 text-accent" />
            </div>

            <h2 className="text-4xl md:text-6xl font-extrabold leading-tight">
              تسوّق أذكى مع{" "}
              <span className="text-gradient-hero">نيو</span> 🤖
            </h2>

            <p className="text-lg text-muted-foreground leading-relaxed">
              اسأل بوتنا الذكي عن أي منتج بيوتي — ميك أب، عناية بالبشرة، الشعر والجسم — وراح يكتلك أحلى الخيارات إلك بالأسعار والمواصفات. كأنه صاحبك اللي يفتهم بالشوبينق! 💜
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#bot"
                className="gradient-hero text-primary-foreground font-bold px-8 py-4 rounded-full shadow-glow hover:scale-105 hover:shadow-pop transition-all flex items-center gap-2"
              >
                <MessageCircle className="w-5 h-5" />
                ابدأ الدردشة الآن
              </a>
            </div>

            <div className="flex items-center gap-6 pt-4">
              <div>
                <div className="text-2xl font-extrabold text-gradient-hero">+{stats.total}</div>
                <div className="text-xs text-muted-foreground">منتج متوفر</div>
              </div>
              <div className="w-px h-10 bg-border" />
              <div>
                <div className="text-2xl font-extrabold text-gradient-hero">{stats.categories}+</div>
                <div className="text-xs text-muted-foreground">فئة مختلفة</div>
              </div>
              <div className="w-px h-10 bg-border" />
              <div>
                <div className="text-2xl font-extrabold text-gradient-hero">⚡</div>
                <div className="text-xs text-muted-foreground">رد فوري</div>
              </div>
            </div>
          </div>

          {/* Floating decorative card */}
          <div className="relative animate-float hidden md:block">
            <div className="absolute -top-8 -right-8 w-64 h-64 gradient-bot rounded-3xl opacity-20 blur-2xl" />
            <div className="relative bg-card border border-border rounded-3xl shadow-card p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 gradient-beauty rounded-2xl flex items-center justify-center shadow-pop">
                  <Heart className="w-6 h-6 text-pink-foreground" />
                </div>
                <div>
                  <div className="font-bold text-foreground">ميك أب</div>
                  <div className="text-xs text-muted-foreground">+160 منتج</div>
                </div>
                <div className="mr-auto text-2xl">💄</div>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 gradient-tech rounded-2xl flex items-center justify-center shadow-glow">
                  <Cpu className="w-6 h-6 text-tech-foreground" />
                </div>
                <div>
                  <div className="font-bold text-foreground">عناية بالبشرة</div>
                  <div className="text-xs text-muted-foreground">+70 منتج</div>
                </div>
                <div className="mr-auto text-2xl">🧴</div>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
                  <Sparkles className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <div className="font-bold text-foreground">عناية بالشعر</div>
                  <div className="text-xs text-muted-foreground">+150 منتج</div>
                </div>
                <div className="mr-auto text-2xl">💇‍♀️</div>
              </div>
              <div className="h-px bg-border" />
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 gradient-accent rounded-2xl flex items-center justify-center shadow-pop">
                  <Zap className="w-6 h-6 text-accent-foreground" />
                </div>
                <div>
                  <div className="font-bold text-foreground">ردود فورية</div>
                  <div className="text-xs text-muted-foreground">بأقل من ثانية</div>
                </div>
                <div className="mr-auto text-2xl">⚡</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bot Section */}
      <section id="bot" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10 space-y-3">
            <h2 className="text-3xl md:text-5xl font-extrabold">
              تكلم مع <span className="text-gradient-hero">نيو</span> 🤖
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              اكتب سؤالك بأي طريقة تحبها، نيو يفهمك ويرد بسرعة مع اقتراحات منتجات حقيقية من متجرنا.
            </p>
          </div>
          <div className="max-w-3xl mx-auto">
            <ChatBot />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-extrabold mb-3">
              شنو يميز <span className="text-gradient-hero">نيو</span>؟ ✨
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: MessageCircle,
                gradient: "gradient-bot",
                title: "محادثة طبيعية",
                desc: "اكتب بأي لهجة تحبها، نيو يفهمك مثل ما يفهمك صديقك.",
              },
              {
                icon: Sparkles,
                gradient: "gradient-beauty",
                title: "اقتراحات ذكية",
                desc: "يدرس سؤالك ويختار من المنتجات أحسن شي يناسب احتياجك وميزانيتك.",
              },
              {
                icon: Zap,
                gradient: "gradient-accent",
                title: "ردود فورية",
                desc: "ما تنتظر دقايق — رد فوري بأقل من ثانية، 24 ساعة باليوم.",
              },
            ].map((f, i) => (
              <div
                key={i}
                className="group bg-card border border-border rounded-3xl p-6 shadow-card hover:shadow-pop transition-all hover:-translate-y-1 space-y-4"
              >
                <div className={`w-14 h-14 ${f.gradient} rounded-2xl flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="font-extrabold text-xl text-foreground">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-border bg-card/50">
        <div className="container mx-auto px-4 text-center space-y-3">
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 gradient-hero rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-extrabold text-gradient-hero text-lg">Neomart</span>
          </div>
          <p className="text-sm text-muted-foreground">
            مدعوم بتقنيات ذكية لتجربة تسوّق أسرع ✨
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
