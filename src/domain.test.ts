import { describe, expect, it } from 'vitest';
import { addDays, dashboard, inactivityAlerts, validateSession, validDate, weeklySessions, type AppState, type Session } from './domain';
import { loadState, saveState, STORAGE_KEY } from './storage';
const session = (id: string, date: string, subject: string, minutes: number, confidence: number): Session => ({ id, date, subject, minutes, confidence, createdAt: `${date}T12:00:00`, updatedAt: `${date}T12:00:00` });
describe('study rules', () => {
  it('rejects invalid calendar dates, future dates, and invalid fields', () => { expect(validDate('2026-02-30','2026-12-14')).toBe(false); expect(validateSession({ date:'2026-12-15',subject:' ',minutes:0,confidence:6 },'2026-12-14')).toEqual({date:expect.any(String),subject:expect.any(String),minutes:expect.any(String),confidence:expect.any(String)}); });
  it('uses the rolling seven days and derives goal and weakest subject', () => { const today='2026-12-14'; const state: AppState={version:1,goalMinutes:600,sessions:[session('a',today,'Maths',120,4),session('b',addDays(today,-6),'Science',60,2),session('c',addDays(today,-7),'English',300,1)]}; expect(weeklySessions(state.sessions,today)).toHaveLength(2); expect(dashboard(state,today)).toMatchObject({totalMinutes:180,remainingMinutes:420,progressPercent:30,weakestSubject:{subject:'Science',averageConfidence:2}}); });
  it('alerts only for previously studied subjects at least three days overdue', () => { const rows=[session('a','2026-12-11','Science',30,3),session('b','2026-12-10','Maths',30,4),session('c','2026-12-14','Science',30,3)]; expect(inactivityAlerts(rows,'2026-12-14')).toEqual([{subject:'Maths',daysSince:4}]); });
});
describe('storage', () => {
  it('roundtrips valid state and recovers from malformed data', () => { const map=new Map<string,string>(); const storage={getItem:(key:string)=>map.get(key)??null,setItem:(key:string,value:string)=>{map.set(key,value)}}; const state: AppState={version:1,sessions:[session('a','2026-12-10','Science',45,3)],goalMinutes:300}; expect(saveState(state,storage)).toBe(true); expect(loadState(storage)).toEqual(state); map.set(STORAGE_KEY,'not json'); expect(loadState(storage)).toEqual({version:1,sessions:[],goalMinutes:null}); });
  it('reports write failure without throwing', () => { expect(saveState({version:1,sessions:[],goalMinutes:null},{setItem:()=>{throw Error('quota')}})).toBe(false); });
});
