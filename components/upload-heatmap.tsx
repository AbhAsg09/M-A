'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DataUtils } from '@/lib/data-utils';
import { HierarchyData } from '@/lib/types';
import { Upload } from 'lucide-react';

interface UploadHeatmapProps {
  onHeatmapParsed: (name: string, data: HierarchyData) => void;
}

export function UploadHeatmap({ onHeatmapParsed }: UploadHeatmapProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setError('Please upload an Excel file (.xlsx or .xls)');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await DataUtils.parseExcelFile(file);
      if (data) {
        const name = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
        onHeatmapParsed(name, data);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setError('Failed to parse Excel file. Please check the format.');
      }
    } catch (err) {
      setError('Error uploading file. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileChange}
        disabled={loading}
        className="hidden"
        aria-label="Upload Excel file"
      />
      <Button
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        className="w-full"
        variant="outline"
      >
        <Upload className="w-4 h-4 mr-2" />
        {loading ? 'Uploading...' : 'Upload Excel File'}
      </Button>
      {error && <p className="text-red-600 text-sm">{error}</p>}
    </div>
  );
}
