import { useState, useMemo } from 'react';
import { Topic } from '../lib/types';

interface ContributionGraphProps {
  topics: Topic[];
}

interface DayData {
  dateStr: string; // YYYY-MM-DD
  count: number;
  topics: Array<{ slug: string; title: string }>;
  level: 0 | 1 | 2 | 3 | 4;
}

export function ContributionGraph({ topics }: ContributionGraphProps) {
  // Extract all distinct years from the user's topics + current year
  const currentYear = new Date().getFullYear();

  const availableYears = useMemo(() => {
    const yearsSet = new Set<number>();
    yearsSet.add(currentYear);

    topics.forEach((t) => {
      let d: Date | null = null;
      if (t.createdAt?.toDate) {
        d = t.createdAt.toDate();
      } else if (t.updatedAt?.toDate) {
        d = t.updatedAt.toDate();
      } else if (typeof t.updatedAt === 'number') {
        d = new Date(t.updatedAt);
      }
      if (d && !isNaN(d.getFullYear())) {
        yearsSet.add(d.getFullYear());
      }
    });

    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [topics, currentYear]);

  const [selectedYear, setSelectedYear] = useState<number>(availableYears[0] || currentYear);
  const [hoveredDay, setHoveredDay] = useState<DayData | null>(null);

  // Map each day in the selected year to its topic contributions
  const yearContributionData = useMemo(() => {
    const dayMap = new Map<string, { count: number; topics: Array<{ slug: string; title: string }> }>();

    topics.forEach((t) => {
      let d: Date | null = null;
      if (t.createdAt?.toDate) {
        d = t.createdAt.toDate();
      } else if (t.updatedAt?.toDate) {
        d = t.updatedAt.toDate();
      } else if (typeof t.updatedAt === 'number') {
        d = new Date(t.updatedAt);
      }

      if (d && !isNaN(d.getTime()) && d.getFullYear() === selectedYear) {
        // Format YYYY-MM-DD
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const key = `${year}-${month}-${day}`;

        const existing = dayMap.get(key) || { count: 0, topics: [] };
        // 1 blog / note added = 1 pt
        existing.count += 1;
        existing.topics.push({ slug: t.slug, title: t.title });
        dayMap.set(key, existing);
      }
    });

    // Build complete calendar grid for selectedYear: 52-53 weeks x 7 days
    const startDate = new Date(selectedYear, 0, 1);
    const endDate = new Date(selectedYear, 11, 31);

    // Adjust start to the beginning of the week (Sunday = 0)
    const gridStart = new Date(startDate);
    gridStart.setDate(startDate.getDate() - startDate.getDay());

    // Adjust end to Saturday of the last week
    const gridEnd = new Date(endDate);
    gridEnd.setDate(endDate.getDate() + (6 - endDate.getDay()));

    const weeks: DayData[][] = [];
    let currentWeek: DayData[] = [];
    let cur = new Date(gridStart);

    let totalYearContributions = 0;

    while (cur <= gridEnd) {
      const year = cur.getFullYear();
      const month = String(cur.getMonth() + 1).padStart(2, '0');
      const day = String(cur.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      const isCurrentYear = year === selectedYear;
      const record = isCurrentYear ? dayMap.get(dateStr) : undefined;
      const count = record?.count || 0;
      if (isCurrentYear) {
        totalYearContributions += count;
      }

      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (count === 1) level = 1;
      else if (count === 2) level = 2;
      else if (count === 3) level = 3;
      else if (count >= 4) level = 4;

      currentWeek.push({
        dateStr,
        count,
        topics: record?.topics || [],
        level: isCurrentYear ? level : 0,
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }

      cur.setDate(cur.getDate() + 1);
    }

    if (currentWeek.length > 0) {
      weeks.push(currentWeek);
    }

    return { weeks, totalYearContributions };
  }, [topics, selectedYear]);

  // Color mapper matching GitHub contribution heatmap with Marginalia ink tone
  const getCellColor = (level: 0 | 1 | 2 | 3 | 4) => {
    switch (level) {
      case 1:
        return 'bg-[#9be9a8] dark:bg-[#0e4429] border-[#85d393] dark:border-[#0e4429]';
      case 2:
        return 'bg-[#40c463] dark:bg-[#006d32] border-[#38b157] dark:border-[#006d32]';
      case 3:
        return 'bg-[#30a14e] dark:bg-[#26a641] border-[#298d44] dark:border-[#26a641]';
      case 4:
        return 'bg-[#216e39] dark:bg-[#39d353] border-[#1b5e30] dark:border-[#39d353]';
      default:
        return 'bg-margin/60 dark:bg-margin border-rule';
    }
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="border border-rule bg-paper p-5 rounded-xs space-y-4 font-sans">
      {/* Header and Year Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
        <div>
          <h3 className="font-serif font-bold text-lg text-ink">
            {yearContributionData.totalYearContributions} contribution{yearContributionData.totalYearContributions === 1 ? '' : 's'} in {selectedYear}
          </h3>
          <p className="text-xs text-pencil">
            Each published note or blog equals 1 contribution point.
          </p>
        </div>

        {/* Year Selectors */}
        <div className="flex items-center space-x-1 text-xs">
          {availableYears.map((year) => (
            <button
              key={year}
              type="button"
              onClick={() => setSelectedYear(year)}
              className={`px-2.5 py-1 text-xs font-mono rounded-xs border transition-colors ${
                selectedYear === year
                  ? 'bg-ink text-paper border-ink font-semibold'
                  : 'bg-margin text-pencil border-rule hover:text-ink hover:border-ink'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          {/* Months header */}
          <div className="flex text-[10px] font-mono text-pencil pl-6 mb-1 space-x-7">
            {months.map((m) => (
              <span key={m} className="w-6 text-left">
                {m}
              </span>
            ))}
          </div>

          <div className="flex space-x-1">
            {/* Day of week labels */}
            <div className="flex flex-col justify-between text-[9px] font-mono text-pencil pr-1 select-none">
              <span>Sun</span>
              <span>Tue</span>
              <span>Thu</span>
              <span>Sat</span>
            </div>

            {/* Weeks */}
            <div className="flex space-x-[3px]">
              {yearContributionData.weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col space-y-[3px]">
                  {week.map((day, dIdx) => (
                    <div
                      key={dIdx}
                      onMouseEnter={() => setHoveredDay(day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      title={`${day.dateStr}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}
                      className={`w-[11px] h-[11px] rounded-[1px] border cursor-pointer transition-transform hover:scale-125 hover:z-10 ${getCellColor(
                        day.level
                      )}`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Hover Info & Legend */}
      <div className="flex flex-wrap items-center justify-between text-xs text-pencil pt-2 border-t border-rule gap-2">
        <div className="text-xs">
          {hoveredDay ? (
            <div className="text-ink">
              <span className="font-medium">
                {hoveredDay.count} contribution{hoveredDay.count === 1 ? '' : 's'}
              </span>{' '}
              on {hoveredDay.dateStr}
              {hoveredDay.topics.length > 0 && (
                <span className="text-pencil ml-1">
                  ({hoveredDay.topics.map((t) => t.title).join(', ')})
                </span>
              )}
            </div>
          ) : (
            <span>Hover over any square to inspect daily note activity.</span>
          )}
        </div>

        {/* Legend */}
        <div className="flex items-center space-x-1.5 text-[11px]">
          <span>Less</span>
          <div className="w-[10px] h-[10px] rounded-[1px] bg-margin border border-rule"></div>
          <div className="w-[10px] h-[10px] rounded-[1px] bg-[#9be9a8] dark:bg-[#0e4429] border border-[#85d393] dark:border-[#0e4429]"></div>
          <div className="w-[10px] h-[10px] rounded-[1px] bg-[#40c463] dark:bg-[#006d32] border border-[#38b157] dark:border-[#006d32]"></div>
          <div className="w-[10px] h-[10px] rounded-[1px] bg-[#30a14e] dark:bg-[#26a641] border border-[#298d44] dark:border-[#26a641]"></div>
          <div className="w-[10px] h-[10px] rounded-[1px] bg-[#216e39] dark:bg-[#39d353] border border-[#1b5e30] dark:border-[#39d353]"></div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
