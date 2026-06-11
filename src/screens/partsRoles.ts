import { BO } from '../theme/tokens';

export type IFSRole = 'Manager' | 'Exile' | 'Firefighter' | 'Self';

export function roleColor(role: IFSRole): string {
  switch (role) {
    case 'Manager': {
      return BO.manager;
    }
    case 'Exile': {
      return BO.exile;
    }
    case 'Firefighter': {
      return BO.firefighter;
    }
    case 'Self': {
      return BO.self;
    }
    default: {
      return BO.primary;
    }
  }
}
