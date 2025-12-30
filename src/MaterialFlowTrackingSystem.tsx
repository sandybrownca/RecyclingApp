import React, { useEffect, useState } from 'react';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

import "./App.css"

// ============================================================================
// PHASE 1: DOMAIN MODELS & TYPES
// ============================================================================

// Core Domain Types
type WasteCategory = 'plastic' | 'metal' | 'organic' | 'glass' | 'paper';
type ProcessingStage = 'intake' | 'sorting' | 'cleaning' | 'processing' | 'output';
type FacilityId = string;

// Waste Intake Model
interface WasteIntake {
  id: string;
  category: WasteCategory;
  weight: number; // in kg
  source: string;
  facilityId: FacilityId;
  timestamp: Date;
  batchId: string;
}

// Processing Pipeline Model
interface ProcessingRecord {
  id: string;
  batchId: string;
  stage: ProcessingStage;
  inputWeight: number;
  outputWeight: number;
  wasteLoss: number;
  timestamp: Date;
  facilityId: FacilityId;
  category: WasteCategory;
}

// Output Model
interface RecycledOutput {
  id: string;
  batchId: string;
  category: WasteCategory;
  weight: number;
  qualityGrade: 'A' | 'B' | 'C';
  timestamp: Date;
  facilityId: FacilityId;
}

// Efficiency Metrics
interface EfficiencyMetrics {
  batchId: string;
  category: WasteCategory;
  totalInput: number;
  totalOutput: number;
  wasteLoss: number;
  efficiencyPercentage: number;
  carbonImpact: number;
}

// Alert System
type AlertSeverity = 'critical' | 'warning' | 'info';
type AlertType = 'low_efficiency' | 'high_waste_loss' | 'quality_degradation' | 'volume_threshold';

interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  batchId: string;
  category: WasteCategory;
  message: string;
  timestamp: Date;
  metrics?: {
    efficiency?: number;
    wasteLoss?: number;
    expectedEfficiency?: number;
  };
}

// Facility Model
interface Facility {
  id: FacilityId;
  name: string;
  location: string;
}

// ============================================================================
// PHASE 2: DATA LAYER (IN-MEMORY STORE)
// ============================================================================

class InMemoryDataStore {
  private wasteIntakes: WasteIntake[] = [];
  private processingRecords: ProcessingRecord[] = [];
  private recycledOutputs: RecycledOutput[] = [];
  private facilities: Facility[] = [];
  private alerts: Alert[] = [];

  // Waste Intake Operations
  addWasteIntake(intake: Omit<WasteIntake, 'id' | 'timestamp'>): WasteIntake {
    const newIntake: WasteIntake = {
      ...intake,
      id: `intake-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
    };
    this.wasteIntakes.push(newIntake);
    return newIntake;
  }

  getWasteIntakes(facilityId?: FacilityId): WasteIntake[] {
    return facilityId
      ? this.wasteIntakes.filter(w => w.facilityId === facilityId)
      : this.wasteIntakes;
  }

  // Processing Operations
  addProcessingRecord(record: Omit<ProcessingRecord, 'id' | 'timestamp'>): ProcessingRecord {
    const newRecord: ProcessingRecord = {
      ...record,
      id: `process-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
    };
    this.processingRecords.push(newRecord);
    return newRecord;
  }

  getProcessingRecords(batchId?: string): ProcessingRecord[] {
    return batchId
      ? this.processingRecords.filter(r => r.batchId === batchId)
      : this.processingRecords;
  }

  // Output Operations
  addRecycledOutput(output: Omit<RecycledOutput, 'id' | 'timestamp'>): RecycledOutput {
    const newOutput: RecycledOutput = {
      ...output,
      id: `output-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
    };
    this.recycledOutputs.push(newOutput);
    return newOutput;
  }

  getRecycledOutputs(facilityId?: FacilityId): RecycledOutput[] {
    return facilityId
      ? this.recycledOutputs.filter(o => o.facilityId === facilityId)
      : this.recycledOutputs;
  }

  // Facility Operations
  addFacility(facility: Facility): void {
    this.facilities.push(facility);
  }

  getFacilities(): Facility[] {
    return this.facilities;
  }

  // Alert Operations
  addAlert(alert: Omit<Alert, 'id' | 'timestamp'>): Alert {
    const newAlert: Alert = {
      ...alert,
      id: `alert-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
    };
    this.alerts.push(newAlert);
    return newAlert;
  }

