import type { ReactNode } from "react";

import { useAuth } from "../providers";
import type { UserRole } from "../types";
import { isAuthorized } from "./authorization";

interface NeedsAuthorizationProps {
  children: ReactNode;
  roles?: readonly UserRole[];
  fallback?: ReactNode;
}

const NeedsAuthorization = ({
  children,
  roles,
  fallback = null,
}: NeedsAuthorizationProps) => {
  const { user } = useAuth();

  return isAuthorized(user, roles) ? children : fallback;
};

export { NeedsAuthorization };
