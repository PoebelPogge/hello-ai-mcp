import { Injectable } from '@nestjs/common';

export interface BranchData {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  tag: string;
}

@Injectable()
export class TreeService {
  private branches: BranchData[] = [
    {
      id: 'branch-1',
      title: 'Ast 1: Wurzeln & Ursprung',
      subtitle: 'Fundament, Chronik & Entstehung (aus NestJS)',
      description: 'Dieser Ast repräsentiert die Herkunft, historische Wurzeln und grundlegende Konzepte des BigOldTree.',
      icon: 'history_edu',
      tag: 'NestJS: Wurzeln'
    },
    {
      id: 'branch-2',
      title: 'Ast 2: Krone & Vision',
      subtitle: 'Ausblick, Philosophie & Weitblick (aus NestJS)',
      description: 'Der Wipfel blickt in die Weite. Hier entsteht Raum für Zukunftsvisionen, Leitbilder und übergeordnete Ziele.',
      icon: 'visibility',
      tag: 'NestJS: Krone'
    },
    {
      id: 'branch-3',
      title: 'Ast 3: Frische Triebe',
      subtitle: 'Projekte, Innovationen & Ideen (aus NestJS)',
      description: 'Die jüngsten Verzweigungen mit stetig neuen Trieben, aktuellen Experimenten und praktischen Umsetzungen.',
      icon: 'spa',
      tag: 'NestJS: Triebe'
    }
  ];

  getHealth() {
    return {
      status: 'ok',
      service: 'BigOldTree NestJS API',
      version: process.env.BACKEND_VERSION || '0.1.1',
      timestamp: new Date().toISOString()
    };
  }

  getBranches(): BranchData[] {
    return this.branches;
  }

  getBranchById(id: string): BranchData | null {
    return this.branches.find(b => b.id === id) ?? null;
  }
}
