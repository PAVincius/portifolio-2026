import dados from '../trilha.json';
export interface Fase { nome: string | string[]; papel: string[]; quando: string[]; texto: string[]; inicio: number; fim: number; ia?: boolean; habilidades: string[][] }
export const fases = dados.fases as Fase[];
export const anos = Array.from({ length: 10 }, (_, i) => 2017 + i);
