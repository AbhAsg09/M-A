'use client';

import { useEffect, useState } from 'react';
import { Heatmap, Archetype } from '@/lib/types';
import { StorageUtils } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { BarChart3, Target } from 'lucide-react';

export default function DashboardPage() {
  const [heatmapCount, setHeatmapCount] = useState(0);
  const [archetypeCount, setArchetypeCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setHeatmapCount(StorageUtils.getHeatmaps().length);
    setArchetypeCount(StorageUtils.getArchetypes().length);
  }, []);

  if (!mounted) return null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <h1 className="text-5xl font-bold mb-4">Heatmap & Archetype Manager</h1>
          <p className="text-xl text-blue-100 max-w-2xl">
            Create, manage, and analyze business capability heatmaps and archetypes for M&A
            processes
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Heatmaps Card */}
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wide">
                  Total Heatmaps
                </h3>
                <p className="text-4xl font-bold text-gray-900 mt-2">{heatmapCount}</p>
                <p className="text-gray-600 mt-4 mb-6">
                  {heatmapCount === 0
                    ? 'Upload your first Excel file to get started'
                    : `You have ${heatmapCount} heatmap${heatmapCount > 1 ? 's' : ''} saved`}
                </p>
              </div>
              <BarChart3 className="w-16 h-16 text-blue-500 opacity-20" />
            </div>

            <Link href="/heatmaps" className="block">
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                Go to Heatmaps
              </Button>
            </Link>
          </div>

          {/* Archetypes Card */}
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wide">
                  Total Archetypes
                </h3>
                <p className="text-4xl font-bold text-gray-900 mt-2">{archetypeCount}</p>
                <p className="text-gray-600 mt-4 mb-6">
                  {archetypeCount === 0
                    ? 'Create archetypes from your heatmaps'
                    : `You have ${archetypeCount} archetype${archetypeCount > 1 ? 's' : ''} saved`}
                </p>
              </div>
              <Target className="w-16 h-16 text-purple-500 opacity-20" />
            </div>

            <Link href="/archetypes" className="block">
              <Button className="w-full bg-purple-600 hover:bg-purple-700">
                Go to Archetypes
              </Button>
            </Link>
          </div>
        </div>

        {/* Feature Overview */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Features</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">📊 Upload Heatmaps</h3>
              <p className="text-sm text-gray-600">
                Import Excel files with business capability data
              </p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">🎯 Create Archetypes</h3>
              <p className="text-sm text-gray-600">
                Build variations of your heatmaps with custom importance levels
              </p>
            </div>

            <div className="p-4 bg-orange-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">✏️ Interactive Editor</h3>
              <p className="text-sm text-gray-600">
                Click Level 3 items to cycle through importance levels
              </p>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">📥 Export Data</h3>
              <p className="text-sm text-gray-600">
                Download as Excel or SVG for sharing and analysis
              </p>
            </div>
          </div>
        </div>

        {/* Getting Started */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Getting Started</h2>

          <div className="space-y-3 text-gray-700">
            <p>
              <strong>1. Create a Heatmap:</strong> Go to the Heatmaps page and upload an Excel
              file with columns: Value Stage, Level 1, Level 2, Level 3
            </p>
            <p>
              <strong>2. View Heatmap:</strong> Click "View" on any heatmap card to see the full
              hierarchy diagram
            </p>
            <p>
              <strong>3. Create Archetype:</strong> Go to Archetypes and create a new archetype
              based on your heatmap
            </p>
            <p>
              <strong>4. Edit Archetype:</strong> Click "Edit" to open the interactive editor and
              set importance levels by clicking Level 3 items
            </p>
            <p>
              <strong>5. Export:</strong> Download your archetype as Excel or SVG format
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
