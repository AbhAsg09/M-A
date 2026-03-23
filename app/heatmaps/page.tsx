'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heatmap } from '@/lib/types';
import { StorageUtils } from '@/lib/storage';
import { HeatmapCard } from '@/components/heatmap-card';
import { UploadHeatmap } from '@/components/upload-heatmap';
import { Button } from '@/components/ui/button';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function HeatmapsPage() {
  const router = useRouter();
  const [heatmaps, setHeatmaps] = useState<Heatmap[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setHeatmaps(StorageUtils.getHeatmaps());
  }, []);

  const handleHeatmapParsed = (name: string, data: any) => {
    const newHeatmap: Heatmap = {
      id: Date.now().toString(),
      name,
      createdDate: new Date().toISOString(),
      data,
    };

    StorageUtils.addHeatmap(newHeatmap);
    setHeatmaps(StorageUtils.getHeatmaps());
  };

  const handleDelete = (id: string) => {
    StorageUtils.deleteHeatmap(id);
    setHeatmaps(StorageUtils.getHeatmaps());
  };

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/">
              <Button variant="ghost" size="sm" className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-4xl font-bold text-gray-900">Heatmaps</h1>
            <p className="text-gray-600 mt-2">Manage and view your heatmap data</p>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8 max-w-md">
          <h2 className="text-lg font-semibold mb-4">Create New Heatmap</h2>
          <p className="text-sm text-gray-600 mb-4">
            Upload an Excel file with columns: Value Stage, Level 1, Level 2, Level 3
          </p>
          <UploadHeatmap onHeatmapParsed={handleHeatmapParsed} />
        </div>

        {/* Heatmaps Grid */}
        {heatmaps.length > 0 ? (
          <div>
            <h2 className="text-2xl font-bold mb-6">Your Heatmaps ({heatmaps.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {heatmaps.map((heatmap) => (
                <HeatmapCard key={heatmap.id} heatmap={heatmap} onDelete={handleDelete} />
              ))}
            </div>
          </div>
        ) : (
          <Empty>
            <EmptyHeader>
              <div className="text-6xl mb-2">📊</div>
              <EmptyTitle>No Heatmaps Yet</EmptyTitle>
              <EmptyDescription>Upload an Excel file to create your first heatmap</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </main>
  );
}
