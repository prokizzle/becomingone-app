import { BO } from '../../theme/tokens';

export interface Role {
  name: string;
  sub: string;
  color: string;
}

export const ROLES: Role[] = [
  { name: 'Manager', sub: 'plans · controls', color: BO.manager },
  { name: 'Firefighter', sub: 'distracts · soothes', color: BO.firefighter },
  { name: 'Exile', sub: 'young · tender', color: BO.exile },
];

export const ROLE_POSITIONS: Array<[number, number]> = [
  [74, 58],
  [180, 44],
  [286, 58],
];
