export interface Level3Node {
  name: string;
  importance: 0 | 1 | 2 | 3; // 0 = NONE, 1 = Green, 2 = Orange, 3 = Red
}

export interface Level2 {
  name: string;
  level3: Level3Node[];
}

export interface Level1 {
  name: string;
  level2: Level2[];
}

export interface HierarchyData {
  process: string;
  valueStream: string;
  valueStages: string[]; // e.g., ["Strategy & Targeting", "Pre-Sign", "Sign-To-Close", "Post-Close"]
  level1: Level1[];
}

export interface Heatmap {
  id: string;
  name: string;
  createdDate: string;
  data: HierarchyData;
}

export interface Archetype {
  id: string;
  name: string;
  heatmapId: string;
  createdDate: string;
  data: HierarchyData; // Copy of heatmap data with modified importance values
}

export interface ExportRow {
  processValueStream: string;
  level1: string;
  level2: string;
  level3: string;
  importance: 0 | 1 | 2 | 3;
}
