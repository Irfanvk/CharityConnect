import React from "react";
import { Link } from "react-router-dom";
import { Wrench } from "lucide-react";
import { charityClient } from "@/api/charityClient";
import { maintenanceText, useMaintenance } from "@/lib/maintenance";
import { useT } from "@/lib/appLanguage";
import { isSuperadminRole } from "@/lib/roles";
import { APP_PATHS } from "@/config/appPaths";
import { useAuth } from "@/lib/AuthContext";

export function useAppMaintenance() {
  return useMaintenance(() => charityClient.admin.getMaintenance());
}

/** Yellow bar on every page (and the sign-in page) while saving is paused. Cannot be dismissed. */
export default function MaintenanceBanner({ user }) {
  const { t } = useT();
  const state = useAppMaintenance();
  if (!state.on) return null;

  if (user && isSuperadminRole(user)) {
    return (
      <div role="status" className="flex items-start gap-3 border-b border-amber-300 bg-amber-100 px-4 py-2 text-sm text-amber-950 lg:px-8 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-50">
        <Wrench className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p className="flex-1">
          <strong>{t("Maintenance mode is on.")}</strong>{" "}
          {state.source === "deploy"
            ? t("An update is being installed; it turns off by itself when the update is done.")
            : t("Only superadmins can save. Everyone else can only look.")}{" "}
          {state.source === "switch" && (
            <Link to={`${APP_PATHS.SUPERADMIN_PANEL}?section=platform`} className="font-semibold underline">
              {t("Turn it off")}
            </Link>
          )}
        </p>
      </div>
    );
  }

  return (
    <div role="status" className="flex items-start gap-3 border-b border-amber-300 bg-amber-100 px-4 py-2 text-sm text-amber-950 lg:px-8 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-50">
      <Wrench className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="flex-1">{maintenanceText(state, t)}</p>
    </div>
  );
}

/** For Pay / Save buttons: true while maintenance stops the signed-in person from saving. */
export function useSavingPaused() {
  const { user } = useAuth();
  const state = useAppMaintenance();
  return state.on && !(user && isSuperadminRole(user));
}

/** Notice inside the payment windows, above the steps. */
export function SavingPausedNote() {
  const { t } = useT();
  const state = useAppMaintenance();
  const paused = useSavingPaused();
  if (!paused) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-50">
      <Wrench className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>{maintenanceText(state, t)}</p>
    </div>
  );
}
