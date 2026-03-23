'use client';

import { HierarchyData, Level3Node } from '@/lib/types';

interface HierarchyLayoutProps {
  data: HierarchyData;
  onLevel3Click?: (l1: string, l2: string, l3Index: number) => void;
  interactive?: boolean;
  diagramId?: string;
}

export function HierarchyLayout({
  data,
  onLevel3Click,
  interactive = false,
  diagramId = 'hierarchy-diagram',
}: HierarchyLayoutProps) {
  const getImportanceColor = (importance: number) => {
    switch (importance) {
      case 3:
        return 'bg-red-500';
      case 2:
        return 'bg-orange-500';
      case 1:
        return 'bg-green-500';
      default:
        return 'bg-white border-2 border-gray-300';
    }
  };

  const getImportanceTextColor = (importance: number) => {
    return importance === 0 ? 'text-gray-700' : 'text-white';
  };

  return (
    <div id={diagramId} className="bg-white p-6 rounded-lg overflow-x-auto">
      {/* Title */}
      <h2 className="text-2xl font-bold mb-6">{data.process}</h2>

      <div className="min-w-full">
        {/* Value Stages Row */}
        <div className="flex mb-8 gap-4">
          {data.valueStages.map((stage, i) => (
            <div
              key={i}
              className="flex-1 min-w-[150px] px-4 py-3 bg-gray-200 border-2 border-gray-400 rounded text-sm font-semibold text-center"
            >
              {stage}
            </div>
          ))}
        </div>

        {/* Level 1 Sections */}
        <div className="space-y-8">
          {data.level1.map((l1, l1Index) => (
            <div key={l1Index} className="border-2 border-gray-300 rounded-lg overflow-hidden">
              {/* Level 1 Header */}
              <div className="bg-green-600 text-white font-bold text-lg px-4 py-3">
                {l1.name}
              </div>

              {/* Level 1 Content */}
              <div className="p-4 bg-gray-50">
                {/* Level 2 Grid */}
                <div
                  className="grid gap-4"
                  style={{ gridTemplateColumns: `repeat(${l1.level2.length}, 1fr)` }}
                >
                  {l1.level2.map((l2, l2Index) => (
                    <div key={l2Index} className="border border-gray-300 rounded bg-blue-50">
                      {/* Level 2 Header */}
                      <div className="bg-blue-200 px-3 py-2 font-semibold text-sm border-b border-gray-300">
                        {l2.name}
                      </div>

                      {/* Level 3 Stack */}
                      <div className="p-2 space-y-2">
                        {l2.level3.map((l3, l3Index) => (
                          <button
                            key={l3Index}
                            onClick={() => {
                              if (interactive && onLevel3Click) {
                                onLevel3Click(l1.name, l2.name, l3Index);
                              }
                            }}
                            disabled={!interactive}
                            className={`w-full px-2 py-2 rounded text-xs font-medium transition-all ${getImportanceColor(
                              l3.importance,
                            )} ${getImportanceTextColor(l3.importance)} ${interactive ? 'cursor-pointer hover:shadow-md' : 'cursor-default'}`}
                            title={interactive ? 'Click to cycle importance (NONE → 1 → 2 → 3)' : undefined}
                          >
                            {l3.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
