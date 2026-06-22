import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { User, RawMaterial, MonthlySchedule, WorkOrder, ProcessStage, QualityInspection, DashboardData, Machine, Shift, Role } from '../types';

export const API_BASE_URL = '';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PREFIX = '@cellai:';

export function fmtDate(value: any): string {
  if (!value) return '—';
  const d = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`) : new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return `${String(d.getDate()).padStart(2,'0')}-${MONTHS[d.getMonth()]}-${d.getFullYear()}`;
}

export function fmtDateTime(value: any): string {
  if (!value) return '—';
  const d = new Date(value);
  if (isNaN(d.getTime())) return String(value);
  return `${fmtDate(d)} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ── Seed data ─────────────────────────────────────────────────────────────────

const SEED_USERS: any[] = [
  { _id:'u-admin', id:'u-admin', name:'Admin User', username:'admin', email:'admin@cellai.in', role:'tenant_admin', tenantId:'tenant-001', tenantName:'CellAI Smart Manufacturing', permissions:{ dashboard:true, inventory:true, schedules:true, workorders:true, pipeline:true, quality:true, reports:true, analytics:true, configuration:true, clients:false }, demoPassword:'cellai123', token:'demo-token-admin' },
  { _id:'u-op1', id:'u-op1', name:'Ravi Kumar', username:'ravi.kumar', email:'ravi@cellai.in', role:'pdc_diecasting', tenantId:'tenant-001', tenantName:'CellAI Smart Manufacturing', permissions:{ dashboard:false, inventory:false, schedules:false, workorders:false, pipeline:['view','start','complete'], quality:['view','submit_qi'], reports:false, analytics:false, configuration:false, clients:false }, demoPassword:'cellai123', token:'demo-token-op1' },
  { _id:'u-op2', id:'u-op2', name:'Priya Singh', username:'priya.singh', email:'priya@cellai.in', role:'pdc_coating', tenantId:'tenant-001', tenantName:'CellAI Smart Manufacturing', permissions:{ dashboard:false, inventory:false, schedules:false, workorders:false, pipeline:['view','start','complete'], quality:['view'], reports:false, analytics:false, configuration:false, clients:false }, demoPassword:'cellai123', token:'demo-token-op2' },
  { _id:'u-qi1', id:'u-qi1', name:'Suresh Pillai', username:'suresh.qi', email:'qi@cellai.in', role:'final_qi', tenantId:'tenant-001', tenantName:'CellAI Smart Manufacturing', permissions:{ dashboard:false, inventory:false, schedules:false, workorders:false, pipeline:['view'], quality:['view','submit_qi','approve','reject'], reports:['view'], analytics:false, configuration:false, clients:false }, demoPassword:'cellai123', token:'demo-token-qi1' },
  { _id:'u-super', id:'u-super', name:'System Administrator', username:'superadmin', email:'superadmin@cellai.in', role:'super_admin', permissions:{ dashboard:false, inventory:false, schedules:false, workorders:false, pipeline:false, quality:false, reports:false, analytics:false, configuration:false, clients:true }, demoPassword:'cellai123', token:'demo-token-super' },
];

const SEED_ROLES: any[] = [
  { _id:'r1', id:'r1', name:'tenant_admin', label:'Tenant Administrator', description:'Full access to all modules', department:'Management', permissions:{ dashboard:true, inventory:true, schedules:true, workorders:true, pipeline:true, quality:true, reports:true, analytics:true, configuration:true, clients:false } },
  { _id:'r2', id:'r2', name:'pdc_manager', label:'PDC Manager', description:'Manages production and work orders', department:'Production', permissions:{ dashboard:true, inventory:true, schedules:true, workorders:true, pipeline:true, quality:true, reports:true, analytics:true, configuration:false, clients:false } },
  { _id:'r3', id:'r3', name:'pdc_diecasting', label:'Die Casting Operator', description:'Operates die casting machines', department:'Die Casting', permissions:{ dashboard:false, inventory:false, schedules:false, workorders:false, pipeline:['view','start','complete'], quality:['view','submit_qi'], reports:false, analytics:false, configuration:false, clients:false } },
  { _id:'r4', id:'r4', name:'pdc_coating', label:'Coating Operator', description:'Operates coating machines', department:'Coating', permissions:{ dashboard:false, inventory:false, schedules:false, workorders:false, pipeline:['view','start','complete'], quality:['view'], reports:false, analytics:false, configuration:false, clients:false } },
  { _id:'r5', id:'r5', name:'pdc_machining', label:'Machining Operator', description:'Operates CNC machines', department:'Machining', permissions:{ dashboard:false, inventory:false, schedules:false, workorders:false, pipeline:['view','start','complete'], quality:['view'], reports:false, analytics:false, configuration:false, clients:false } },
  { _id:'r6', id:'r6', name:'final_qi', label:'Final QI Inspector', description:'Final quality inspection', department:'Quality', permissions:{ dashboard:false, inventory:false, schedules:false, workorders:false, pipeline:['view'], quality:['view','submit_qi','approve','reject'], reports:['view'], analytics:false, configuration:false, clients:false } },
  { _id:'r7', id:'r7', name:'inventory_user', label:'Inventory Manager', description:'Manages raw material inventory', department:'Inventory', permissions:{ dashboard:true, inventory:true, schedules:true, workorders:['view'], pipeline:false, quality:false, reports:['view'], analytics:false, configuration:false, clients:false } },
];

const SEED_MACHINES: any[] = [
  { _id:'m1', id:'m1', machineId:'MC-DC-001', name:'Die Cast Press A1', type:'DIE_CASTING', status:'ACTIVE', plantId:'plant-01', gatewayId:'GW-001', tenantId:'tenant-001' },
  { _id:'m2', id:'m2', machineId:'MC-DC-002', name:'Die Cast Press A2', type:'DIE_CASTING', status:'ACTIVE', plantId:'plant-01', gatewayId:'GW-002', tenantId:'tenant-001' },
  { _id:'m3', id:'m3', machineId:'MC-DC-003', name:'Die Cast Press A3', type:'DIE_CASTING', status:'INACTIVE', plantId:'plant-01', gatewayId:'GW-003', tenantId:'tenant-001' },
  { _id:'m4', id:'m4', machineId:'MC-CT-001', name:'Powder Coating Line B1', type:'COATING', status:'ACTIVE', plantId:'plant-01', gatewayId:'GW-004', tenantId:'tenant-001' },
  { _id:'m5', id:'m5', machineId:'MC-CT-002', name:'Powder Coating Line B2', type:'COATING', status:'ACTIVE', plantId:'plant-01', gatewayId:'GW-005', tenantId:'tenant-001' },
  { _id:'m6', id:'m6', machineId:'MC-MC-001', name:'CNC Machining Center C1', type:'MACHINING', status:'ACTIVE', plantId:'plant-01', gatewayId:'GW-006', tenantId:'tenant-001' },
  { _id:'m7', id:'m7', machineId:'MC-MC-002', name:'CNC Machining Center C2', type:'MACHINING', status:'ACTIVE', plantId:'plant-01', gatewayId:'GW-007', tenantId:'tenant-001' },
  { _id:'m8', id:'m8', machineId:'MC-FI-001', name:'Final Inspection Station D1', type:'FINAL_INSPECTION', status:'ACTIVE', plantId:'plant-01', tenantId:'tenant-001' },
];

const SEED_RAW_MATERIALS: any[] = [
  { _id:'rm1', id:'rm1', materialId:'RM-2026-001', grade:'ADC12', receivedQuantity:5000, dateReceived:'2026-06-01', receivedById:'u-admin', approvedById:'u-admin', batchNumber:'BT-2026-001', numberOfComponents:200, weightPerComponentKg:2.5, status:'APPROVED', usedQuantity:2340, receivedByName:'Admin User', approvedByName:'Admin User', tenantId:'tenant-001' },
  { _id:'rm2', id:'rm2', materialId:'RM-2026-002', grade:'ADC12', receivedQuantity:3000, dateReceived:'2026-06-05', receivedById:'u-admin', batchNumber:'BT-2026-002', numberOfComponents:120, weightPerComponentKg:2.5, status:'APPROVED', usedQuantity:890, receivedByName:'Admin User', tenantId:'tenant-001' },
  { _id:'rm3', id:'rm3', materialId:'RM-2026-003', grade:'A380', receivedQuantity:2500, dateReceived:'2026-06-08', receivedById:'u-admin', batchNumber:'BT-2026-003', numberOfComponents:100, weightPerComponentKg:2.5, status:'APPROVED', usedQuantity:1200, receivedByName:'Admin User', tenantId:'tenant-001' },
  { _id:'rm4', id:'rm4', materialId:'RM-2026-004', grade:'AlSi12', receivedQuantity:1800, dateReceived:'2026-06-10', receivedById:'u-admin', batchNumber:'BT-2026-004', numberOfComponents:72, weightPerComponentKg:2.5, status:'APPROVED', usedQuantity:600, receivedByName:'Admin User', tenantId:'tenant-001' },
  { _id:'rm5', id:'rm5', materialId:'RM-2026-005', grade:'ADC12', receivedQuantity:4200, dateReceived:'2026-06-12', receivedById:'u-admin', batchNumber:'BT-2026-005', numberOfComponents:168, weightPerComponentKg:2.5, status:'PENDING', usedQuantity:0, receivedByName:'Admin User', tenantId:'tenant-001' },
  { _id:'rm6', id:'rm6', materialId:'RM-2026-006', grade:'A380', receivedQuantity:1500, dateReceived:'2026-06-15', receivedById:'u-admin', batchNumber:'BT-2026-006', numberOfComponents:60, weightPerComponentKg:2.5, status:'REJECTED', rejectionReason:'Surface contamination detected in batch quality check', rejectedQuantity:1500, usedQuantity:0, receivedByName:'Admin User', tenantId:'tenant-001' },
  { _id:'rm7', id:'rm7', materialId:'RM-2026-007', grade:'ADC12', receivedQuantity:6000, dateReceived:'2026-06-18', receivedById:'u-admin', approvedById:'u-admin', batchNumber:'BT-2026-007', numberOfComponents:240, weightPerComponentKg:2.5, status:'APPROVED', usedQuantity:850, receivedByName:'Admin User', approvedByName:'Admin User', tenantId:'tenant-001' },
  { _id:'rm8', id:'rm8', materialId:'RM-2026-008', grade:'AlSi9Cu3', receivedQuantity:2200, dateReceived:'2026-06-20', receivedById:'u-admin', batchNumber:'BT-2026-008', numberOfComponents:88, weightPerComponentKg:2.5, status:'APPROVED', usedQuantity:320, receivedByName:'Admin User', tenantId:'tenant-001' },
];

const SEED_SCHEDULES: any[] = [
  { _id:'s1', id:'s1', serialNumber:'SCH-2026-001', partId:'PT-CYL-A4', partName:'Cylinder Head A4', requiredQuantity:500, date:'2026-06-01', materialId:'rm1', grade:'ADC12', batchNumber:'BT-2026-001', tenantId:'tenant-001' },
  { _id:'s2', id:'s2', serialNumber:'SCH-2026-002', partId:'PT-BRK-B7', partName:'Brake Disc B7', requiredQuantity:360, date:'2026-06-05', materialId:'rm2', grade:'ADC12', batchNumber:'BT-2026-002', tenantId:'tenant-001' },
  { _id:'s3', id:'s3', serialNumber:'SCH-2026-003', partId:'PT-GR-C2', partName:'Gear Shaft C2', requiredQuantity:640, date:'2026-06-08', materialId:'rm3', grade:'A380', batchNumber:'BT-2026-003', tenantId:'tenant-001' },
  { _id:'s4', id:'s4', serialNumber:'SCH-2026-004', partId:'PT-PST-D1', partName:'Piston Ring D1', requiredQuantity:1000, date:'2026-06-12', materialId:'rm4', grade:'AlSi12', batchNumber:'BT-2026-004', tenantId:'tenant-001' },
  { _id:'s5', id:'s5', serialNumber:'SCH-2026-005', partId:'PT-VLV-E3', partName:'Valve Body E3', requiredQuantity:240, date:'2026-06-18', materialId:'rm7', grade:'ADC12', batchNumber:'BT-2026-007', tenantId:'tenant-001' },
];

const SEED_WORK_ORDERS: any[] = [
  { _id:'wo1', id:'wo1', workOrderId:'WO-2026-001', type:'MAIN', date:'2026-06-01', masterId:'RM-2026-001', batchNumber:'BT-2026-001', partId:'PT-CYL-A4', partName:'Cylinder Head A4', targetPartCount:250, materialGrade:'ADC12', requiredQuantityKg:625, shift:'Morning', machineId:'MC-DC-001', status:'COMPLETED', startDate:'2026-06-01', endDate:'2026-06-03', actualOutput:248, scheduleId:'s1', tenantId:'tenant-001', createdAt:'2026-06-01T06:00:00Z' },
  { _id:'wo2', id:'wo2', workOrderId:'WO-2026-002', type:'MAIN', date:'2026-06-05', masterId:'RM-2026-002', batchNumber:'BT-2026-002', partId:'PT-BRK-B7', partName:'Brake Disc B7', targetPartCount:180, materialGrade:'ADC12', requiredQuantityKg:450, shift:'Morning', machineId:'MC-DC-002', status:'IN_PROGRESS', startDate:'2026-06-05', scheduleId:'s2', tenantId:'tenant-001', createdAt:'2026-06-05T06:00:00Z' },
  { _id:'wo3', id:'wo3', workOrderId:'WO-2026-003', type:'MAIN', date:'2026-06-08', masterId:'RM-2026-003', batchNumber:'BT-2026-003', partId:'PT-GR-C2', partName:'Gear Shaft C2', targetPartCount:320, materialGrade:'A380', requiredQuantityKg:800, shift:'Evening', machineId:'MC-MC-001', status:'COMPLETED', startDate:'2026-06-08', endDate:'2026-06-10', actualOutput:318, scheduleId:'s3', tenantId:'tenant-001', createdAt:'2026-06-08T14:00:00Z' },
  { _id:'wo4', id:'wo4', workOrderId:'WO-2026-004', type:'MAIN', date:'2026-06-12', masterId:'RM-2026-004', batchNumber:'BT-2026-004', partId:'PT-PST-D1', partName:'Piston Ring D1', targetPartCount:500, materialGrade:'AlSi12', requiredQuantityKg:1250, shift:'Night', machineId:'MC-DC-001', status:'NOT_STARTED', startDate:'2026-06-25', scheduleId:'s4', tenantId:'tenant-001', createdAt:'2026-06-12T00:00:00Z' },
  { _id:'wo5', id:'wo5', workOrderId:'WO-2026-005', type:'MAIN', date:'2026-06-18', masterId:'RM-2026-007', batchNumber:'BT-2026-007', partId:'PT-VLV-E3', partName:'Valve Body E3', targetPartCount:120, materialGrade:'ADC12', requiredQuantityKg:300, shift:'Morning', machineId:'MC-DC-002', status:'IN_PROGRESS', startDate:'2026-06-18', scheduleId:'s5', tenantId:'tenant-001', createdAt:'2026-06-18T06:00:00Z' },
  { _id:'wo6', id:'wo6', workOrderId:'WO-2026-006', type:'SUB', date:'2026-06-03', masterId:'RM-2026-001', batchNumber:'BT-2026-001', partId:'PT-CYL-A4', partName:'Cylinder Head A4 (Coating)', targetPartCount:248, materialGrade:'ADC12', requiredQuantityKg:0, shift:'Morning', machineId:'MC-CT-001', status:'COMPLETED', startDate:'2026-06-04', endDate:'2026-06-05', actualOutput:248, parentWorkOrderId:'wo1', tenantId:'tenant-001', createdAt:'2026-06-03T06:00:00Z' },
  { _id:'wo7', id:'wo7', workOrderId:'WO-2026-007', type:'MAIN', date:'2026-06-20', masterId:'RM-2026-008', batchNumber:'BT-2026-008', partId:'PT-CAM-F2', partName:'Camshaft Housing F2', targetPartCount:160, materialGrade:'AlSi9Cu3', requiredQuantityKg:400, shift:'Evening', machineId:'MC-DC-003', status:'PENDING_APPROVAL', startDate:'2026-06-25', tenantId:'tenant-001', createdAt:'2026-06-20T00:00:00Z' },
];

const SEED_PROCESS_STAGES: any[] = [
  { _id:'ps1', id:'ps1', workOrderId:{ _id:'wo1', id:'wo1', partId:'PT-CYL-A4', shift:'Morning' }, type:'DIE_CASTING', status:'COMPLETED', inputQuantity:250, outputQuantity:248, goodPartsCount:238, reworkPartsCount:7, rejectedPartsCount:3, scrapWeightKg:7.5, rejectionReasons:[{reason:'Porosity defect',count:2},{reason:'Dimensional deviation',count:1}], reworkReasons:[{reason:'Surface roughness',count:7}], machineId:'MC-DC-001', qiUserId:{name:'Suresh Pillai'}, createdAt:'2026-06-01T06:00:00Z', updatedAt:'2026-06-02T18:00:00Z' },
  { _id:'ps2', id:'ps2', workOrderId:{ _id:'wo1', id:'wo1', partId:'PT-CYL-A4', shift:'Morning' }, type:'COATING', status:'COMPLETED', inputQuantity:245, outputQuantity:244, goodPartsCount:244, reworkPartsCount:0, rejectedPartsCount:1, scrapWeightKg:2.5, rejectionReasons:[{reason:'Uneven coating thickness',count:1}], reworkReasons:[], machineId:'MC-CT-001', qiUserId:{name:'Suresh Pillai'}, createdAt:'2026-06-04T06:00:00Z', updatedAt:'2026-06-05T14:00:00Z' },
  { _id:'ps3', id:'ps3', workOrderId:{ _id:'wo1', id:'wo1', partId:'PT-CYL-A4', shift:'Morning' }, type:'MACHINING', status:'PDC_VERIFIED', inputQuantity:244, outputQuantity:244, goodPartsCount:243, reworkPartsCount:1, rejectedPartsCount:0, scrapWeightKg:0.5, rejectionReasons:[], reworkReasons:[{reason:'Tool mark on surface',count:1}], machineId:'MC-MC-001', qiUserId:{name:'Suresh Pillai'}, createdAt:'2026-06-05T14:00:00Z', updatedAt:'2026-06-06T12:00:00Z' },
  { _id:'ps4', id:'ps4', workOrderId:{ _id:'wo1', id:'wo1', partId:'PT-CYL-A4', shift:'Morning' }, type:'FINAL_QA', status:'PDC_VERIFIED', inputQuantity:243, outputQuantity:243, goodPartsCount:243, reworkPartsCount:0, rejectedPartsCount:0, scrapWeightKg:0, rejectionReasons:[], reworkReasons:[], machineId:'MC-FI-001', qiUserId:{name:'Suresh Pillai'}, createdAt:'2026-06-06T12:00:00Z', updatedAt:'2026-06-06T18:00:00Z' },
  { _id:'ps5', id:'ps5', workOrderId:{ _id:'wo2', id:'wo2', partId:'PT-BRK-B7', shift:'Morning' }, type:'DIE_CASTING', status:'IN_PROGRESS', inputQuantity:180, outputQuantity:90, goodPartsCount:87, reworkPartsCount:2, rejectedPartsCount:1, scrapWeightKg:2.5, rejectionReasons:[{reason:'Cold shut defect',count:1}], reworkReasons:[{reason:'Flash on parting line',count:2}], machineId:'MC-DC-002', createdAt:'2026-06-05T06:00:00Z', updatedAt:'2026-06-22T08:00:00Z' },
  { _id:'ps6', id:'ps6', workOrderId:{ _id:'wo3', id:'wo3', partId:'PT-GR-C2', shift:'Evening' }, type:'MACHINING', status:'PDC_VERIFIED', inputQuantity:320, outputQuantity:318, goodPartsCount:315, reworkPartsCount:2, rejectedPartsCount:1, scrapWeightKg:3.0, rejectionReasons:[{reason:'Thread damage',count:1}], reworkReasons:[{reason:'Surface finish',count:2}], machineId:'MC-MC-001', qiUserId:{name:'Suresh Pillai'}, createdAt:'2026-06-08T14:00:00Z', updatedAt:'2026-06-10T16:00:00Z' },
  { _id:'ps7', id:'ps7', workOrderId:{ _id:'wo5', id:'wo5', partId:'PT-VLV-E3', shift:'Morning' }, type:'DIE_CASTING', status:'READY_FOR_QI', inputQuantity:120, outputQuantity:60, goodPartsCount:58, reworkPartsCount:1, rejectedPartsCount:1, scrapWeightKg:2.5, rejectionReasons:[{reason:'Shrinkage cavity',count:1}], reworkReasons:[{reason:'Parting line mismatch',count:1}], machineId:'MC-DC-002', createdAt:'2026-06-18T06:00:00Z', updatedAt:'2026-06-22T06:00:00Z' },
];

const SEED_DEVICES: any[] = [
  { _id:'d1', id:'d1', custId:'cellai', plantId:'plant-01', gatewayId:'GW-001', deviceId:'DEV-001', deviceName:'Die Cast Sensor A1', gatewayName:'Die Cast Press A1', machineType:'DIE_CASTING', status:'online', tenantId:'tenant-001' },
  { _id:'d2', id:'d2', custId:'cellai', plantId:'plant-01', gatewayId:'GW-002', deviceId:'DEV-002', deviceName:'Die Cast Sensor A2', gatewayName:'Die Cast Press A2', machineType:'DIE_CASTING', status:'online', tenantId:'tenant-001' },
  { _id:'d3', id:'d3', custId:'cellai', plantId:'plant-01', gatewayId:'GW-003', deviceId:'DEV-003', deviceName:'Die Cast Sensor A3', gatewayName:'Die Cast Press A3', machineType:'DIE_CASTING', status:'offline', tenantId:'tenant-001' },
  { _id:'d4', id:'d4', custId:'cellai', plantId:'plant-01', gatewayId:'GW-004', deviceId:'DEV-004', deviceName:'Coating Sensor B1', gatewayName:'Powder Coating Line B1', machineType:'COATING', status:'online', tenantId:'tenant-001' },
  { _id:'d5', id:'d5', custId:'cellai', plantId:'plant-01', gatewayId:'GW-005', deviceId:'DEV-005', deviceName:'Coating Sensor B2', gatewayName:'Powder Coating Line B2', machineType:'COATING', status:'online', tenantId:'tenant-001' },
  { _id:'d6', id:'d6', custId:'cellai', plantId:'plant-01', gatewayId:'GW-006', deviceId:'DEV-006', deviceName:'CNC Sensor C1', gatewayName:'CNC Machining Center C1', machineType:'MACHINING', status:'online', tenantId:'tenant-001' },
  { _id:'d7', id:'d7', custId:'cellai', plantId:'plant-01', gatewayId:'GW-007', deviceId:'DEV-007', deviceName:'CNC Sensor C2', gatewayName:'CNC Machining Center C2', machineType:'MACHINING', status:'idle', tenantId:'tenant-001' },
];

const SEED_SHIFTS: any[] = [
  { _id:'sh1', id:'sh1', shiftId:'SH-001', name:'Morning', startTime:'06:00', endTime:'14:00', startNextDay:false, endNextDay:false, breaks:[{breakName:'Lunch Break',breakDuration:'30',breakStartTime:'10:00',breakEndTime:'10:30'}], tenantId:'tenant-001' },
  { _id:'sh2', id:'sh2', shiftId:'SH-002', name:'Evening', startTime:'14:00', endTime:'22:00', startNextDay:false, endNextDay:false, breaks:[{breakName:'Dinner Break',breakDuration:'30',breakStartTime:'18:00',breakEndTime:'18:30'}], tenantId:'tenant-001' },
  { _id:'sh3', id:'sh3', shiftId:'SH-003', name:'Night', startTime:'22:00', endTime:'06:00', startNextDay:false, endNextDay:true, breaks:[{breakName:'Night Break',breakDuration:'20',breakStartTime:'02:00',breakEndTime:'02:20'}], tenantId:'tenant-001' },
];

const SEED_DEPARTMENTS: any[] = [
  { _id:'dep1', id:'dep1', name:'Die Casting', code:'DC', description:'Die casting production department', tenantId:'tenant-001' },
  { _id:'dep2', id:'dep2', name:'Coating', code:'CT', description:'Powder coating and surface treatment', tenantId:'tenant-001' },
  { _id:'dep3', id:'dep3', name:'Machining', code:'MC', description:'CNC machining and finishing', tenantId:'tenant-001' },
  { _id:'dep4', id:'dep4', name:'Quality Inspection', code:'QI', description:'Quality assurance and inspection', tenantId:'tenant-001' },
];

const SEED_MACHINE_TYPES: any[] = [
  { _id:'mt1', id:'mt1', machineType:'DIE_CASTING', processCategory:'DIE_CASTING', label:'Die Casting', description:'High pressure die casting machines', tenantId:'tenant-001' },
  { _id:'mt2', id:'mt2', machineType:'COATING', processCategory:'COATING', label:'Coating', description:'Powder and liquid coating lines', tenantId:'tenant-001' },
  { _id:'mt3', id:'mt3', machineType:'MACHINING', processCategory:'MACHINING', label:'CNC Machining', description:'CNC and precision machining centers', tenantId:'tenant-001' },
  { _id:'mt4', id:'mt4', machineType:'FINAL_INSPECTION', processCategory:'FINAL_QA', label:'Final Inspection', description:'Final quality inspection stations', tenantId:'tenant-001' },
];

const SEED_OPERATORS: any[] = [
  { _id:'op1', id:'op1', operatorId:'OP-001', name:'Ravi Kumar', department:'Die Casting', process:'DIE_CASTING', shift:'Morning', active:true, tenantId:'tenant-001' },
  { _id:'op2', id:'op2', operatorId:'OP-002', name:'Ajay Sharma', department:'Die Casting', process:'DIE_CASTING', shift:'Evening', active:true, tenantId:'tenant-001' },
  { _id:'op3', id:'op3', operatorId:'OP-003', name:'Priya Singh', department:'Coating', process:'COATING', shift:'Morning', active:true, tenantId:'tenant-001' },
  { _id:'op4', id:'op4', operatorId:'OP-004', name:'Deepak Nair', department:'Machining', process:'MACHINING', shift:'Morning', active:true, tenantId:'tenant-001' },
  { _id:'op5', id:'op5', operatorId:'OP-005', name:'Mohan Das', department:'Machining', process:'MACHINING', shift:'Evening', active:true, tenantId:'tenant-001' },
  { _id:'op6', id:'op6', operatorId:'OP-006', name:'Suresh Pillai', department:'Quality', process:'FINAL_QA', shift:'Morning', active:true, tenantId:'tenant-001' },
];

const SEED_VENDORS: any[] = [
  { _id:'v1', id:'v1', vendorId:'VND-001', name:'Vedanta Aluminum Ltd', contact:'+91-98765-43210', email:'supply@vedanta-al.com', address:'Silvassa, Dadra & Nagar Haveli', materials:['ADC12','A380'], rating:4.5, active:true, tenantId:'tenant-001' },
  { _id:'v2', id:'v2', vendorId:'VND-002', name:'Hindalco Industries', contact:'+91-22-6691-7000', email:'metals@hindalco.com', address:'Mumbai, Maharashtra', materials:['AlSi12','AlSi9Cu3'], rating:4.8, active:true, tenantId:'tenant-001' },
  { _id:'v3', id:'v3', vendorId:'VND-003', name:'National Aluminum Company', contact:'+91-674-2302100', email:'commercial@nalco.co.in', address:'Bhubaneswar, Odisha', materials:['ADC12','A380','AlSi12'], rating:4.2, active:true, tenantId:'tenant-001' },
  { _id:'v4', id:'v4', vendorId:'VND-004', name:'Minda Industries Ltd', contact:'+91-124-4698340', email:'procurement@minda.com', address:'Gurugram, Haryana', materials:['AlSi9Cu3'], rating:4.0, active:true, tenantId:'tenant-001' },
];

const SEED_MATERIALS: any[] = [
  { _id:'mat1', id:'mat1', materialCode:'MAT-ADC12', name:'ADC12 Aluminum Alloy', category:'Raw Material', unit:'KG', tenantId:'tenant-001' },
  { _id:'mat2', id:'mat2', materialCode:'MAT-A380', name:'A380 Aluminum Alloy', category:'Raw Material', unit:'KG', tenantId:'tenant-001' },
  { _id:'mat3', id:'mat3', materialCode:'MAT-AlSi12', name:'AlSi12 Aluminum Alloy', category:'Raw Material', unit:'KG', tenantId:'tenant-001' },
  { _id:'mat4', id:'mat4', materialCode:'MAT-AlSi9', name:'AlSi9Cu3 Aluminum Alloy', category:'Raw Material', unit:'KG', tenantId:'tenant-001' },
  { _id:'mat5', id:'mat5', materialCode:'MAT-COAT', name:'Polyester Powder Coat', category:'Consumable', unit:'KG', tenantId:'tenant-001' },
];

const SEED_PARTS: any[] = [
  { _id:'pt1', id:'pt1', partId:'PT-CYL-A4', partName:'Cylinder Head A4', drawing:'DRW-CYL-A4-V2', material:'ADC12', weight:2.5, dimensions:'185x120x65mm', processFlow:['DIE_CASTING','COATING','MACHINING','FINAL_QA'], active:true, tenantId:'tenant-001' },
  { _id:'pt2', id:'pt2', partId:'PT-BRK-B7', partName:'Brake Disc B7', drawing:'DRW-BRK-B7-V1', material:'ADC12', weight:2.5, dimensions:'280x28mm', processFlow:['DIE_CASTING','MACHINING','FINAL_QA'], active:true, tenantId:'tenant-001' },
  { _id:'pt3', id:'pt3', partId:'PT-GR-C2', partName:'Gear Shaft C2', drawing:'DRW-GR-C2-V3', material:'A380', weight:2.5, dimensions:'45x320mm', processFlow:['MACHINING','COATING','FINAL_QA'], active:true, tenantId:'tenant-001' },
  { _id:'pt4', id:'pt4', partId:'PT-PST-D1', partName:'Piston Ring D1', drawing:'DRW-PST-D1-V1', material:'AlSi12', weight:0.35, dimensions:'92x3.5mm', processFlow:['DIE_CASTING','MACHINING','FINAL_QA'], active:true, tenantId:'tenant-001' },
  { _id:'pt5', id:'pt5', partId:'PT-VLV-E3', partName:'Valve Body E3', drawing:'DRW-VLV-E3-V2', material:'ADC12', weight:1.8, dimensions:'95x65x45mm', processFlow:['DIE_CASTING','MACHINING','COATING','FINAL_QA'], active:true, tenantId:'tenant-001' },
  { _id:'pt6', id:'pt6', partId:'PT-CAM-F2', partName:'Camshaft Housing F2', drawing:'DRW-CAM-F2-V1', material:'AlSi9Cu3', weight:3.2, dimensions:'220x140x85mm', processFlow:['DIE_CASTING','MACHINING','FINAL_QA'], active:true, tenantId:'tenant-001' },
];

const SEED_TENANTS: any[] = [
  { _id:'t1', id:'t1', tenantId:'tenant-001', name:'CellAI Smart Manufacturing', code:'CSML', industry:'Automotive Parts', location:'Pune, Maharashtra', contact:'admin@cellai.in', plan:'Enterprise', active:true, machineCount:8, userCount:5, createdAt:'2025-01-15' },
  { _id:'t2', id:'t2', tenantId:'tenant-002', name:'AutoParts India Ltd', code:'APIL', industry:'Automotive Components', location:'Chennai, Tamil Nadu', contact:'ops@autopartsindia.com', plan:'Professional', active:true, machineCount:12, userCount:8, createdAt:'2025-03-22' },
  { _id:'t3', id:'t3', tenantId:'tenant-003', name:'Precision Castings Pvt Ltd', code:'PCPL', industry:'Die Casting', location:'Rajkot, Gujarat', contact:'info@precisioncast.in', plan:'Standard', active:true, machineCount:5, userCount:4, createdAt:'2025-05-10' },
  { _id:'t4', id:'t4', tenantId:'tenant-004', name:'Bharat Metal Works', code:'BMW', industry:'Metal Fabrication', location:'Coimbatore, Tamil Nadu', contact:'works@bharatmetal.com', plan:'Professional', active:true, machineCount:9, userCount:6, createdAt:'2025-07-01' },
];

const SEED_NOTIFICATIONS: any[] = [
  { _id:'n1', id:'n1', type:'alert', title:'Machine Maintenance Due', message:'Die Cast Press A3 (MC-DC-003) is due for scheduled maintenance.', read:false, createdAt:'2026-06-22T08:00:00Z', tenantId:'tenant-001' },
  { _id:'n2', id:'n2', type:'success', title:'Work Order WO-2026-001 Completed', message:'Cylinder Head A4 batch completed with 97.2% yield. 243 good parts out of 250 target.', read:false, createdAt:'2026-06-06T18:00:00Z', tenantId:'tenant-001' },
  { _id:'n3', id:'n3', type:'warning', title:'Raw Material Stock Low', message:'AlSi12 stock below 1000 KG threshold. Current available: 780 KG.', read:false, createdAt:'2026-06-22T07:00:00Z', tenantId:'tenant-001' },
  { _id:'n4', id:'n4', type:'info', title:'Batch Submitted for QI', message:'WO-2026-005 (Valve Body E3) — 60 parts ready for quality inspection.', read:true, createdAt:'2026-06-22T06:00:00Z', tenantId:'tenant-001' },
  { _id:'n5', id:'n5', type:'error', title:'Raw Material Batch Rejected', message:'Batch BT-2026-006 (A380, 1500 KG) rejected due to surface contamination.', read:true, createdAt:'2026-06-17T10:00:00Z', tenantId:'tenant-001' },
];

const SEED_REASONS: any[] = [
  { _id:'re1', id:'re1', reason:'Porosity defect', type:'REJECTION', category:'DIE_CASTING', tenantId:'tenant-001' },
  { _id:'re2', id:'re2', reason:'Dimensional deviation', type:'REJECTION', category:'DIE_CASTING', tenantId:'tenant-001' },
  { _id:'re3', id:'re3', reason:'Cold shut defect', type:'REJECTION', category:'DIE_CASTING', tenantId:'tenant-001' },
  { _id:'re4', id:'re4', reason:'Shrinkage cavity', type:'REJECTION', category:'DIE_CASTING', tenantId:'tenant-001' },
  { _id:'re5', id:'re5', reason:'Surface roughness', type:'REWORK', category:'DIE_CASTING', tenantId:'tenant-001' },
  { _id:'re6', id:'re6', reason:'Flash on parting line', type:'REWORK', category:'DIE_CASTING', tenantId:'tenant-001' },
  { _id:'re7', id:'re7', reason:'Uneven coating thickness', type:'REJECTION', category:'COATING', tenantId:'tenant-001' },
  { _id:'re8', id:'re8', reason:'Thread damage', type:'REJECTION', category:'MACHINING', tenantId:'tenant-001' },
  { _id:'re9', id:'re9', reason:'Surface finish below spec', type:'REWORK', category:'MACHINING', tenantId:'tenant-001' },
];

const SEED_ACCEPTANCE_POINTS: any[] = [
  { _id:'ap1', id:'ap1', point:'Visual inspection passed', tenantId:'tenant-001' },
  { _id:'ap2', id:'ap2', point:'Dimensional check within tolerance', tenantId:'tenant-001' },
  { _id:'ap3', id:'ap3', point:'Surface finish Ra ≤ 1.6 μm', tenantId:'tenant-001' },
  { _id:'ap4', id:'ap4', point:'Hardness 70-90 HB', tenantId:'tenant-001' },
  { _id:'ap5', id:'ap5', point:'Coating thickness 60-80 μm', tenantId:'tenant-001' },
  { _id:'ap6', id:'ap6', point:'No porosity on X-ray', tenantId:'tenant-001' },
];

const SEED_PROCESSES: any[] = [
  { _id:'pr1', id:'pr1', processId:'PROC-001', name:'Die Casting', code:'DIE_CASTING', sequence:1, tenantId:'tenant-001' },
  { _id:'pr2', id:'pr2', processId:'PROC-002', name:'Powder Coating', code:'COATING', sequence:2, tenantId:'tenant-001' },
  { _id:'pr3', id:'pr3', processId:'PROC-003', name:'CNC Machining', code:'MACHINING', sequence:3, tenantId:'tenant-001' },
  { _id:'pr4', id:'pr4', processId:'PROC-004', name:'Final Quality Inspection', code:'FINAL_QA', sequence:4, tenantId:'tenant-001' },
];

const SEED_PROGRAM_MASTERS: any[] = [
  { _id:'pg1', id:'pg1', programId:'PG-001', programNumber:'O1001', name:'CYL-HEAD-A4-STD', partId:'PT-CYL-A4', machineId:'MC-MC-001', cycleTime:45, version:'v2.1', active:true, tenantId:'tenant-001' },
  { _id:'pg2', id:'pg2', programId:'PG-002', programNumber:'O1002', name:'BRK-DISC-B7-STD', partId:'PT-BRK-B7', machineId:'MC-MC-001', cycleTime:38, version:'v1.3', active:true, tenantId:'tenant-001' },
  { _id:'pg3', id:'pg3', programId:'PG-003', programNumber:'O2001', name:'GEAR-SHAFT-C2-STD', partId:'PT-GR-C2', machineId:'MC-MC-002', cycleTime:62, version:'v3.0', active:true, tenantId:'tenant-001' },
];

const SEED_OTA_CONFIGS: any[] = [
  { _id:'ota1', id:'ota1', fileName:'cellai-gateway-fw-v2.3.1.bin', version:'v2.3.1', description:'Gateway firmware with improved cycle detection', size:'1.2 MB', uploadedAt:'2026-06-10', active:true, tenantId:'tenant-001' },
  { _id:'ota2', id:'ota2', fileName:'cellai-sensor-fw-v1.8.0.bin', version:'v1.8.0', description:'Sensor firmware with reduced power consumption', size:'0.8 MB', uploadedAt:'2026-05-20', active:false, tenantId:'tenant-001' },
];

const SEED_GATEWAY_MASTER: any[] = [
  { _id:'gm1', id:'gm1', gatewayId:'GW-001', gatewayName:'Die Cast Press A1', location:'Bay A - Machine 1', ipAddress:'192.168.1.101', status:'online', firmwareVersion:'v2.3.1', tenantId:'tenant-001' },
  { _id:'gm2', id:'gm2', gatewayId:'GW-002', gatewayName:'Die Cast Press A2', location:'Bay A - Machine 2', ipAddress:'192.168.1.102', status:'online', firmwareVersion:'v2.3.1', tenantId:'tenant-001' },
  { _id:'gm3', id:'gm3', gatewayId:'GW-003', gatewayName:'Die Cast Press A3', location:'Bay A - Machine 3', ipAddress:'192.168.1.103', status:'offline', firmwareVersion:'v2.2.0', tenantId:'tenant-001' },
  { _id:'gm4', id:'gm4', gatewayId:'GW-004', gatewayName:'Coating Line B1', location:'Bay B - Line 1', ipAddress:'192.168.1.104', status:'online', firmwareVersion:'v2.3.1', tenantId:'tenant-001' },
  { _id:'gm5', id:'gm5', gatewayId:'GW-005', gatewayName:'Coating Line B2', location:'Bay B - Line 2', ipAddress:'192.168.1.105', status:'online', firmwareVersion:'v2.3.1', tenantId:'tenant-001' },
  { _id:'gm6', id:'gm6', gatewayId:'GW-006', gatewayName:'CNC Center C1', location:'Bay C - Machine 1', ipAddress:'192.168.1.106', status:'online', firmwareVersion:'v2.3.1', tenantId:'tenant-001' },
  { _id:'gm7', id:'gm7', gatewayId:'GW-007', gatewayName:'CNC Center C2', location:'Bay C - Machine 2', ipAddress:'192.168.1.107', status:'idle', firmwareVersion:'v2.3.1', tenantId:'tenant-001' },
];

const SEED_PERMISSION_DEFS = [
  { key:'dashboard', label:'Dashboard', actions:['view'] },
  { key:'inventory', label:'Inventory', actions:['view','add','edit','delete','approve','reject'] },
  { key:'schedules', label:'Schedules', actions:['view','add','edit','delete'] },
  { key:'workorders', label:'Work Orders', actions:['view','add','edit','delete'] },
  { key:'pipeline', label:'Production Pipeline', actions:['view','start','complete','pause','submit_qi','rework'] },
  { key:'quality', label:'Quality Inspection', actions:['view','submit_qi','approve','reject'] },
  { key:'reports', label:'Reports', actions:['view','dc_reports','coating_reports','machining_reports'] },
  { key:'analytics', label:'Analytics', actions:['view','dc_only','coating_only','machining_only'] },
  { key:'configuration', label:'Configuration', actions:['view','add','edit','delete','full'] },
  { key:'clients', label:'Client Management', actions:['view','add','edit','delete'] },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

async function getCol<T>(key: string, seed: T[]): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (raw !== null) return JSON.parse(raw);
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(seed));
    return seed;
  } catch { return seed; }
}

