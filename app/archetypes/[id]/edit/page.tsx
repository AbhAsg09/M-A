'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Archetype, HierarchyData } from '@/lib/types';
import { StorageUtils } from '@/lib/storage';
import { HierarchyLayout } from '@/components/hierarchy-layout';
import { Button } from '@/components/ui/button';
import { DataUtils } from '@/lib/data-utils';
import Link from 'next/link';
import { ArrowLeft, Download } from 'lucide-react';

export default function ArchetypeEditorPage() {
  const params = useParams();
  const router = useRouter();
  const [archetype, setArchetype] = useState<Archetype | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = params.id as string;
    const foundArchetype = StorageUtils.getArchetypeById(id);
    setArchetype(foundArchetype);
  }, [params.id]);

  const handleLevel3Click = (l1Name: string, l2Name: string, l3Index: number) => {
    if (!archetype) return;

    const newData: HierarchyData = JSON.parse(JSON.stringify(archetype.data));

    // Find the Level 1, Level 2, and Level 3
    const l1 = newData.level1.find((l) => l.name === l1Name);
    if (!l1) return;

    const l2 = l1.level2.find((l) => l.name === l2Name);
    if (!l2) return;

    const l3 = l2.level3[l3Index];
    if (!l3) return;

    // Cycle: 0 -> 1 -> 2 -> 3 -> 0
    l3.importance = ((l3.importance + 1) % 4) as 0 | 1 | 2 | 3;

    const updatedArchetype: Archetype = {
      ...archetype,
      data: newData,
    };

    StorageUtils.updateArchetype(archetype.id, updatedArchetype);
    setArchetype(updatedArchetype);
  };

  const handleExportJPG = async () => {
    if (!archetype) return;
    await DataUtils.exportJPG(archetype.name, archetype.data, 'hierarchy-diagram');
  };

  const handleExportExcel = () => {
    if (!archetype) return;
    DataUtils.exportToExcel(archetype.name, archetype.data);
  };

  if (!mounted || !archetype) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          <Link href="/archetypes">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Archetypes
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
        <Link href="/archetypes">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Archetypes
          </Button>
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">{archetype.name}</h1>
            <p className="text-gray-600 mt-2">
              Created: {new Date(archetype.createdDate).toLocaleDateString()}
            </p>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleExportJPG} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export as JPG
            </Button>
            <Button onClick={handleExportExcel} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
          </div>
        </div>

        {/* Legend */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <h2 className="font-semibold mb-3">Interactive Legend</h2>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white border-2 border-gray-300 rounded"></div>
              <span className="text-sm">Not Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-green-500 rounded"></div>
              <span className="text-sm">Importance: 1</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-orange-500 rounded"></div>
              <span className="text-sm">Importance: 2</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-red-500 rounded"></div>
              <span className="text-sm">Importance: 3</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-3">
            Click on any Level 3 item to cycle through importance levels.
          </p>
        </div>

        {/* Diagram */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <HierarchyLayout
            data={archetype.data}
            onLevel3Click={handleLevel3Click}
            interactive={true}
            diagramId="hierarchy-diagram"
          />
        </div>
      </div>
    </main>
  );
}
