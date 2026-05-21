import { useAtomValue } from "jotai";
import { atomUser } from "../store/atoms";

/**
 * Reads permissions from the user atom (populated by the login response).
 *
 * can(resource, action)        – true if allowed
 * canAny(resource, actions[])  – true if allowed for at least one action
 * role                         – { id, name, color, isSystem } or null
 */
export const usePermission = () => {
  const user = useAtomValue(atomUser);

  const can = (resource, action) =>
    user?.permissions?.[resource]?.[action] === true;

  const canAny = (resource, actions) =>
    actions.some((a) => can(resource, a));

  return { can, canAny, role: user?.roleData || null };
};
