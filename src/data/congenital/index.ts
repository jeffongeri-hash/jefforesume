import { CARDIAC_ANOMALIES } from './cardiacAnomalies';
import { NONCARDIAC_ANOMALIES } from './noncardiacAnomalies';
import type { CongenitalAnomaly } from './types';
export const CONGENITAL_ANOMALIES:CongenitalAnomaly[]=[...CARDIAC_ANOMALIES,...NONCARDIAC_ANOMALIES];
export const CONGENITAL_BY_ID=Object.fromEntries(CONGENITAL_ANOMALIES.map(item=>[item.id,item]));
export { CONGENITAL_PHASES, congenitalPhaseIndex } from './types';
export { congenitalHeartFlow, CONGENITAL_HEART_IDS, NORMAL_HEART_FLOW } from './heartFlow';
export type { CongenitalAnomaly, CongenitalSystem } from './types';