  getAlerts(severity?: AlertSeverity): Alert[] {
    return severity
      ? this.alerts.filter(a => a.severity === severity)
      : this.alerts;
  }

  clearAlert(alertId: string): void {
    this.alerts = this.alerts.filter(a => a.id !== alertId);
  }

  // Clear all data (for demo purposes)
  clearAll(): void {
    this.wasteIntakes = [];
    this.processingRecords = [];
    this.recycledOutputs = [];
    this.alerts = [];
  }
}

// ============================================================================
// PHASE 3: BUSINESS LOGIC LAYER (AGGREGATIONS & METRICS)
// ============================================================================

class MetricsService {
  private store: InMemoryDataStore;

  constructor(store: InMemoryDataStore) {
    this.store = store;
  }

  calculateEfficiencyMetrics(batchId: string): EfficiencyMetrics | null {
    const intakes = this.store.getWasteIntakes().filter(w => w.batchId === batchId);
    const outputs = this.store.getRecycledOutputs().filter(o => o.batchId === batchId);
    const processes = this.store.getProcessingRecords(batchId);

    if (intakes.length === 0) return null;

    const totalInput = intakes.reduce((sum, i) => sum + i.weight, 0);
    const totalOutput = outputs.reduce((sum, o) => sum + o.weight, 0);
    const wasteLoss = processes.reduce((sum, p) => sum + p.wasteLoss, 0);
    const efficiencyPercentage = totalInput > 0 ? (totalOutput / totalInput) * 100 : 0;

    // Carbon impact calculation (simplified: plastic saves 2kg CO2/kg, metal 1.5kg, organic 0.5kg)
    const carbonFactors: Record<WasteCategory, number> = {
      plastic: 2.0,
      metal: 1.5,
      glass: 0.8,
      paper: 1.2,
      organic: 0.5,
    };
    const category = intakes[0]?.category || 'plastic';
    const carbonImpact = totalOutput * carbonFactors[category];

    return {
      batchId,
      category,
      totalInput,
      totalOutput,
      wasteLoss,
      efficiencyPercentage,
      carbonImpact,
    };
  }

  getCategoryBreakdown(facilityId?: FacilityId): Array<{ category: string; weight: number }> {
    const intakes = this.store.getWasteIntakes(facilityId);
    const breakdown: Record<string, number> = {};

    intakes.forEach(intake => {
      breakdown[intake.category] = (breakdown[intake.category] || 0) + intake.weight;
    });

    return Object.entries(breakdown).map(([category, weight]) => ({ category, weight }));
  }

  getEfficiencyTrend(): Array<{ date: string; efficiency: number }> {
    const allBatches = [...new Set(this.store.getWasteIntakes().map(w => w.batchId))];

    return allBatches.map(batchId => {
      const metrics = this.calculateEfficiencyMetrics(batchId);
      const intake = this.store.getWasteIntakes().find(w => w.batchId === batchId);

      return {
        date: intake?.timestamp.toLocaleDateString() || '',
        efficiency: metrics?.efficiencyPercentage || 0,
      };
    }).filter(d => d.date);
  }

  getTotalCarbonImpact(facilityId?: FacilityId): number {
    const allBatches = [...new Set(this.store.getWasteIntakes(facilityId).map(w => w.batchId))];

    return allBatches.reduce((total, batchId) => {
      const metrics = this.calculateEfficiencyMetrics(batchId);
      return total + (metrics?.carbonImpact || 0);
    }, 0);
  }

  // ================= ALERT LOGIC =================

  private EFFICIENCY_THRESHOLD = 80; // %
  private WASTE_LOSS_THRESHOLD = 200; // kg

  checkAndGenerateAlerts(batchId: string): Omit<Alert, 'id' | 'timestamp'>[] {
    const metrics = this.calculateEfficiencyMetrics(batchId);
    if (!metrics) return [];

    const alerts: Omit<Alert, 'id' | 'timestamp'>[] = [];

    if (metrics.efficiencyPercentage < this.EFFICIENCY_THRESHOLD) {
      alerts.push({
        type: 'low_efficiency',
        severity: metrics.efficiencyPercentage < 70 ? 'critical' : 'warning',
        batchId,
        category: metrics.category,
        message: `Low efficiency detected for batch ${batchId}`,
        metrics: {
          efficiency: metrics.efficiencyPercentage,
          expectedEfficiency: this.EFFICIENCY_THRESHOLD,
        },
      });
    }

    if (metrics.wasteLoss > this.WASTE_LOSS_THRESHOLD) {
      alerts.push({
        type: 'high_waste_loss',
        severity: 'warning',
        batchId,
        category: metrics.category,
        message: `High waste loss detected for batch ${batchId}`,
        metrics: {
          wasteLoss: metrics.wasteLoss,
        },
      });
    }

    return alerts;
  }

