import { usePermission } from "../../hooks/usePermission";

/**
 * Renders children only when the current user has the required permission.
 *
 * Usage:
 *   <PermissionGate resource="sales" action="invalidate_sale">
 *     <button>Void Sale</button>
 *   </PermissionGate>
 *
 *   <PermissionGate resource="products" actions={["add","edit"]} fallback={<span>No access</span>}>
 *     <ProductForm />
 *   </PermissionGate>
 */
function PermissionGate({ resource, action, actions, fallback = null, children }) {
  const { can, canAny } = usePermission();

  const allowed = action
    ? can(resource, action)
    : actions
    ? canAny(resource, actions)
    : false;

  return allowed ? children : fallback;
}

export default PermissionGate;
