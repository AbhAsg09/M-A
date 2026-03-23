import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import html2canvas from 'html2canvas';
import { HierarchyData, ExportRow, Archetype } from './types';

// Data utilities for heatmap and archetype management

export const DataUtils = {
  // Parse Excel file into HierarchyData
  parseExcelFile: async (file: File): Promise<HierarchyData | null> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });

          // Sheet 1: Process Mapping (Process Value Stream, Value Stage)
          let processName = '';
          let valueStages: string[] = [];

          if (workbook.SheetNames.length > 0) {
            const sheet1 = workbook.Sheets[workbook.SheetNames[0]];
            const processRows = XLSX.utils.sheet_to_json<any>(sheet1);

            if (processRows.length > 0) {
              // Get process name from first row
              const processColumn = Object.keys(processRows[0]).find(
                (key) => key.toLowerCase().includes('process')
              );
              const stageColumn = Object.keys(processRows[0]).find(
                (key) => key.toLowerCase().includes('value') && key.toLowerCase().includes('stage')
              );

              if (processColumn) {
                processName = processRows[0][processColumn]?.toString().trim() || '';
              }

              // Extract stages in order, preserving order and removing duplicates
              if (stageColumn) {
                const stagesSet = new Map<string, boolean>();
                processRows.forEach((row) => {
                  const stage = row[stageColumn]?.toString().trim();
                  if (stage && !stagesSet.has(stage)) {
                    stagesSet.set(stage, true);
                    valueStages.push(stage);
                  }
                });
              }
            }
          }

          // Sheet 2: Capability Mapping (Process Value Stream, Level 1, Level 2, Level 3)
          let capabilityRows: any[] = [];

          if (workbook.SheetNames.length > 1) {
            const sheet2 = workbook.Sheets[workbook.SheetNames[1]];
            capabilityRows = XLSX.utils.sheet_to_json<any>(sheet2);
          }

          if (capabilityRows.length === 0) {
            resolve(null);
            return;
          }

          // Find column names (handle variations)
          const firstRow = capabilityRows[0];
          const l1Column = Object.keys(firstRow).find(
            (key) => key.toLowerCase().includes('level 1') || key.toLowerCase().includes('level1')
          );
          const l2Column = Object.keys(firstRow).find(
            (key) => key.toLowerCase().includes('level 2') || key.toLowerCase().includes('level2')
          );
          const l3Column = Object.keys(firstRow).find(
            (key) => key.toLowerCase().includes('level 3') || key.toLowerCase().includes('level3')
          );

          // Build hierarchy preserving order
          const level1Order: string[] = [];
          const level1Map = new Map<string, string[]>();
          const level2Map = new Map<string, string[]>();

          capabilityRows.forEach((row) => {
            const l1 = (l1Column && row[l1Column]?.toString().trim()) || '';
            const l2 = (l2Column && row[l2Column]?.toString().trim()) || '';
            const l3 = (l3Column && row[l3Column]?.toString().trim()) || '';

            if (!l1 || !l2 || !l3) return;

            // Track Level 1 order
            if (!level1Order.includes(l1)) {
              level1Order.push(l1);
              level1Map.set(l1, []);
            }

            // Track Level 2 order per Level 1
            const l2Key = `${l1}||${l2}`;
            if (!level1Map.get(l1)!.includes(l2)) {
              level1Map.get(l1)!.push(l2);
            }

            if (!level2Map.has(l2Key)) {
              level2Map.set(l2Key, []);
            }

            // Add Level 3, avoiding duplicates
            if (!level2Map.get(l2Key)!.includes(l3)) {
              level2Map.get(l2Key)!.push(l3);
            }
          });

          // Convert to HierarchyData structure maintaining order
          const level1Array = level1Order.map((l1Name) => ({
            name: l1Name,
            level2: (level1Map.get(l1Name) || []).map((l2Name) => ({
              name: l2Name,
              level3: (level2Map.get(`${l1Name}||${l2Name}`) || []).map((l3Name) => ({
                name: l3Name,
                importance: 0 as const,
              })),
            })),
          }));

          const hierarchyData: HierarchyData = {
            process: processName || 'Process',
            valueStream: processName || 'Process',
            valueStages,
            level1: level1Array,
          };

          resolve(hierarchyData);
        } catch (error) {
          console.error('Error parsing Excel:', error);
          resolve(null);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  },

  // Export archetype as JPG
  exportJPG: async (name: string, data: HierarchyData, elementId: string) => {
    try {
      // Generate SVG from the data
      const svgString = DataUtils.dataToSVG(data);
      
      // Convert SVG string to canvas
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        console.error('Could not get canvas context');
        return;
      }

      // Parse SVG dimensions
      const svgMatch = svgString.match(/width="(\d+)"\s+height="(\d+)"/);
      const width = svgMatch ? parseInt(svgMatch[1]) : 1200;
      const height = svgMatch ? parseInt(svgMatch[2]) : 800;

      // Set canvas size
      canvas.width = width * 2; // 2x for better quality
      canvas.height = height * 2;
      ctx.scale(2, 2);

      // Create blob from SVG
      const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);

      // Load SVG into image and draw to canvas
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0);

        // Convert canvas to JPG
        canvas.toBlob((canvasBlob) => {
          if (canvasBlob) {
            saveAs(canvasBlob, `${name}.jpg`);
          }
          URL.revokeObjectURL(url);
        }, 'image/jpeg', 0.95);
      };

      img.onerror = () => {
        console.error('Error loading SVG image');
        URL.revokeObjectURL(url);
      };

      img.src = url;
    } catch (error) {
      console.error('Error exporting JPG:', error);
    }
  },

  // Convert data to SVG string
  dataToSVG: (data: HierarchyData): string => {
    const padding = 20;
    const valueStageHeight = 60;
    const l1HeaderHeight = 40;
    const l2HeaderHeight = 35;
    const l3NodeHeight = 28;
    const nodeGap = 10;
    const columnGap = 15;

    // Calculate dimensions
    let yPos = padding;

    // Title height
    yPos += 40;

    // Value stages
    yPos += valueStageHeight + padding;

    // Calculate height for all levels
    let contentHeight = 0;
    data.level1.forEach((l1) => {
      contentHeight += l1HeaderHeight + padding;
      const maxL3Count = Math.max(...l1.level2.map((l2) => l2.level3.length));
      contentHeight += maxL3Count * (l3NodeHeight + nodeGap) + l2HeaderHeight + padding * 2;
      contentHeight += padding;
    });

    const width = 1200;
    const height = yPos + contentHeight;

    let svgContent = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">`;
    svgContent += `<defs><style>text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }</style></defs>`;

    // Background
    svgContent += `<rect width="${width}" height="${height}" fill="white"/>`;

    yPos = padding;

    // Title
    svgContent += `<text x="${padding}" y="${yPos + 25}" font-size="24" font-weight="bold" fill="#000">${data.process}</text>`;
    yPos += 40;

    // Value Stages
    yPos += padding / 2;
    const stageBoxWidth = (width - padding * 2) / data.valueStages.length;
    data.valueStages.forEach((stage, i) => {
      const x = padding + i * stageBoxWidth;
      svgContent += `<rect x="${x + 5}" y="${yPos}" width="${stageBoxWidth - 10}" height="${valueStageHeight}" fill="#d1d5db" stroke="#666" stroke-width="2"/>`;
      svgContent += `<text x="${x + stageBoxWidth / 2}" y="${yPos + valueStageHeight / 2 + 5}" font-size="13" font-weight="600" text-anchor="middle" fill="#000">${stage}</text>`;
    });
    yPos += valueStageHeight + padding;

    // Level 1 sections
    data.level1.forEach((l1) => {
      // L1 Header
      svgContent += `<rect x="${padding}" y="${yPos}" width="${width - padding * 2}" height="${l1HeaderHeight}" fill="#16a34a" stroke="#000" stroke-width="1"/>`;
      svgContent += `<text x="${padding + 10}" y="${yPos + 25}" font-size="16" font-weight="bold" fill="white">${l1.name}</text>`;
      yPos += l1HeaderHeight + padding / 2;

      // Level 2 & 3 content
      const l2Width = (width - padding * 2 - columnGap * (l1.level2.length - 1)) / l1.level2.length;

      l1.level2.forEach((l2, l2Index) => {
        const l2X = padding + l2Index * (l2Width + columnGap);

        // L2 Header
        svgContent += `<rect x="${l2X}" y="${yPos}" width="${l2Width}" height="${l2HeaderHeight}" fill="#bfdbfe" stroke="#666" stroke-width="1"/>`;
        svgContent += `<text x="${l2X + l2Width / 2}" y="${yPos + 20}" font-size="12" font-weight="700" text-anchor="middle" fill="#000">${l2.name}</text>`;

        let l3YPos = yPos + l2HeaderHeight + nodeGap;

        // L3 nodes
        l2.level3.forEach((l3) => {
          let fillColor = '#fff';
          let textColor = '#000';
          let strokeColor = '#999';
          let strokeWidth = '2';

          if (l3.importance === 1) {
            fillColor = '#22c55e';
            textColor = '#fff';
            strokeColor = '#16a34a';
          } else if (l3.importance === 2) {
            fillColor = '#f97316';
            textColor = '#fff';
            strokeColor = '#ea580c';
          } else if (l3.importance === 3) {
            fillColor = '#ef4444';
            textColor = '#fff';
            strokeColor = '#dc2626';
          }

          svgContent += `<rect x="${l2X + 5}" y="${l3YPos}" width="${l2Width - 10}" height="${l3NodeHeight}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}"/>`;
          svgContent += `<text x="${l2X + l2Width / 2}" y="${l3YPos + 18}" font-size="10" font-weight="600" text-anchor="middle" fill="${textColor}">${l3.name}</text>`;

          l3YPos += l3NodeHeight + nodeGap;
        });
      });

      const maxL3Height = Math.max(...l1.level2.map((l2) => l2.level3.length * (l3NodeHeight + nodeGap)));
      yPos += l2HeaderHeight + maxL3Height + padding;
    });

    svgContent += '</svg>';
    return svgContent;
  },

  // Export archetype as Excel
  exportToExcel: (name: string, data: HierarchyData) => {
    const rows: ExportRow[] = [];

    data.level1.forEach((l1) => {
      l1.level2.forEach((l2) => {
        l2.level3.forEach((l3) => {
          rows.push({
            processValueStream: data.process,
            level1: l1.name,
            level2: l2.name,
            level3: l3.name,
            importance: l3.importance,
          });
        });
      });
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Archetype');
    XLSX.writeFile(workbook, `${name}.xlsx`);
  },

  // Export multiple archetypes as single Excel
  exportMultipleToExcel: (archetypes: Archetype[]) => {
    const allRows: (ExportRow & { archetypeName: string })[] = [];

    archetypes.forEach((archetype) => {
      archetype.data.level1.forEach((l1) => {
        l1.level2.forEach((l2) => {
          l2.level3.forEach((l3) => {
            allRows.push({
              archetypeName: archetype.name,
              processValueStream: archetype.data.process,
              level1: l1.name,
              level2: l2.name,
              level3: l3.name,
              importance: l3.importance,
            });
          });
        });
      });
    });

    const worksheet = XLSX.utils.json_to_sheet(allRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Archetypes');
    XLSX.writeFile(workbook, 'all-archetypes.xlsx');
  },

  // Convert HierarchyData to SVG string (for canvas rendering)
  generateDiagramSVG: (data: HierarchyData): string => {
    const width = 1200;
    const height = 800;
    let svgContent = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;

    // Background
    svgContent += `<rect width="${width}" height="${height}" fill="white"/>`;

    // Title
    svgContent += `<text x="20" y="30" font-size="20" font-weight="bold">${data.process}</text>`;

    // Value Stages
    const stageWidth = width / (data.valueStages.length + 1);
    let yPos = 60;
    data.valueStages.forEach((stage, i) => {
      const x = 50 + i * stageWidth;
      svgContent += `<rect x="${x}" y="${yPos}" width="${stageWidth - 20}" height="40" fill="#e0e0e0" stroke="#999" stroke-width="1"/>`;
      svgContent += `<text x="${x + 10}" y="${yPos + 25}" font-size="12">${stage}</text>`;
    });

    yPos += 60;

    // Level 1 sections
    data.level1.forEach((l1) => {
      svgContent += `<rect x="20" y="${yPos}" width="${width - 40}" height="30" fill="#4CAF50"/>`;
      svgContent += `<text x="30" y="${yPos + 20}" fill="white" font-weight="bold">${l1.name}</text>`;
      yPos += 40;

      // Level 2 columns
      const l2Width = (width - 40) / l1.level2.length;
      let l2XPos = 20;

      l1.level2.forEach((l2) => {
        svgContent += `<rect x="${l2XPos}" y="${yPos}" width="${l2Width}" height="25" fill="#e8f5e9" stroke="#999"/>`;
        svgContent += `<text x="${l2XPos + 5}" y="${yPos + 18}" font-size="11" font-weight="bold">${l2.name}</text>`;

        // Level 3 nodes
        let l3YPos = yPos + 30;
        l2.level3.forEach((l3) => {
          const color = l3.importance === 3 ? '#f44336' : l3.importance === 2 ? '#ff9800' : l3.importance === 1 ? '#4CAF50' : '#fff';
          const textColor = l3.importance === 0 ? '#000' : '#fff';
          svgContent += `<rect x="${l2XPos + 5}" y="${l3YPos}" width="${l2Width - 10}" height="20" fill="${color}" stroke="#999" stroke-width="1"/>`;
          svgContent += `<text x="${l2XPos + 10}" y="${l3YPos + 15}" font-size="9" fill="${textColor}">${l3.name}</text>`;
          l3YPos += 25;
        });

        l2XPos += l2Width;
      });

      yPos += Math.max(...l1.level2.map((l2) => l2.level3.length * 25 + 30));
      yPos += 20;
    });

    svgContent += '</svg>';
    return svgContent;
  },
};
