'use client';

import { useEffect, useState } from 'react';
import { Heatmap, Archetype } from '@/lib/types';
import { StorageUtils } from '@/lib/storage';
import { ArchetypeCard } from '@/components/archetype-card';
import { Button } from '@/components/ui/button';
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Link from 'next/link';
import { ArrowLeft, Plus } from 'lucide-react';
import { DataUtils } from '@/lib/data-utils';

export default function ArchetypesPage() {
  const [archetypes, setArchetypes] = useState<Archetype[]>([]);
  const [heatmaps, setHeatmaps] = useState<Heatmap[]>([]);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [selectedHeatmapId, setSelectedHeatmapId] = useState('');

  useEffect(() => {
    setMounted(true);
    setArchetypes(StorageUtils.getArchetypes());
    setHeatmaps(StorageUtils.getHeatmaps());
  }, []);

  const handleCreateArchetype = () => {
    if (!name || !selectedHeatmapId) return;

    const heatmap = StorageUtils.getHeatmapById(selectedHeatmapId);
    if (!heatmap) return;

    const newArchetype: Archetype = {
      id: Date.now().toString(),
      name,
      heatmapId: selectedHeatmapId,
      createdDate: new Date().toISOString(),
      data: JSON.parse(JSON.stringify(heatmap.data)), // Deep copy
    };

    StorageUtils.addArchetype(newArchetype);
    setArchetypes(StorageUtils.getArchetypes());
    setName('');
    setSelectedHeatmapId('');
    setOpen(false);
  };

  const handleDelete = (id: string) => {
    StorageUtils.deleteArchetype(id);
    setArchetypes(StorageUtils.getArchetypes());
  };

  const handleExportAll = () => {
    if (archetypes.length === 0) return;
    DataUtils.exportMultipleToExcel(archetypes);
  };

  if (!mounted) return null;

  const getHeatmapName = (heatmapId: string) => {
    return StorageUtils.getHeatmapById(heatmapId)?.name || 'Unknown';
  };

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
            <h1 className="text-4xl font-bold text-gray-900">Archetypes</h1>
            <p className="text-gray-600 mt-2">Create and manage archetype variations</p>
          </div>

          <div className="flex gap-2">
            {archetypes.length > 0 && (
              <Button onClick={handleExportAll} variant="outline">
                Export All
              </Button>
            )}
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Archetype
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Archetype</DialogTitle>
                  <DialogDescription>
                    Select a heatmap and give your archetype a name.
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Archetype Name</label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Q1 Strategy"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Base Heatmap</label>
                    <Select value={selectedHeatmapId} onValueChange={setSelectedHeatmapId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a heatmap" />
                      </SelectTrigger>
                      <SelectContent>
                        {heatmaps.map((h) => (
                          <SelectItem key={h.id} value={h.id}>
                            {h.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button onClick={handleCreateArchetype} className="w-full">
                    Create
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Archetypes Grid */}
        {archetypes.length > 0 ? (
          <div>
            <h2 className="text-2xl font-bold mb-6">Your Archetypes ({archetypes.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {archetypes.map((archetype) => (
                <ArchetypeCard
                  key={archetype.id}
                  archetype={archetype}
                  heatmapName={getHeatmapName(archetype.heatmapId)}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </div>
        ) : (
          <Empty>
            <EmptyHeader>
              <div className="text-6xl mb-2">🎯</div>
              <EmptyTitle>No Archetypes Yet</EmptyTitle>
              <EmptyDescription>Create an archetype from an existing heatmap</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </main>
  );
}
