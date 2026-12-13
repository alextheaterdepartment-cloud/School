export const instant = false;

import { supabase } from '@/lib/supabase';
import Link from 'next/link';

const NEWS_PER_PAGE = 2;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { page: rawPage } = await searchParams;
  const pageValue = Array.isArray(rawPage) ? rawPage[0] : rawPage;
  const requestedPage = Number(pageValue);

  const { data: settings } = await supabase.from('site_settings').select('*').single();
  const { data: news } = await supabase
    .from('news')
    .select('*')
    .order('created_at', { ascending: false })
    .order('id', { ascending: false });
  const { data: announcements } = await supabase.from('announcements').select('*').eq('is_active', true);

  const featuredNews = news?.find((n: any) => n.is_featured);
  const otherNews = news?.filter((n: any) => !n.is_featured) || [];
  const totalPages = Math.ceil(otherNews.length / NEWS_PER_PAGE);
  const currentPage =
    Number.isSafeInteger(requestedPage) && requestedPage > 0
      ? Math.min(requestedPage, Math.max(totalPages, 1))
      : 1;
  const visibleNews = otherNews.slice(
    (currentPage - 1) * NEWS_PER_PAGE,
    currentPage * NEWS_PER_PAGE
  );

  const tickerText = news && news.length > 0 
    ? news.slice(0, 3).map((n: any) => n.title).join('  ✦  ') 
    : 'مرحباً بكم في موقع قسم الدراسات المسرحية. لا توجد أخبار حالياً.';

  const dateStr = new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="university-site" dir="rtl">
      <header className="site-header">
        <div className="site-header-main">
          <div className="site-brand-row">
          
          {/* اللوجو اليمين */}
          <div className="site-brand-logo">
            <img src={settings?.logo_right || '/logo.png'} alt="لوجو اليمين" />
          </div>

          {/* اللوجو النص (الأوسط) */}
          <div className="site-brand-title">
            <span className="site-brand-kicker">كلية الآداب · جامعة الإسكندرية</span>
            <h1>{settings?.school_name || 'قسم الدراسات المسرحية'}</h1>
            <p>الموقع الرسمي للقسم</p>
          </div>

          {/* اللوجو الشمال */}
          <div className="site-brand-logo">
            <img src={settings?.logo_left || '/logo.png'} alt="لوجو الشمال" />
          </div>
          </div>

        <div className="site-ticker">
          <div className="site-ticker-meta">
            <span>{dateStr}</span>
            <span>{timeStr}</span>
          </div>
          <span className="site-ticker-label">آخر المستجدات</span>
          <div className="site-ticker-track">
            <div className="animate-marquee">{tickerText}</div>
          </div>
        </div>
        </div>
      </header>

      <main className="site-main">
        <section className="site-panel">
          <h2 className="site-section-heading">من نحن؟</h2>
          {featuredNews ? (
            <Link
              href={'/news/' + featuredNews.id}
              className={featuredNews.image_url ? 'featured-story' : 'featured-story featured-story-no-image'}
            >
              <div className="featured-story-copy">
                <h3>{featuredNews.title}</h3>
                <p>{featuredNews.summary}</p>
              </div>
              {featuredNews.image_url && (
                <img
                  src={featuredNews.image_url}
                  alt={featuredNews.title}
                  className="featured-story-image"
                />
              )}
            </Link>
          ) : (
            <>
              <input
                id="about-copy-toggle"
                type="checkbox"
                className="about-copy-toggle"
                aria-label="توسيع نبذة عن القسم"
              />
              <div className="about-copy">
                <p>يُعد قسم الدراسات المسرحية بكلية الآداب – جامعة الإسكندرية أحد الصروح الأكاديمية الرائدة في مجال الدراسات والفنون المسرحية في العالم العربي، حيث تأسس عام 1981 ليكون أول قسم متخصص في دراسة المسرح بالعالم العربي، واضعًا منذ نشأته رؤية علمية وفنية تجمع بين المعرفة الأكاديمية والممارسة الإبداعية.</p>
                <p>ينطلق القسم من إيمان راسخ بدور المسرح باعتباره فنًا إنسانيًا وثقافيًا يعكس قضايا المجتمع ويعبّر عن تحولات الإنسان والفكر، ويسعى إلى إعداد أجيال من المبدعين والباحثين والمتخصصين القادرين على الإسهام في تطوير الحركة المسرحية محليًا وعربيًا ودوليًا.</p>
                <p>ويقدم القسم تجربة تعليمية متكاملة تجمع بين الجوانب النظرية والتطبيقية، من خلال دراسة تاريخ المسرح، وتحليل النصوص الدرامية، وفنون التمثيل والإخراج، والنقد المسرحي، وغيرها من مجالات الإبداع المسرحي، بما يتيح للطلاب تنمية قدراتهم الفنية والفكرية والنقدية.</p>
                <p>ونؤمن بأن المسرح ليس مجرد فن يُقدم على خشبة العرض، بل هو مساحة للمعرفة والحوار والإبداع، وجسر للتواصل بين الثقافات والأجيال.</p>
                <p className="font-bold text-blue-900">من هنا.. نواصل رسالتنا في صناعة الوعي، ورعاية الموهبة، وإعداد أجيال تصنع مستقبل المسرح.</p>
              </div>
              <label htmlFor="about-copy-toggle" className="about-copy-toggle-label">
                <span className="about-copy-more">اقرأ المزيد</span>
                <span className="about-copy-less">عرض أقل</span>
              </label>
            </>
          )}
        </section>

        <section className="news-section">
          <h2 className="site-section-heading">آخر الأخبار</h2>
          <div className="news-grid">
            {visibleNews.map((item: any) => (
              <article key={item.id} className="news-card">
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="news-card-image"
                    />
                  )}
                <div className="news-card-content">
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  <Link href={'/news/' + item.id} className="news-card-link">التفاصيل ←</Link>
                </div>
              </article>
            ))}
          </div>
          {otherNews.length === 0 && (
            <p className="news-empty">لا توجد أخبار أخرى حاليًا.</p>
          )}
          {totalPages > 1 && (
            <nav aria-label="صفحات الأخبار" className="news-pagination">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <Link
                  key={page}
                  href={page === 1 ? '/' : `/?page=${page}`}
                  aria-current={currentPage === page ? 'page' : undefined}
                  className="news-page-link"
                >
                  {page}
                </Link>
              ))}
            </nav>
          )}
        </section>

        <section className="site-panel announcements-section">
          <h2 className="site-section-heading">إعلانات مهمة</h2>
          <div className="announcement-list">
            {announcements?.map((ann: any) => (
              <article key={ann.id} className="announcement-card">
                <h3>{ann.title}<time>{ann.date}</time></h3>
                <p>{ann.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div>
            <h2>تواصل معنا</h2>
            <div className="social-links">
              <a href={'https://wa.me/' + settings?.whatsapp}>واتساب</a>
              <a href={settings?.facebook_url}>فيسبوك</a>
              <a href={settings?.instagram_url}>انستجرام</a>
              <a href={settings?.tiktok_url}>تيك توك</a>
            </div>
          </div>
          <form className="contact-form">
            <input type="text" placeholder="اسمك" />
            <textarea placeholder="رسالتك" />
            <button>إرسال</button>
          </form>
        </div>
        <div className="site-copyright">
          جميع الحقوق محفوظة © {new Date().getFullYear()} - {settings?.school_name}
        </div>
      </footer>
    </div>
  );
}