  scanAllBatches(): Omit<Alert, 'id' | 'timestamp'>[] {
    const batchIds = [
      ...new Set(this.store.getWasteIntakes().map(w => w.batchId)),
    ];

    return batchIds.flatMap(batchId =>
      this.checkAndGenerateAlerts(batchId)
    );
  }

  generateMonthlyReport(facilityId?: FacilityId): string {
    const intakes = this.store.getWasteIntakes(facilityId);
    const outputs = this.store.getRecycledOutputs(facilityId);

    const totalInput = intakes.reduce((sum, i) => sum + i.weight, 0);
    const totalOutput = outputs.reduce((sum, o) => sum + o.weight, 0);
    const overallEfficiency = totalInput > 0 ? ((totalOutput / totalInput) * 100).toFixed(2) : '0';
    const carbonSaved = this.getTotalCarbonImpact(facilityId).toFixed(2);

    return `Monthly Recycling Report
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Period: ${new Date().toLocaleDateString()}
${facilityId ? `Facility: ${facilityId}` : 'All Facilities'}

Total Waste Intake: ${totalInput.toFixed(2)} kg
Total Recycled Output: ${totalOutput.toFixed(2)} kg
Overall Efficiency: ${overallEfficiency}%
Carbon Impact: ${carbonSaved} kg CO2 saved

Category Breakdown:
${this.getCategoryBreakdown(facilityId)
        .map(c => `  ${c.category}: ${c.weight.toFixed(2)} kg`)
        .join('\n')}
`;
  }
}

// ============================================================================
// PHASE 4 & 5: UI COMPONENTS & DASHBOARD
// ============================================================================

// ============================================================================
// SAMPLE DATA GENERATOR
// ============================================================================

const generateSampleData = (store: InMemoryDataStore) => {
  const facilityId = 'facility-1';

  // Sample data for the past 2 weeks
  const sampleBatches = [
    { batchId: 'BATCH-2025-001', category: 'plastic' as WasteCategory, weight: 1500, source: 'Municipal Collection', efficiency: 0.87 },
    { batchId: 'BATCH-2025-002', category: 'metal' as WasteCategory, weight: 2200, source: 'Industrial Waste', efficiency: 0.92 },
    { batchId: 'BATCH-2025-003', category: 'paper' as WasteCategory, weight: 1800, source: 'Office Buildings', efficiency: 0.85 },
    { batchId: 'BATCH-2025-004', category: 'plastic' as WasteCategory, weight: 1650, source: 'Retail Stores', efficiency: 0.88 },
    { batchId: 'BATCH-2025-005', category: 'glass' as WasteCategory, weight: 1200, source: 'Restaurants', efficiency: 0.90 },
    { batchId: 'BATCH-2025-006', category: 'organic' as WasteCategory, weight: 800, source: 'Food Markets', efficiency: 0.75 },
    { batchId: 'BATCH-2025-007', category: 'metal' as WasteCategory, weight: 2500, source: 'Construction Sites', efficiency: 0.94 },
    { batchId: 'BATCH-2025-008', category: 'plastic' as WasteCategory, weight: 1750, source: 'Residential Areas', efficiency: 0.86 },
    { batchId: 'BATCH-2025-009', category: 'paper' as WasteCategory, weight: 1950, source: 'Schools', efficiency: 0.89 },
    { batchId: 'BATCH-2025-010', category: 'glass' as WasteCategory, weight: 1100, source: 'Hotels', efficiency: 0.91 },
  ];

  sampleBatches.forEach((batch, index) => {
    // Create intake with staggered dates
    const daysAgo = sampleBatches.length - index;
    const timestamp = new Date();
    timestamp.setDate(timestamp.getDate() - daysAgo);

    const intake = store.addWasteIntake({
      category: batch.category,
      weight: batch.weight,
      source: batch.source,
      facilityId,
      batchId: batch.batchId,
    });

    // Override timestamp for realistic date spread
    intake.timestamp = timestamp;

    // Create processing records for each stage
    const stages: ProcessingStage[] = ['sorting', 'cleaning', 'processing'];
    let currentWeight = batch.weight;

    stages.forEach(stage => {
      const stageLoss = currentWeight * (1 - batch.efficiency) / stages.length;
      const outputWeight = currentWeight - stageLoss;

      const processRecord = store.addProcessingRecord({
        batchId: batch.batchId,
        stage,
        inputWeight: currentWeight,
        outputWeight,
        wasteLoss: stageLoss,
        facilityId,
        category: batch.category,
      });

      processRecord.timestamp = new Date(timestamp.getTime() + Math.random() * 24 * 60 * 60 * 1000);
      currentWeight = outputWeight;
    });

    // Create final output
    const finalOutput = batch.weight * batch.efficiency;
    const qualityGrades: Array<'A' | 'B' | 'C'> = ['A', 'A', 'B', 'A', 'B', 'C', 'A', 'B', 'A', 'B'];

    const output = store.addRecycledOutput({
      batchId: batch.batchId,
      category: batch.category,
      weight: finalOutput,
      qualityGrade: qualityGrades[index],
      facilityId,
    });

    output.timestamp = new Date(timestamp.getTime() + 2 * 24 * 60 * 60 * 1000);
  });
};

