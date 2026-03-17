"use client";

import { useActionState } from "react";

import { updateUserRole, type AdminActionState } from "./actions";

type UpdateUserRoleFormProps = {
  userId: string;
  currentRole: "BUYER" | "SELLER" | "ADMIN";
};

const initialState: AdminActionState = { error: null };

export function UpdateUserRoleForm({
  userId,
  currentRole,
}: UpdateUserRoleFormProps) {
  const action = updateUserRole.bind(null, userId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="admin-role-row">
      <select
        name="role"
        defaultValue={currentRole}
        className="field-select"
        disabled={isPending}
      >
        <option value="BUYER">Buyer</option>
        <option value="SELLER">Seller</option>
        <option value="ADMIN">Admin</option>
      </select>
      <button
        type="submit"
        disabled={isPending}
        className="button-secondary disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Saving..." : "Update role"}
      </button>
      {state.error ? <p className="field-error">{state.error}</p> : null}
    </form>
  );
}
