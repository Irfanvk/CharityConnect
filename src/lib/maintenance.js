import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { translate } from "@/lib/appLanguage";
import { LANGUAGE_STORAGE_KEY } from "@/lib/languageContext";

/*
 * Maintenance mode. The server refuses saves while it is on (except for superadmins) and
 * answers 503 with { maintenance: {on, source, message, until} }. The app:
 *   - checks /settings/maintenance every minute and when the app comes back to the screen,
 *   - hears about it at once when any save is refused (the "charity:maintenance" event),
 *   - shows a banner and greys out the Pay / Save buttons.
 */

export const MAINTENANCE_QUERY_KEY = ["settings", "maintenance"];
export const MAINTENANCE_EVENT = "charity:maintenance";
export const DEFAULT_MAINTENANCE_MESSAGE =
  "The app is being updated. You can look around, but saving is paused for a few minutes.";

function currentLang() {
  try {
    return window.localStorage.getItem(LANGUAGE_STORAGE_KEY) || "en";
  } catch {
    return "en";
  }
}

/** The sentence people see, in their language. A superadmin's own wording is shown as typed. */
export function maintenanceText(state, t = (text, vars) => translate(currentLang(), text, vars)) {
  if (!state?.on) return "";
  const custom = state.source === "switch" && state.message && state.message !== DEFAULT_MAINTENANCE_MESSAGE;
  const main = custom ? state.message : t(DEFAULT_MAINTENANCE_MESSAGE);
  const tail = state.until ? t("Please try again after {time}.", { time: state.until }) : t("Please try again shortly.");
  return `${main} ${tail}`;
}

/** Called by the API client when the server refuses a save because of maintenance. */
export function noteMaintenanceRefusal(status, data) {
  if (status !== 503 || !data?.maintenance) return null;
  try {
    window.dispatchEvent(new CustomEvent(MAINTENANCE_EVENT, { detail: data.maintenance }));
  } catch {
    /* no window (tests) */
  }
  return maintenanceText(data.maintenance);
}

export function useMaintenance(fetcher) {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: MAINTENANCE_QUERY_KEY,
    queryFn: fetcher,
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
    refetchOnWindowFocus: true,
    retry: false,
  });

  useEffect(() => {
    const onRefusal = (e) => queryClient.setQueryData(MAINTENANCE_QUERY_KEY, e.detail);
    window.addEventListener(MAINTENANCE_EVENT, onRefusal);
    return () => window.removeEventListener(MAINTENANCE_EVENT, onRefusal);
  }, [queryClient]);

  return data?.on ? data : { on: false };
}
