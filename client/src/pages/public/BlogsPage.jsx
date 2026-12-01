import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar } from 'lucide-react';
import { HEALTH_ARTICLES } from '../../data/organizationData';

export default function BlogsPage() {
  const { slug } = useParams();

  if (slug) {
    const article = HEALTH_ARTICLES.find((a) => a.slug === slug);
    if (!article) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Article not found</h1>
          <Link to="/blogs" className="btn-primary mt-4">
            Back to Health Articles
          </Link>
        </div>
      );
    }

    return (
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link to="/blogs" className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Health Articles
        </Link>
        <div className="mt-6">
          <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
            {article.category}
          </span>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">{article.title}</h1>
          <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {article.publishedAt}</span>
            <span>{article.readTime}</span>
          </div>
        </div>
        <div className="mt-8 space-y-4 text-base leading-relaxed text-slate-700">
          {article.content.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">Healthcare Information</span>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Blogs & Health Articles</h1>
        <p className="mt-2 text-sm text-slate-600">
          Educational articles on preventive screening, telemedicine access, and home healthcare readiness.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {HEALTH_ARTICLES.map((article) => (
          <Link
            key={article.slug}
            to={`/blogs/${article.slug}`}
            className="card-surface flex flex-col justify-between p-6 transition hover:border-teal-300 hover:shadow-elevated"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold text-teal-700">{article.category}</span>
                <span>{article.readTime}</span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-slate-900">{article.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{article.excerpt}</p>
            </div>
            <div className="mt-5 flex items-center gap-1.5 text-sm font-medium text-teal-700">
              <BookOpen className="h-4 w-4" /> Read Article
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

