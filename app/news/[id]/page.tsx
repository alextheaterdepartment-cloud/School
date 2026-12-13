import { notFound } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export const instant = false;

export default async function NewsArticle({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const newsId = Number(id);

  if (!Number.isSafeInteger(newsId) || newsId <= 0) {
    notFound();
  }

  const { data: article, error } = await supabase
    .from('news')
    .select('*')
    .eq('id', newsId)
    .maybeSingle();

  if (error) {
    throw new Error(`تعذر تحميل الخبر: ${error.message}`);
  }

  if (!article) {
    notFound();
  }

  return (
    <main dir="rtl" className="news-article-page">
      <article className="news-article-card">
        <Link href="/" className="news-article-back">
          ← العودة للرئيسية
        </Link>

        {article.image_url && (
          <img
            src={article.image_url}
            alt={article.title || 'صورة الخبر'}
            className="news-article-image"
          />
        )}

        <h1 className="news-article-title">
          {article.title}
        </h1>

        {article.summary && (
          <p className="news-article-summary">
            {article.summary}
          </p>
        )}

        {article.content && (
          <div className="news-article-content">
            {article.content}
          </div>
        )}
      </article>
    </main>
  );
}
