'use client';

import { Archetype } from '@/lib/types';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit2, Trash2 } from 'lucide-react';
import Link from 'next/link';

interface ArchetypeCardProps {
  archetype: Archetype;
  heatmapName?: string;
  onDelete: (id: string) => void;
}

export function ArchetypeCard({ archetype, heatmapName, onDelete }: ArchetypeCardProps) {
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <h3 className="text-lg font-bold mb-2">{archetype.name}</h3>
      <p className="text-sm text-gray-600 mb-1">
        Heatmap: {heatmapName || 'Unknown'}
      </p>
      <p className="text-sm text-gray-600 mb-4">
        Created: {new Date(archetype.createdDate).toLocaleDateString()}
      </p>

      <div className="flex gap-2">
        <Link href={`/archetypes/${archetype.id}/edit`} className="flex-1">
          <Button variant="default" className="w-full" size="sm">
            <Edit2 className="w-4 h-4 mr-1" />
            Edit
          </Button>
        </Link>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(archetype.id)}
          className="px-3"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}
