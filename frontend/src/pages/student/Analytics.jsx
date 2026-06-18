import { Suspense, lazy, useEffect, useState } from 'react';
import Topbar from '../../components/Topbar';
import StatCard from '../../components/StatCard';
import Empty from '../../components/Empty';
import { analyticsApi } from '../../api/quiz';
import IconBadge from '../../components/IconBadge';
import { StatsSkeleton, Skeleton } from '../../components/Skeleton';

const ScoreTrendChart = lazy(() =>
  import('./AnalyticsCharts').then((m) => ({ default: m.ScoreTrendChart }))
);
const CategoryMasteryChart = lazy(() =>
  import('./AnalyticsCharts').then((m) => ({ default: m.CategoryMasteryChart }))
);

export default function AnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    analyticsApi.me().then(setData);
  }, []);

  if (!data) {
    return (
      <>
        <Topbar title="Analytics" subtitle="Trends, mastery, and personalized insights." />
        <div className="p-4 sm:p-7 flex-1 space-y-5">
          <StatsSkeleton />
          <div className="grid lg:grid-cols-3 gap-5">
            <Skeleton className="h-72 lg:col-span-2" />
            <Skeleton className="h-72" />
          </div>
        </div>
      </>
    );
  }

  const trendData = (data.trend || []).map((t, i) => ({
    name: `#${i + 1}`,
    score: Number(t.score) || 0,
    accuracy: Number(t.accuracy) || 0,
    date: t.date ? new Date(t.date).toLocaleDateString() : '',
  }));

  return (
    <>
      <Topbar title="Analytics" subtitle="Trends, mastery, and personalized insights." />
      <div className="p-4 sm:p-7 flex-1">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total quizzes" value={data.summary.totalQuizzes} color="green" icon={<IconBadge name="quiz" color="#6366F1" />} />
          <StatCard label="Total points" value={data.summary.totalScore} color="purple" icon={<IconBadge name="points" color="#8B5CF6" />} />
          <StatCard label="Accuracy" value={`${data.summary.accuracy}%`} color="amber" icon={<IconBadge name="accuracy" color="#F59E0B" />} />
          <StatCard label="Avg score" value={data.summary.avgScore} color="coral" icon={<IconBadge name="score" color="#EC4899" />} />
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          <div className="card p-5 lg:col-span-2">
            <h3 className="font-display font-bold mb-4 text-[15px]">Score trend</h3>
            {trendData.length === 0 ? (
              <Empty title="No data yet" subtitle="Take a quiz to populate your trend." />
            ) : (
              <Suspense fallback={<Skeleton className="h-[260px]" />}>
                <ScoreTrendChart data={trendData} />
              </Suspense>
            )}
          </div>

          <div className="card p-5">
            <h3 className="font-display font-bold mb-4 text-[15px]">Strengths & weaknesses</h3>
            <div className="space-y-3 text-[13.5px]">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-subtle">Strongest</div>
                <div className="font-display font-bold text-primary-dark">
                  {data.summary.strongest?.categoryName || '—'}{' '}
                  {data.summary.strongest && (
                    <span className="text-[12px] text-ink-muted font-normal">
                      ({data.summary.strongest.accuracy}%)
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-subtle">Weakest</div>
                <div className="font-display font-bold text-coral-dark">
                  {data.summary.weakest?.categoryName || '—'}{' '}
                  {data.summary.weakest && (
                    <span className="text-[12px] text-ink-muted font-normal">
                      ({data.summary.weakest.accuracy}%)
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-ink-subtle">Streak</div>
                <div className="font-display font-bold">{data.summary.streak}🔥</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-5 mt-5">
          <div className="card p-5 lg:col-span-2">
            <h3 className="font-display font-bold mb-4 text-[15px]">Category mastery</h3>
            {data.categoryMastery.length === 0 ? (
              <Empty title="No category data yet" />
            ) : (
              <Suspense fallback={<Skeleton className="h-[260px]" />}>
                <CategoryMasteryChart data={data.categoryMastery} />
              </Suspense>
            )}
          </div>

          <div className="card p-5">
            <h3 className="font-display font-bold mb-4 text-[15px]">Smart recommendations</h3>
            {data.recommendations.length === 0 ? (
              <Empty title="All caught up" />
            ) : (
              <div className="space-y-3">
                {data.recommendations.map((r, i) => (
                  <div key={i} className="border border-black/5 rounded-xl p-3.5">
                    <div className="font-display font-bold text-[13px]">{r.title}</div>
                    <div className="text-[12px] text-ink-muted mt-1">{r.detail}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