const MaterialFlowTrackingSystem: React.FC = () => {
  const [store] = useState(() => {
    const s = new InMemoryDataStore();
    // Initialize with demo facility
    s.addFacility({ id: 'facility-1', name: 'Main Recycling Center', location: 'Downtown' });
    // Generate sample data
    generateSampleData(s);
    return s;
  });

  const [metricsService] = useState(() => new MetricsService(store));
  const [activeTab, setActiveTab] = useState<'intake' | 'dashboard' | 'alerts' | 'reports'>('dashboard');
  const [refresh, setRefresh] = useState(0);

  // Form states
  const [category, setCategory] = useState<WasteCategory>('plastic');
  const [weight, setWeight] = useState('');
  const [source, setSource] = useState('');
  const [batchId, setBatchId] = useState('');
  const [outputWeight, setOutputWeight] = useState('');
  const [qualityGrade, setQualityGrade] = useState<'A' | 'B' | 'C'>('A');

  const facilityId = 'facility-1';

  // Generate alerts on mount and when data changes
  useEffect(() => {
    const alerts = metricsService.scanAllBatches();
    alerts.forEach(alert => store.addAlert(alert));
    setRefresh(r => r + 1);
  }, [metricsService, store]);
  useEffect(() => { }, [refresh]);
  const handleAddIntake = () => {
    if (!weight || !source || !batchId) {
      alert('Please fill all fields');
      return;
    }

    store.addWasteIntake({
      category,
      weight: parseFloat(weight),
      source,
      facilityId,
      batchId,
    });

    // Auto-create processing record (simplified)
    const inputWeight = parseFloat(weight);
    const estimatedOutput = inputWeight * 0.85; // 85% efficiency
    const wasteLoss = inputWeight - estimatedOutput;

    store.addProcessingRecord({
      batchId,
      stage: 'processing',
      inputWeight,
      outputWeight: estimatedOutput,
      wasteLoss,
      facilityId,
      category,
    });
    const existingAlerts = store.getAlerts().map(a => `${a.type}-${a.batchId}`);
    // Check for alerts on new batch
    const newAlerts = metricsService.checkAndGenerateAlerts(batchId);
    newAlerts.forEach(alert => {
      const key = `${alert.type}-${alert.batchId}`;
      if (!existingAlerts.includes(key)) {
        store.addAlert(alert);
      }
    });

    setWeight('');
    setSource('');
    setRefresh(r => r + 1);
    alert('Waste intake registered successfully!');
  };

  const handleAddOutput = () => {
    if (!batchId || !outputWeight) {
      alert('Please fill all fields');
      return;
    }

    store.addRecycledOutput({
      batchId,
      category,
      weight: parseFloat(outputWeight),
      qualityGrade,
      facilityId,
    });

    // Re-check alerts after output is recorded
    const newAlerts = metricsService.checkAndGenerateAlerts(batchId);
    const existingAlerts = store.getAlerts().map(a => `${a.type}-${a.batchId}`);

    newAlerts.forEach(alert => {
      const key = `${alert.type}-${alert.batchId}`;
      if (!existingAlerts.includes(key)) {
        store.addAlert(alert);
      }
    });

    setOutputWeight('');
    setRefresh(r => r + 1);
    alert('Recycled output recorded!');
  };

  const handleDismissAlert = (alertId: string) => {
    store.clearAlert(alertId);
    setRefresh(r => r + 1);
  };

  const categoryBreakdown = metricsService.getCategoryBreakdown(facilityId);
  const efficiencyTrend = metricsService.getEfficiencyTrend();
  const carbonImpact = metricsService.getTotalCarbonImpact(facilityId);
  const allAlerts = store.getAlerts();
  const criticalAlerts = store.getAlerts('critical');
  const warningAlerts = store.getAlerts('warning');

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Material Flow Tracking System</h1>
          <p className="text-gray-600">Recycling Facility Operations Management</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-3 rounded-lg font-medium transition ${activeTab === 'dashboard'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-6 py-3 rounded-lg font-medium transition relative ${activeTab === 'alerts'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
          >
            Alerts
            {allAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {allAlerts.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('intake')}
            className={`px-6 py-3 rounded-lg font-medium transition ${activeTab === 'intake'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
          >
            Waste Intake
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-6 py-3 rounded-lg font-medium transition ${activeTab === 'reports'
              ? 'bg-green-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
          >
            Reports
          </button>
        </div>

        {/* Intake Tab */}
        {activeTab === 'intake' && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* Waste Intake Form */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Register Waste Intake</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Batch ID
                  </label>
                  <input
                    type="text"
                    value={batchId}
                    onChange={e => setBatchId(e.target.value)}
                    placeholder="e.g., BATCH-2025-001"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as WasteCategory)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="plastic">Plastic</option>
                    <option value="metal">Metal</option>
                    <option value="organic">Organic</option>
                    <option value="glass">Glass</option>
                    <option value="paper">Paper</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    value={weight}
                    onChange={e => setWeight(e.target.value)}
                    placeholder="Enter weight in kg"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Source
                  </label>
                  <input
                    type="text"
                    value={source}
                    onChange={e => setSource(e.target.value)}
                    placeholder="e.g., Municipal Collection"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <button
                  onClick={handleAddIntake}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition"
                >
                  Register Intake
                </button>
              </div>
            </div>

            {/* Output Recording Form */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Record Recycled Output</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Batch ID
                  </label>
                  <input
                    type="text"
                    value={batchId}
                    onChange={e => setBatchId(e.target.value)}
                    placeholder="Same as intake batch"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Output Weight (kg)
                  </label>
                  <input
                    type="number"
                    value={outputWeight}
                    onChange={e => setOutputWeight(e.target.value)}
                    placeholder="Final recycled weight"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quality Grade
                  </label>
                  <select
                    value={qualityGrade}
                    onChange={e => setQualityGrade(e.target.value as 'A' | 'B' | 'C')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="A">Grade A (Premium)</option>
                    <option value="B">Grade B (Standard)</option>
                    <option value="C">Grade C (Basic)</option>
                  </select>
                </div>

                <button
                  onClick={handleAddOutput}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Record Output
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Alert Summary Banner */}
            {(criticalAlerts.length > 0 || warningAlerts.length > 0) && (
              <div className="bg-white rounded-lg shadow-sm p-4 border-l-4 border-red-500">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-red-600">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <div className="font-bold text-gray-900">
                        {criticalAlerts.length > 0 && `${criticalAlerts.length} Critical Alert${criticalAlerts.length > 1 ? 's' : ''}`}
                        {criticalAlerts.length > 0 && warningAlerts.length > 0 && ', '}
                        {warningAlerts.length > 0 && `${warningAlerts.length} Warning${warningAlerts.length > 1 ? 's' : ''}`}
                      </div>
                      <div className="text-sm text-gray-600">
                        Batches require immediate attention
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab('alerts')}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition"
                  >
                    View Alerts
                  </button>
                </div>
              </div>
            )}

            {/* Key Metrics */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-sm font-medium text-gray-600 mb-2">Total Waste Processed</div>
                <div className="text-3xl font-bold text-gray-900">
                  {store.getWasteIntakes(facilityId).reduce((s, i) => s + i.weight, 0).toFixed(2)} kg
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-sm font-medium text-gray-600 mb-2">Total Output</div>
                <div className="text-3xl font-bold text-green-600">
                  {store.getRecycledOutputs(facilityId).reduce((s, o) => s + o.weight, 0).toFixed(2)} kg
                </div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-sm font-medium text-gray-600 mb-2">Carbon Impact</div>
                <div className="text-3xl font-bold text-blue-600">
                  {carbonImpact.toFixed(2)} kg CO₂
                </div>
              </div>
            </div>

            {/* Charts */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Category Breakdown */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Waste Category Breakdown</h3>
                {categoryBreakdown.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryBreakdown}
                        dataKey="weight"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label
                      >
                        {categoryBreakdown.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-gray-500 py-12">No data yet</div>
                )}
              </div>

              {/* Efficiency Trend */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Efficiency Trend</h3>
                {efficiencyTrend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={efficiencyTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="efficiency" stroke="#10b981" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center text-gray-500 py-12">No data yet</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div className="space-y-6">
            {/* Alert Statistics */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-sm font-medium text-gray-600 mb-2">Total Alerts</div>
                <div className="text-3xl font-bold text-gray-900">{allAlerts.length}</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-sm font-medium text-gray-600 mb-2">Critical</div>
                <div className="text-3xl font-bold text-red-600">{criticalAlerts.length}</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-sm font-medium text-gray-600 mb-2">Warnings</div>
                <div className="text-3xl font-bold text-yellow-600">{warningAlerts.length}</div>
              </div>
            </div>

            {/* Alert List */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Active Alerts</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Automated monitoring of efficiency and quality metrics
                </p>
              </div>

              {allAlerts.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="text-green-600 mb-4">
                    <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">All Systems Operational</h3>
                  <p className="text-gray-600">No efficiency or quality alerts detected</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {allAlerts.map(alert => (
                    <div key={alert.id} className="p-6 hover:bg-gray-50 transition">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4 flex-1">
                          {/* Alert Icon */}
                          <div className={`p-2 rounded-lg ${alert.severity === 'critical' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'
                            }`}>
                            {alert.severity === 'critical' ? (
                              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                            ) : (
                              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>

                          {/* Alert Content */}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${alert.severity === 'critical'
                                ? 'bg-red-600 text-white'
                                : 'bg-yellow-600 text-white'
                                }`}>
                                {alert.severity}
                              </span>
                              <span className="text-sm text-gray-600">
                                {alert.type.replace(/_/g, ' ').toUpperCase()}
                              </span>
                            </div>

                            <p className="text-gray-900 font-medium mb-2">{alert.message}</p>

                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span>Category: <strong className="capitalize">{alert.category}</strong></span>
                              <span>•</span>
                              <span>Batch: <strong>{alert.batchId}</strong></span>
                              <span>•</span>
                              <span>{alert.timestamp.toLocaleString()}</span>
                            </div>

                            {/* Metrics Details */}
                            {alert.metrics && (
                              <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                {alert.metrics.efficiency !== undefined && (
                                  <div className="text-sm">
                                    <span className="text-gray-600">Efficiency: </span>
                                    <span className="font-bold text-gray-900">
                                      {alert.metrics.efficiency.toFixed(1)}%
                                    </span>
                                    {alert.metrics.expectedEfficiency && (
                                      <span className="text-gray-600">
                                        {' '}(Expected: {'>'}{alert.metrics.expectedEfficiency}%)
                                      </span>
                                    )}
                                  </div>
                                )}
                                {alert.metrics.wasteLoss !== undefined && (
                                  <div className="text-sm">
                                    <span className="text-gray-600">Waste Loss: </span>
                                    <span className="font-bold text-gray-900">
                                      {alert.metrics.wasteLoss.toFixed(2)} kg
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Dismiss Button */}
                        <button
                          onClick={() => handleDismissAlert(alert.id)}
                          className="ml-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
                          title="Dismiss alert"
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Reports Tab */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Monthly Compliance Report</h2>
            <pre className="bg-gray-50 p-6 rounded-lg text-sm font-mono whitespace-pre-wrap">
              {metricsService.generateMonthlyReport(facilityId)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default MaterialFlowTrackingSystem;