async function saveCol<T>(key: string, data: T[]): Promise<void> {
  try { await AsyncStorage.setItem(PREFIX + key, JSON.stringify(data)); } catch { }
}

const CURRENT_USER_KEY = 'current_user';

function isWebSession(): boolean {
  return Platform.OS === 'web' && typeof window !== 'undefined' && !!window.sessionStorage;
}

async function getSession(key: string): Promise<string | null> {
  if (isWebSession()) return window.sessionStorage.getItem(key);
  return AsyncStorage.getItem(key);
}

async function setSession(key: string, value: string): Promise<void> {
  if (isWebSession()) { window.sessionStorage.setItem(key, value); await AsyncStorage.removeItem(key); return; }
  await AsyncStorage.setItem(key, value);
}

async function removeSession(key: string): Promise<void> {
  if (isWebSession()) window.sessionStorage.removeItem(key);
  await AsyncStorage.removeItem(key);
}

// ── DataStorage ───────────────────────────────────────────────────────────────

export class DataStorage {

  static async login(emailOrUsername: string, password: string): Promise<User | null> {
    const users = await getCol('users', SEED_USERS);
    const u = (users as any[]).find(x =>
      (x.email?.toLowerCase() === emailOrUsername.toLowerCase() ||
        x.username?.toLowerCase() === emailOrUsername.toLowerCase()) &&
      x.demoPassword === password
    );
    if (!u) return null;
    const { demoPassword: _, ...safeUser } = u as any;
    return safeUser as User;
  }

