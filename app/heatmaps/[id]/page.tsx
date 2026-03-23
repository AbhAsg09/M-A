'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Heatmap } from '@/lib/types';
import { StorageUtils } from '@/lib/storage';
import { HierarchyLayout } from '@/components/hierarchy-layout';
import { Button } from '@/components/ui/button';
import { DataUtils } from '@/lib/data-utils';
import Link from 'next/link';
import { ArrowLeft, Download } from 'lucide-react';

export default function HeatmapViewerPage() {
  const params = useParams();
  const router = useRouter();
  const [heatmap, setHeatmap] = useState<Heatmap | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = params.id as string;
    const foundHeatmap = StorageUtils.getHeatmapById(id);
    setHeatmap(foundHeatmap);
  }, [params.id]);

  const handleExportJPG = async () => {
    if (!heatmap) return;
    await DataUtils.exportJPG(heatmap.name, heatmap.data, 'hierarchy-diagram');
  };

  if (!mounted || !heatmap) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <Link href="/heatmaps">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Heatmaps
            </Button>
          </Link>
          <p>Loading...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <Link href="/heatmaps">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Heatmaps
          </Button>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">{heatmap.name}</h1>
            <p className="text-gray-600 mt-2">
              Created: {new Date(heatmap.createdDate).toLocaleDateString()}
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleExportJPG} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export as JPG
            </Button>
          </div>
        </div>

        {/* Diagram */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <HierarchyLayout data={heatmap.data} diagramId="hierarchy-diagram" />
        </div>
      </div>
    </main>
  );
}
