import { Suspense, lazy, useEffect, useState } from 'react';
import Topbar from '../../components/Topbar';
import StatCard from '../../components/StatCard';
import Empty from '../../components/Empty';
import { analyticsApi } from '../../api/quiz';
import IconBadge from '../../components/IconBadge';
import { StatsSkeleton, Skeleton } from '../../components/Skeleton';

const DailyActivityChart = lazy(() =>
  import('./AdminOverviewCharts').then((m) => ({ default: m.DailyActivityChart }))
);
const TopCategoriesChart = lazy(() =>
  import('./AdminOverviewCharts').then((m) => ({ default: m.TopCategoriesChart }))
);

export default function AdminOverview() {
  const [data, setData] = useState(null);

  useEffect(() => {
    analyticsApi.adminOverview().then(setData);
  }, []);

  if (!data) {
    return (
      <>
        <Topbar title="Admin Overview" subtitle="Platform usage, content health, and moderation flags." />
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

  return (
    <>
      <Topbar title="Admin Overview" subtitle="Platform usage, content health, and moderation flags." />
      <div className="p-4 sm:p-7 flex-1 space-y-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Active students" value={data.cards.activeUsers} sub={`of ${data.cards.totalUsers}`} color="green" icon={<IconBadge name="users" color="#6366F1" />} />
          <StatCard label="Quizzes played" value={data.cards.totalQuizzes} sub="all time" color="purple" icon={<IconBadge name="activity" color="#8B5CF6" />} />
          <StatCard label="Avg score" value={data.cards.avgScore} sub="per attempt" color="amber" icon={<IconBadge name="score" color="#F59E0B" />} />
          <StatCard label="Flagged sessions" value={data.cards.flagged} sub="anti-cheat triggers" color="coral" icon={<IconBadge name="flag" color="#EC4899" />} />
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          <div className="card p-4 sm:p-5 lg:col-span-2">
            <h3 className="font-display font-bold mb-4 text-[15px]">Daily activity (7 days)</h3>
            {data.usageSeries.length === 0 ? (
              <Empty title="No activity yet" />
            ) : (
              <Suspense fallback={<Skeleton className="h-[240px]" />}>
                <DailyActivityChart data={data.usageSeries} />
              </Suspense>
            )}
          </div>

          <div className="card p-4 sm:p-5">
            <h3 className="font-display font-bold mb-4 text-[15px]">Library</h3>
            <div className="space-y-3 text-[13.5px]">
              <Row label="Categories" value={data.cards.categories} />
              <Row label="Questions" value={data.cards.questions} />
              <Row label="Total users" value={data.cards.totalUsers} />
              <Row label="Active sessions" value={data.cards.activeUsers} />
            </div>
          </div>
        </div>

        <div className="card p-4 sm:p-5">
          <h3 className="font-display font-bold mb-4 text-[15px]">Top categories</h3>
          {data.categoryBreakdown.length === 0 ? (
            <Empty title="No data yet" />
          ) : (
            <Suspense fallback={<Skeleton className="h-[280px]" />}>
              <TopCategoriesChart data={data.categoryBreakdown} />
            </Suspense>
          )}
        </div>
      </div>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-muted">{label}</span>
      <span className="font-display font-extrabold text-primary-dark">{value}</span>
    </div>
  );
}