  static async getCurrentUser(): Promise<User | null> {
    const data = await getSession(CURRENT_USER_KEY);
    return data ? JSON.parse(data) : null;
  }

  static async setCurrentUser(user: User | null): Promise<void> {
    if (!user) await removeSession(CURRENT_USER_KEY);
    else await setSession(CURRENT_USER_KEY, JSON.stringify(user));
  }

  static async logout(): Promise<void> { await removeSession(CURRENT_USER_KEY); }

  static async getMe(): Promise<User | null> { return this.getCurrentUser(); }

  static async getHeaders(): Promise<any> { return { 'Content-Type': 'application/json' }; }

  // Users
  static async getUsers(): Promise<User[]> {
    const users = await getCol('users', SEED_USERS);
    return (users as any[]).map(({ demoPassword: _, ...rest }) => rest) as User[];
  }

  static async createUser(data: any): Promise<User | null> {
    const items = await getCol('users', SEED_USERS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('users', items); return item as User;
  }

  static async updateUser(id: string, data: any): Promise<User | null> {
    const items = await getCol('users', SEED_USERS);
    const idx = items.findIndex((u: any) => u.id === id || u._id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data }; await saveCol('users', items); return items[idx] as User;
  }

  static async deleteUser(id: string): Promise<boolean> {
    const items = await getCol('users', SEED_USERS);
    await saveCol('users', items.filter((u: any) => u.id !== id && u._id !== id)); return true;
  }

  // Roles
  static async getRoles(): Promise<Role[]> { return getCol('roles', SEED_ROLES); }

  static async createRole(data: any): Promise<Role | null> {
    const items = await getCol('roles', SEED_ROLES);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('roles', items); return item as Role;
  }

  static async updateRole(id: string, data: any): Promise<Role | null> {
    const items = await getCol('roles', SEED_ROLES);
    const idx = items.findIndex((r: any) => r.id === id || r._id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data }; await saveCol('roles', items); return items[idx] as Role;
  }

  static async deleteRole(id: string): Promise<boolean> {
    const items = await getCol('roles', SEED_ROLES);
    await saveCol('roles', items.filter((r: any) => r.id !== id && r._id !== id)); return true;
  }

  static async getPermissionDefs(): Promise<any[]> { return SEED_PERMISSION_DEFS; }

  // Raw Materials
  static async getRawMaterials(): Promise<RawMaterial[]> { return getCol('rawMaterials', SEED_RAW_MATERIALS); }

  static async createRawMaterial(data: any): Promise<RawMaterial | null> {
    const items = await getCol('rawMaterials', SEED_RAW_MATERIALS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('rawMaterials', items); return item as RawMaterial;
  }

  static async updateRawMaterial(id: string, data: any): Promise<RawMaterial | null> {
    const items = await getCol('rawMaterials', SEED_RAW_MATERIALS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data }; await saveCol('rawMaterials', items); return items[idx] as RawMaterial;
  }

  static async saveRawMaterials(materials: RawMaterial[]): Promise<void> {
    for (const m of materials) {
      if (m.id || m._id) await this.updateRawMaterial(m.id || m._id || '', m);
      else await this.createRawMaterial(m);
    }
  }

  static async deleteRawMaterial(id: string): Promise<boolean> {
    const items = await getCol('rawMaterials', SEED_RAW_MATERIALS);
    await saveCol('rawMaterials', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  static async getInventoryBatches(): Promise<string[]> {
    const mats = await this.getRawMaterials();
    return [...new Set((mats as any[]).map(m => m.batchNumber).filter(Boolean))];
  }

  static async getInventoryGrades(): Promise<string[]> {
    const mats = await this.getRawMaterials();
    return [...new Set((mats as any[]).map(m => m.grade).filter(Boolean))];
  }

  static async getBatchDetails(materialId: string): Promise<any> {
    const mats = await this.getRawMaterials();
    return (mats as any[]).find(m => m.materialId === materialId || m.id === materialId || m._id === materialId) || null;
  }

  static async getStockSummary(): Promise<any> {
    const mats = await this.getRawMaterials();
    const approved = (mats as any[]).filter(m => m.status === 'APPROVED');
    const totalReceived = approved.reduce((s: number, m: any) => s + (m.receivedQuantity || 0), 0);
    const totalUsed = approved.reduce((s: number, m: any) => s + (m.usedQuantity || 0), 0);
    const byGrade: Record<string, any> = {};
    for (const m of approved) {
      if (!byGrade[m.grade]) byGrade[m.grade] = { grade: m.grade, received: 0, used: 0, available: 0 };
      byGrade[m.grade].received += m.receivedQuantity || 0;
      byGrade[m.grade].used += m.usedQuantity || 0;
      byGrade[m.grade].available += (m.receivedQuantity || 0) - (m.usedQuantity || 0);
    }
    return { totalReceived, totalUsed, available: totalReceived - totalUsed, byGrade: Object.values(byGrade) };
  }

  static async getInventoryLedger(): Promise<any> {
    const mats = await this.getRawMaterials();
    const entries: any[] = [];
    for (const m of mats as any[]) {
      entries.push({ date: m.dateReceived, type:'RECEIPT', materialId: m.materialId, grade: m.grade, batchNumber: m.batchNumber, quantity: m.receivedQuantity, balance:(m.receivedQuantity||0)-(m.usedQuantity||0), reference: m.batchNumber, status: m.status });
      if ((m.usedQuantity || 0) > 0) entries.push({ date: m.dateReceived, type:'ISSUE', materialId: m.materialId, grade: m.grade, batchNumber: m.batchNumber, quantity: -m.usedQuantity, balance:(m.receivedQuantity||0)-(m.usedQuantity||0), reference:'Production', status:'APPROVED' });
    }
    return entries.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  static async getGradeDetails(grade: string): Promise<any> {
    const mats = await this.getRawMaterials();
    const filtered = (mats as any[]).filter(m => m.grade === grade);
    const totalReceived = filtered.reduce((s: number, m: any) => s + (m.receivedQuantity || 0), 0);
    const totalUsed = filtered.reduce((s: number, m: any) => s + (m.usedQuantity || 0), 0);
    return { grade, batches: filtered, totalReceived, totalUsed, available: totalReceived - totalUsed };
  }

  static async uploadInventoryExcel(_file?: any): Promise<{ success: boolean; message: string }> {
    return { success: true, message: 'Demo mode: 12 materials imported successfully.' };
  }

  static async uploadScheduleExcel(_file?: any): Promise<{ success: boolean; message: string }> {
    return { success: true, message: 'Demo mode: 8 schedule entries imported successfully.' };
  }

  // Monthly Schedules
  static async getMonthlySchedules(): Promise<MonthlySchedule[]> { return getCol('schedules', SEED_SCHEDULES); }

  static async createMonthlySchedule(data: any): Promise<MonthlySchedule | null> {
    const items = await getCol('schedules', SEED_SCHEDULES);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('schedules', items); return item as MonthlySchedule;
  }

  static async updateMonthlySchedule(id: string, data: any): Promise<MonthlySchedule | null> {
    const items = await getCol('schedules', SEED_SCHEDULES);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data }; await saveCol('schedules', items); return items[idx] as MonthlySchedule;
  }

  static async deleteMonthlySchedule(id: string): Promise<boolean> {
    const items = await getCol('schedules', SEED_SCHEDULES);
    await saveCol('schedules', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Machines
  static async getMachines(type?: string): Promise<any[]> {
    const machines = await getCol('machines', SEED_MACHINES);
    return type ? (machines as any[]).filter(m => m.type === type) : machines;
  }

  static async createMachine(data: any): Promise<any> {
    const items = await getCol('machines', SEED_MACHINES);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('machines', items); return item;
  }

  static async updateMachine(id: string, data: any): Promise<any> {
    const items = await getCol('machines', SEED_MACHINES);
    const idx = items.findIndex((m: any) => m.id === id || m._id === id);
    if (idx === -1) throw new Error('Machine not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('machines', items); return items[idx];
  }

  static async deleteMachine(id: string): Promise<boolean> {
    const items = await getCol('machines', SEED_MACHINES);
    await saveCol('machines', items.filter((m: any) => m.id !== id && m._id !== id)); return true;
  }

  // Machine Types
  static async getMachineTypes(): Promise<any[]> { return getCol('machineTypes', SEED_MACHINE_TYPES); }

  static async createMachineType(data: any): Promise<any> {
    const items = await getCol('machineTypes', SEED_MACHINE_TYPES);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('machineTypes', items); return item;
  }

  static async updateMachineType(id: string, data: any): Promise<any> {
    const items = await getCol('machineTypes', SEED_MACHINE_TYPES);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('machineTypes', items); return items[idx];
  }

  static async deleteMachineType(id: string): Promise<boolean> {
    const items = await getCol('machineTypes', SEED_MACHINE_TYPES);
    await saveCol('machineTypes', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Shifts
  static async getShifts(): Promise<any[]> { return getCol('shifts', SEED_SHIFTS); }

  static async createShift(data: any): Promise<any> {
    const items = await getCol('shifts', SEED_SHIFTS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('shifts', items); return item;
  }

  static async updateShift(id: string, data: any): Promise<any> {
    const items = await getCol('shifts', SEED_SHIFTS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('shifts', items); return items[idx];
  }

  static async deleteShift(id: string): Promise<boolean> {
    const items = await getCol('shifts', SEED_SHIFTS);
    await saveCol('shifts', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Departments
  static async getDepartments(): Promise<any[]> { return getCol('departments', SEED_DEPARTMENTS); }

  static async createDepartment(data: any): Promise<any> {
    const items = await getCol('departments', SEED_DEPARTMENTS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('departments', items); return item;
  }

  static async updateDepartment(id: string, data: any): Promise<any> {
    const items = await getCol('departments', SEED_DEPARTMENTS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('departments', items); return items[idx];
  }

  static async deleteDepartment(id: string): Promise<boolean> {
    const items = await getCol('departments', SEED_DEPARTMENTS);
    await saveCol('departments', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Reasons
  static async getReasons(): Promise<any[]> { return getCol('reasons', SEED_REASONS); }

  static async createReason(data: any): Promise<any> {
    const items = await getCol('reasons', SEED_REASONS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('reasons', items); return item;
  }

  static async updateReason(id: string, data: any): Promise<any> {
    const items = await getCol('reasons', SEED_REASONS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('reasons', items); return items[idx];
  }

  static async deleteReason(id: string): Promise<boolean> {
    const items = await getCol('reasons', SEED_REASONS);
    await saveCol('reasons', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  static async getQualityReasons(type?: string, category?: string): Promise<any[]> {
    const reasons = await getCol('reasons', SEED_REASONS);
    return (reasons as any[]).filter(r => (!type || r.type === type) && (!category || r.category === category));
  }

  static async createQualityReason(data: any): Promise<any> { return this.createReason(data); }

  // Processes
  static async getProcesses(): Promise<any[]> { return getCol('processes', SEED_PROCESSES); }

  static async createProcess(data: any): Promise<any> {
    const items = await getCol('processes', SEED_PROCESSES);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('processes', items); return item;
  }

  static async updateProcess(id: string, data: any): Promise<any> {
    const items = await getCol('processes', SEED_PROCESSES);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('processes', items); return items[idx];
  }

  static async deleteProcess(id: string): Promise<boolean> {
    const items = await getCol('processes', SEED_PROCESSES);
    await saveCol('processes', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Program Masters
  static async getProgramMasters(): Promise<any[]> { return getCol('programMasters', SEED_PROGRAM_MASTERS); }

  static async createProgramMaster(data: any): Promise<any> {
    const items = await getCol('programMasters', SEED_PROGRAM_MASTERS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('programMasters', items); return item;
  }

  static async updateProgramMaster(id: string, data: any): Promise<any> {
    const items = await getCol('programMasters', SEED_PROGRAM_MASTERS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('programMasters', items); return items[idx];
  }

  static async deleteProgramMaster(id: string): Promise<boolean> {
    const items = await getCol('programMasters', SEED_PROGRAM_MASTERS);
    await saveCol('programMasters', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Vendors
  static async getVendors(): Promise<any[]> { return getCol('vendors', SEED_VENDORS); }

  static async createVendor(data: any): Promise<any> {
    const items = await getCol('vendors', SEED_VENDORS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('vendors', items); return item;
  }

  static async updateVendor(id: string, data: any): Promise<any> {
    const items = await getCol('vendors', SEED_VENDORS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('vendors', items); return items[idx];
  }

  static async deleteVendor(id: string): Promise<boolean> {
    const items = await getCol('vendors', SEED_VENDORS);
    await saveCol('vendors', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Materials
  static async getMaterials(): Promise<any[]> { return getCol('materials', SEED_MATERIALS); }

  static async createMaterial(data: any): Promise<any> {
    const items = await getCol('materials', SEED_MATERIALS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('materials', items); return item;
  }

  static async updateMaterial(id: string, data: any): Promise<any> {
    const items = await getCol('materials', SEED_MATERIALS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('materials', items); return items[idx];
  }

  static async deleteMaterial(id: string): Promise<boolean> {
    const items = await getCol('materials', SEED_MATERIALS);
    await saveCol('materials', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Parts
  static async getParts(): Promise<any[]> { return getCol('parts', SEED_PARTS); }

  static async createPart(data: any): Promise<any> {
    const items = await getCol('parts', SEED_PARTS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('parts', items); return item;
  }

  static async updatePart(id: string, data: any): Promise<any> {
    const items = await getCol('parts', SEED_PARTS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) throw new Error('Not found');
    items[idx] = { ...items[idx], ...data }; await saveCol('parts', items); return items[idx];
  }

  static async deletePart(id: string): Promise<boolean> {
    const items = await getCol('parts', SEED_PARTS);
    await saveCol('parts', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Work Orders
  static async getWorkOrders(): Promise<WorkOrder[]> { return getCol('workOrders', SEED_WORK_ORDERS); }

  static async getWorkOrderById(id: string): Promise<WorkOrder | null> {
    const wos = await this.getWorkOrders();
    return (wos as any[]).find(w => w.id === id || w._id === id) || null;
  }

  static async getCompletedParts(): Promise<string[]> {
    const wos = await this.getWorkOrders();
    return (wos as any[]).filter(w => w.status === 'COMPLETED').map(w => w.partId);
  }

  static async validatePart(partId: string): Promise<{ status: 'AVAILABLE' | 'WIP' | 'COMPLETED'; workOrderId?: string }> {
    const wos = await this.getWorkOrders();
    const active = (wos as any[]).find(w => w.partId === partId && w.status === 'IN_PROGRESS');
    const completed = (wos as any[]).find(w => w.partId === partId && w.status === 'COMPLETED');
    if (active) return { status: 'WIP', workOrderId: active.id };
    if (completed) return { status: 'COMPLETED', workOrderId: completed.id };
    return { status: 'AVAILABLE' };
  }

  static async validateMachine(machineId: string): Promise<{ isOccupied: boolean; details?: any }> {
    const wos = await this.getWorkOrders();
    const active = (wos as any[]).find(w => w.machineId === machineId && w.status === 'IN_PROGRESS');
    return active ? { isOccupied: true, details: active } : { isOccupied: false };
  }

  static async createWorkOrder(order: Partial<WorkOrder>): Promise<{ success: boolean; message: string; data?: WorkOrder }> {
    try {
      const wos = await getCol('workOrders', SEED_WORK_ORDERS);
      const id = genId();
      const newWO = { ...order, _id: id, id, workOrderId: `WO-${new Date().getFullYear()}-${String(wos.length + 1).padStart(3,'0')}`, status: order.status || 'NOT_STARTED', createdAt: new Date().toISOString() };
      wos.push(newWO); await saveCol('workOrders', wos);
      return { success: true, message: 'Work Order created successfully', data: newWO as WorkOrder };
    } catch (e: any) { return { success: false, message: e.message || 'Failed to create work order' }; }
  }

  static async updateWorkOrder(id: string, data: Partial<WorkOrder>): Promise<WorkOrder | null> {
    const wos = await getCol('workOrders', SEED_WORK_ORDERS);
    const idx = wos.findIndex((w: any) => w.id === id || w._id === id);
    if (idx === -1) return null;
    wos[idx] = { ...wos[idx], ...data }; await saveCol('workOrders', wos); return wos[idx] as WorkOrder;
  }

  static async deleteWorkOrder(id: string): Promise<boolean> {
    const wos = await getCol('workOrders', SEED_WORK_ORDERS);
    await saveCol('workOrders', wos.filter((w: any) => w.id !== id && w._id !== id)); return true;
  }

  // Process Stages
  static async getProcessStages(type?: string): Promise<ProcessStage[]> {
    const stages = await getCol('processStages', SEED_PROCESS_STAGES);
    return (type ? (stages as any[]).filter(s => s.type === type) : stages) as ProcessStage[];
  }

  static async startProcessStage(id: string, userId: string, plannedTiming?: string, machineId?: string, machineAssignments?: any[], _extraDetails?: any): Promise<ProcessStage | null> {
    const stages = await getCol('processStages', SEED_PROCESS_STAGES);
    const idx = stages.findIndex((s: any) => s.id === id || s._id === id);
    if (idx === -1) throw new Error('Process stage not found');
    stages[idx] = { ...stages[idx], status:'IN_PROGRESS', machineId: machineId || stages[idx].machineId, machineAssignments: machineAssignments || stages[idx].machineAssignments, plannedTiming, updatedAt: new Date().toISOString() };
    await saveCol('processStages', stages); return stages[idx] as ProcessStage;
  }

  static async signalProcessStageQI(id: string, _userId: string, _note?: string): Promise<ProcessStage | null> {
    const stages = await getCol('processStages', SEED_PROCESS_STAGES);
    const idx = stages.findIndex((s: any) => s.id === id || s._id === id);
    if (idx === -1) return null;
    stages[idx] = { ...stages[idx], status:'READY_FOR_QI', updatedAt: new Date().toISOString() };
    await saveCol('processStages', stages); return stages[idx] as ProcessStage;
  }

  static async earlyEndMachineAssignment(id: string, _data: any): Promise<ProcessStage | null> {
    const stages = await getCol('processStages', SEED_PROCESS_STAGES);
    const idx = stages.findIndex((s: any) => s.id === id || s._id === id);
    if (idx === -1) throw new Error('Stage not found');
    stages[idx] = { ...stages[idx], updatedAt: new Date().toISOString() };
    await saveCol('processStages', stages); return stages[idx] as ProcessStage;
  }

  static async submitProcessStageQI(id: string, data: any, userId: string): Promise<ProcessStage | null> {
    const stages = await getCol('processStages', SEED_PROCESS_STAGES);
    const idx = stages.findIndex((s: any) => s.id === id || s._id === id);
    if (idx === -1) throw new Error('Stage not found');
    stages[idx] = { ...stages[idx], ...data, status:'QI_SUBMITTED', qiUserId:{ name: userId }, updatedAt: new Date().toISOString() };
    await saveCol('processStages', stages); return stages[idx] as ProcessStage;
  }

  static async approveProcessStageQI(id: string, userId: string): Promise<ProcessStage | null> {
    const stages = await getCol('processStages', SEED_PROCESS_STAGES);
    const idx = stages.findIndex((s: any) => s.id === id || s._id === id);
    if (idx === -1) return null;
    stages[idx] = { ...stages[idx], status:'PDC_VERIFIED', pdcUserId:{ name: userId }, updatedAt: new Date().toISOString() };
    await saveCol('processStages', stages); return stages[idx] as ProcessStage;
  }

  static async managerRouteStage(id: string, nextType: string | null, _isRework: boolean = false): Promise<ProcessStage | null> {
    const stages = await getCol('processStages', SEED_PROCESS_STAGES);
    const idx = stages.findIndex((s: any) => s.id === id || s._id === id);
    if (idx === -1) return null;
    stages[idx] = { ...stages[idx], status:'COMPLETED', updatedAt: new Date().toISOString() };
    if (nextType) {
      const cur = stages[idx] as any;
      const nid = genId();
      stages.push({ _id:nid, id:nid, workOrderId: cur.workOrderId, type: nextType, status:'PENDING', inputQuantity: cur.goodPartsCount, outputQuantity:0, goodPartsCount:0, reworkPartsCount:0, rejectedPartsCount:0, scrapWeightKg:0, rejectionReasons:[], reworkReasons:[], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    await saveCol('processStages', stages); return stages[idx] as ProcessStage;
  }

  // Quality Inspections
  static async getQualityInspections(): Promise<QualityInspection[]> {
    const stages = await this.getProcessStages();
    return (stages as any[])
      .filter(s => s.status !== 'PENDING' && s.status !== 'IN_PROGRESS')
      .map(s => {
        const wo = s.workOrderId as any;
        const rawShift = wo?.shift || 'N/A';
        const shift = ['Morning','Evening','Night'].includes(rawShift) ? rawShift : 'N/A';
        return { id: s._id || s.id || genId(), date: s.updatedAt ? s.updatedAt.split('T')[0] : new Date().toISOString().split('T')[0], masterId: wo?.id || wo?._id || 'N/A', partId: wo?.partId || 'Unknown', shift, machine: s.machineId || wo?.machineId || 'N/A', producedCount: s.inputQuantity || 0, goodCount: s.goodPartsCount || 0, reworkCount: s.reworkPartsCount || 0, reworkReasons: s.reworkReasons || [], rejectedCount: s.rejectedPartsCount || 0, rejectionReasons: s.rejectionReasons || [], inspectedBy: s.qiUserId?.name || 'System', type: s.type === 'FINAL_QA' ? 'final' : 'in_process', status: s.status === 'COMPLETED' || s.status === 'PDC_VERIFIED' ? 'approved' : 'pending' } as QualityInspection;
      });
  }

  static async saveQualityInspections(_inspections: QualityInspection[]): Promise<void> { }

  // Dashboard
  static async getDashboardData(): Promise<DashboardData> {
    const [mats, wos, stages] = await Promise.all([this.getRawMaterials(), this.getWorkOrders(), this.getProcessStages()]);
    const approved = (mats as any[]).filter(m => m.status === 'APPROVED');
    const totalReceivedKg = approved.reduce((s: number, m: any) => s + (m.receivedQuantity || 0), 0);
    const totalUsedKg = approved.reduce((s: number, m: any) => s + (m.usedQuantity || 0), 0);
    const finished = (stages as any[]).filter(s => s.status === 'COMPLETED' || s.status === 'PDC_VERIFIED');
    return {
      totalRawMaterials: mats.length,
      totalReceivedKg, totalUsedKg, remainingKg: totalReceivedKg - totalUsedKg,
      totalWorkOrders: wos.length,
      activeWorkOrders: (wos as any[]).filter(w => w.status === 'IN_PROGRESS').length,
      totalInspections: (stages as any[]).filter(s => s.status !== 'PENDING').length,
      totalScrap: finished.reduce((s: number, st: any) => s + (st.scrapWeightKg || 0), 0),
      totalProduced: finished.reduce((s: number, st: any) => s + (st.inputQuantity || 0), 0),
      totalGood: finished.reduce((s: number, st: any) => s + (st.goodPartsCount || 0), 0),
      totalRework: finished.reduce((s: number, st: any) => s + (st.reworkPartsCount || 0), 0),
      totalRejected: finished.reduce((s: number, st: any) => s + (st.rejectedPartsCount || 0), 0),
    };
  }

  // Machine Analytics
  static async getMachineAnalytics(_from?: string, _to?: string): Promise<any[]> {
    const machines = await this.getMachines();
    return (machines as any[]).map(m => ({
      machineId: m.machineId, machineName: m.name, type: m.type, status: m.status,
      uptimePercent: m.status === 'ACTIVE' ? 87 + Math.round(Math.random() * 10) : 0,
      totalCycles: m.status === 'ACTIVE' ? 1200 + Math.round(Math.random() * 800) : 0,
      goodParts: m.status === 'ACTIVE' ? 1150 + Math.round(Math.random() * 750) : 0,
      rejectedParts: m.status === 'ACTIVE' ? Math.round(Math.random() * 30) : 0,
      avgCycleTime: m.type === 'DIE_CASTING' ? 42 : m.type === 'MACHINING' ? 55 : 28,
      efficiency: m.status === 'ACTIVE' ? 88 + Math.round(Math.random() * 8) : 0,
    }));
  }

  static async getIotMachineAnalytics(_date: string, _startTime?: string, _endTime?: string, machineId?: string): Promise<any> {
    const machines = await this.getMachines();
    const filtered = machineId ? (machines as any[]).filter(m => m.machineId === machineId || m.gatewayId === machineId) : machines;
    const shifts = await this.getShifts();
    const hourData = Array.from({ length: 8 }, (_, i) => ({ hour:`${(6 + i * 2) % 24}:00`, production: 80 + Math.round(Math.random() * 40), uptime: 85 + Math.round(Math.random() * 12), rejected: Math.round(Math.random() * 5) }));
    const statusData = [{ status:'Running', value:65, color:'#7c3aed' }, { status:'Idle', value:20, color:'#2563eb' }, { status:'Maintenance', value:10, color:'#f59e0b' }, { status:'Breakdown', value:5, color:'#ef4444' }];
    return { machines: filtered, shifts, hourData, statusData };
  }

  // Notifications
  static async getNotifications(): Promise<any[]> { return getCol('notifications', SEED_NOTIFICATIONS); }

  // Acceptance Points
  static async getAcceptancePoints(): Promise<any[]> { return getCol('acceptancePoints', SEED_ACCEPTANCE_POINTS); }

  static async createAcceptancePoint(data: { point: string }): Promise<any> {
    const items = await getCol('acceptancePoints', SEED_ACCEPTANCE_POINTS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('acceptancePoints', items); return item;
  }

  static async deleteAcceptancePoint(id: string): Promise<boolean> {
    const items = await getCol('acceptancePoints', SEED_ACCEPTANCE_POINTS);
    await saveCol('acceptancePoints', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Operators
  static async getOperators(process?: string): Promise<any[]> {
    const ops = await getCol('operators', SEED_OPERATORS);
    return process ? (ops as any[]).filter(o => o.process === process || o.process === 'ALL') : ops;
  }

  static async getAllOperators(): Promise<any[]> { return getCol('operators', SEED_OPERATORS); }

  static async createOperator(data: any): Promise<any> {
    const items = await getCol('operators', SEED_OPERATORS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('operators', items); return item;
  }

  static async updateOperator(id: string, data: any): Promise<any> {
    const items = await getCol('operators', SEED_OPERATORS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data }; await saveCol('operators', items); return items[idx];
  }

  static async deleteOperator(id: string): Promise<boolean> {
    const items = await getCol('operators', SEED_OPERATORS);
    await saveCol('operators', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Tenants
  static async getTenants(): Promise<any[]> { return getCol('tenants', SEED_TENANTS); }

  static async createTenant(data: any): Promise<void> {
    const items = await getCol('tenants', SEED_TENANTS);
    const id = genId(); items.push({ ...data, _id: id, id }); await saveCol('tenants', items);
  }

  static async updateTenant(id: string, data: any): Promise<boolean> {
    const items = await getCol('tenants', SEED_TENANTS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) return false;
    items[idx] = { ...items[idx], ...data }; await saveCol('tenants', items); return true;
  }

  static async deleteTenant(id: string): Promise<boolean> {
    const items = await getCol('tenants', SEED_TENANTS);
    await saveCol('tenants', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  static async getTenantMachines(tenantId: string): Promise<any[]> {
    const machines = await this.getMachines();
    return (machines as any[]).filter(m => m.tenantId === tenantId);
  }

  // IoT / Devices
  static async getIotGateways(): Promise<string[]> {
    const gateways = await getCol('gatewayMaster', SEED_GATEWAY_MASTER);
    return (gateways as any[]).map(g => g.gatewayId);
  }

  static async getDevices(): Promise<any[]> { return getCol('devices', SEED_DEVICES); }

  static async createDevice(data: any): Promise<any> {
    const items = await getCol('devices', SEED_DEVICES);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('devices', items); return item;
  }

  static async updateDevice(id: string, data: any): Promise<any> {
    const items = await getCol('devices', SEED_DEVICES);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data }; await saveCol('devices', items); return items[idx];
  }

  static async deleteDevice(id: string): Promise<boolean> {
    const items = await getCol('devices', SEED_DEVICES);
    await saveCol('devices', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  static async publishDeviceCommand(id: string, cmd: string): Promise<any> {
    return { success: true, message: `Command "${cmd}" queued for device ${id} (demo mode)` };
  }

  // OTA
  static async uploadOTAFile(_file: any, fileName: string, version: string): Promise<any> {
    return { _id: genId(), fileName, version, uploadedAt: new Date().toISOString(), active: false };
  }

  static async downloadOTAFile(_id: string): Promise<void> { }

  static async getOTAConfigs(): Promise<any[]> { return getCol('otaConfigs', SEED_OTA_CONFIGS); }

  static async createOTAConfig(data: any): Promise<any> {
    const items = await getCol('otaConfigs', SEED_OTA_CONFIGS);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('otaConfigs', items); return item;
  }

  static async updateOTAConfig(id: string, data: any): Promise<any> {
    const items = await getCol('otaConfigs', SEED_OTA_CONFIGS);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data }; await saveCol('otaConfigs', items); return items[idx];
  }

  static async deleteOTAConfig(id: string): Promise<boolean> {
    const items = await getCol('otaConfigs', SEED_OTA_CONFIGS);
    await saveCol('otaConfigs', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  // Gateways Master
  static async getGatewaysMaster(): Promise<any[]> { return getCol('gatewayMaster', SEED_GATEWAY_MASTER); }

  static async createGatewayMaster(data: any): Promise<any> {
    const items = await getCol('gatewayMaster', SEED_GATEWAY_MASTER);
    const id = genId(); const item = { ...data, _id: id, id };
    items.push(item); await saveCol('gatewayMaster', items); return item;
  }

  static async updateGatewayMaster(id: string, data: any): Promise<any> {
    const items = await getCol('gatewayMaster', SEED_GATEWAY_MASTER);
    const idx = items.findIndex((i: any) => i.id === id || i._id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...data }; await saveCol('gatewayMaster', items); return items[idx];
  }

  static async deleteGatewayMaster(id: string): Promise<boolean> {
    const items = await getCol('gatewayMaster', SEED_GATEWAY_MASTER);
    await saveCol('gatewayMaster', items.filter((i: any) => i.id !== id && i._id !== id)); return true;
  }

  static async getIotHourData(gatewayId: string, date: string, _startTime?: string, _endTime?: string): Promise<any[]> {
    return Array.from({ length: 8 }, (_, i) => ({ hour: i + 1, gatewayId, date, production: 80 + Math.round(Math.random() * 50), uptime: 82 + Math.round(Math.random() * 15), downtime: Math.round(Math.random() * 18), cycleCount: 100 + Math.round(Math.random() * 80) }));
  }

  static async getIotEquipmentStatus(_gatewayId: string, _date: string, _startTime?: string, _endTime?: string): Promise<any[]> {
    return [{ status:'RUNNING', duration:380, percent:63 }, { status:'IDLE', duration:120, percent:20 }, { status:'MAINTENANCE', duration:60, percent:10 }, { status:'BREAKDOWN', duration:40, percent:7 }];
  }

  static async resetAllData(): Promise<void> { await removeSession(CURRENT_USER_KEY); }

  static async initializeSampleData(): Promise<void> { }
}
