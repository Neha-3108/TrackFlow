export type UserRole = 'admin' | 'production_manager' | 'branch_manager';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  branch_id: number | null;
  branch_name?: string | null;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  category: string;
  unit: string;
  unit_cost: number;
  is_demo: number;
}

export interface Branch {
  id: number;
  name: string;
  location: string;
  storage_capacity: number;
  is_demo: number;
}

export interface MetaResponse {
  products: Product[];
  branches: Branch[];
  datasetInfo: {
    demoRecords: number;
    uploadedRecords: number;
    hasDemoData: boolean;
  };
}

export interface DashboardResponse {
  kpis: {
    totalProducts: number;
    totalBranches: number;
    totalPredictedDemand: number;
    totalActualProduction: number;
    availableInventory: number;
    totalStorageCapacity: number;
    storageUtilizationPct: number;
    overproductionAlertsCount: number;
    underproductionAlertsCount: number;
  };
  timeSeries: {
    date: string;
    demand: number;
    sales: number;
    production: number;
  }[];
  branchComparison: {
    branchId: number;
    branchName: string;
    location: string;
    storageCapacity: number;
    currentStock: number;
    predictedDemand: number;
    actualProduction: number;
    utilizationPct: number;
  }[];
  productComparison: {
    productName: string;
    predictedDemand: number;
    actualProduction: number;
    availableStock: number;
  }[];
  alerts: {
    severity: 'critical' | 'warning';
    type: string;
    branchName: string;
    productName: string;
    detail: string;
  }[];
}

export interface ForecastResponse {
  productId: number;
  productName: string;
  branchId: number | null;
  branchName: string;
  horizonDays: number;
  selectedModel: string;
  modelLabel: string;
  dataStatus: 'sufficient' | 'limited' | 'insufficient';
  warning: string | null;
  metrics: {
    mae: number | null;
    rmse: number | null;
    mape: number | null;
    r2: number | null;
    testPoints: number;
  };
  history: {
    date: string;
    demand: number;
    sales: number;
    production: number;
  }[];
  forecast: {
    date: string;
    predicted: number;
    lower: number;
    upper: number;
  }[];
  totalPredictedDemand: number;
  avgDailyPredicted: number;
}

export interface ProductionPlanItem {
  inventoryId: number;
  branchId: number;
  branchName: string;
  branchLocation: string;
  productId: number;
  sku: string;
  productName: string;
  unit: string;
  predictedDemand: number;
  availableStock: number;
  pendingOrders: number;
  safetyStock: number;
  recentActualProduction: number;
  recommendedProduction: number;
  varianceVsActual: number;
  status: 'Shortage Risk' | 'Overproduction' | 'Optimal';
  branchStorageCapacity: number;
  branchUsedStorage: number;
  branchRemainingStorage: number;
  capacityWarning: string | null;
  rationale: string;
}

export interface InventoryItem {
  id: number;
  branchId: number;
  branchName: string;
  branchCapacity: number;
  productId: number;
  sku: string;
  productName: string;
  category: string;
  unit: string;
  currentStock: number;
  safetyStock: number;
  pendingOrders: number;
  updatedAt: string;
  stockStatus: 'Low Stock' | 'Excess Stock' | 'Healthy';
}

export interface StorageSummary {
  branchId: number;
  branchName: string;
  location: string;
  totalCapacity: number;
  usedCapacity: number;
  remainingCapacity: number;
  utilizationPct: number;
  status: 'Near Capacity' | 'High' | 'Healthy';
}

export interface EnrichedBranch extends Branch {
  productsManufactured: string[];
  productCount: number;
  currentStock: number;
  pendingOrders: number;
  historicalDemand: number;
  totalProduction: number;
  totalSales: number;
  utilizationPct: number;
  remainingStorage: number;
}

export interface DistributionResponse {
  horizonDays: number;
  summary: {
    totalTransfers: number;
    totalUnitsTransferred: number;
    productionAvoided: number;
    totalNewProductionRecommended: number;
    surplusBranchesCount: number;
    deficitBranchesCount: number;
  };
  transfers: {
    id: string;
    productId: number;
    productName: string;
    sku: string;
    fromBranchId: number;
    fromBranchName: string;
    toBranchId: number;
    toBranchName: string;
    quantity: number;
    fromSurplusBefore: number;
    toDeficitBefore: number;
    toRemainingStorage: number;
    reason: string;
  }[];
  productionDirectives: {
    branchId: number;
    branchName: string;
    productId: number;
    productName: string;
    sku: string;
    postTransferDeficit: number;
    recommendedProduction: number;
    branchRemainingStorage: number;
    reason: string;
  }[];
  branchPositions: {
    branchId: number;
    branchName: string;
    productId: number;
    productName: string;
    availableStock: number;
    requiredStock: number;
    netPosition: number;
    classification: 'Surplus' | 'Deficit' | 'Balanced';
  }[];
  recentLogs: {
    id: number;
    quantity: number;
    reason: string;
    executedBy: string;
    createdAt: string;
    fromBranchName: string;
    toBranchName: string;
    productName: string;
    sku: string;
  }[];
}

export interface ValidationPreview {
  fileName: string;
  totalRows: number;
  validRowsCount: number;
  invalidRowsCount: number;
  missingNumericRowsCount: number;
  duplicateInFileCount: number;
  duplicateInDbCount: number;
  previewRows: {
    rowNumber: number;
    date: string | null;
    branchName: string;
    productName: string;
    salesQty: number | null;
    demandQty: number | null;
    productionQty: number | null;
    availableInventory: number | null;
    storageCapacity: number | null;
    issues: string[];
    isDuplicateInFile: boolean;
    isDuplicateInDb: boolean;
  }[];
  errorsSample: { rowNumber: number; issues: string[] }[];
}

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  branch_id: number | null;
  branch_name: string | null;
  is_active: number;
  created_at: string;
}
