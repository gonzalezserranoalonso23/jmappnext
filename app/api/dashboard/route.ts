import { getDashboardData } from '@/lib/dashboard';
import { methodNotAllowed, withErrorHandling } from '@/lib/handle-errors';

export const GET = withErrorHandling(async () =>
  getDashboardData().then((data) => Response.json(data)),
);
export function POST() {
  return methodNotAllowed(['GET']);
}
