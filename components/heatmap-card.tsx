'use client';

import { Heatmap } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, Trash2 } from 'lucide-react';
import Link from 'next/link';

interface HeatmapCardProps {
  heatmap: Heatmap;
  onDelete: (id: string) => void;
}

export function HeatmapCard({ heatmap, onDelete }: HeatmapCardProps) {
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <h3 className="text-lg font-bold mb-2">{heatmap.name}</h3>
      <p className="text-sm text-gray-600 mb-4">
        Created: {new Date(heatmap.createdDate).toLocaleDateString()}
      </p>

      <div className="flex gap-2">
        <Link href={`/heatmaps/${heatmap.id}`} className="flex-1">
          <Button variant="default" className="w-full" size="sm">
            <Eye className="w-4 h-4 mr-1" />
            View
          </Button>
        </Link>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(heatmap.id)}
          className="px-3"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
