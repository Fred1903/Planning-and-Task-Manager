import { authService } from '../services/auth-service';

export function useAuthActions() {
  return { login: authService.login, logout: authService.logout };
}
