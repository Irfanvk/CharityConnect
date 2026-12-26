import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Sparkles } from 'lucide-react';
import { useOrgBrand } from '@/lib/branding';
import { applyUpdate, useAppUpdate } from '@/lib/appUpdate';
import { APP_VERSION } from '@/lib/appVersion';
import { releaseOf } from '@/config/whatsNew';
import { useT } from '@/lib/appLanguage';

const SEEN_KEY = 'app_version_seen';
const BOX = 'fixed bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] lg:bottom-4 left-4 right-4 z-[10010] bg-white border-l-4 border-emerald-600 rounded-xl shadow-2xl p-4 flex items-center justify-between gap-3 max-w-lg mx-auto';

/** "A new version is available · Update now" on every phone (iPhones too), and once after an
 *  update "Updated to 2.99 · What's new". Updates themselves: lib/appUpdate.js. */
export function PWAUpdatePrompt() {
  const { t } = useT();
  const [hidden, setHidden] = useState(false);
  const [justUpdated, setJustUpdated] = useState(null);
  const appName = useOrgBrand().name || 'the app';
  const { needRefresh, applying } = useAppUpdate();

  useEffect(() => {
    if (APP_VERSION === 'dev') return;
    let before = null;
    try {
      before = localStorage.getItem(SEEN_KEY);
      localStorage.setItem(SEEN_KEY, APP_VERSION);
    } catch {
      return;
    }
    // Only when a real update happened and it brought a new release.
    if (before && before !== APP_VERSION && releaseOf(APP_VERSION) && releaseOf(before) !== releaseOf(APP_VERSION)) {
      setJustUpdated(releaseOf(APP_VERSION));
    }
  }, []);

  if (needRefresh && !hidden) {
    return (
      <div className={BOX} role="status">
        <p className="text-sm text-slate-700 font-medium flex-1">
          {t('A new version of {name} is available.', { name: appName })}
        </p>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={applyUpdate}
            disabled={applying}
            className="inline-flex items-center text-sm font-semibold text-white bg-emerald-600 px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70"
          >
            {applying && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            {t('Update now')}
          </button>
          {!applying && (
            <button
              onClick={() => setHidden(true)}
              className="text-sm font-medium text-slate-500 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              {t('Later')}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (justUpdated) {
    return (
      <div className={BOX} role="status">
        <p className="flex items-center gap-2 text-sm text-slate-700 font-medium flex-1">
          <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
          {t('Updated to version {v}.', { v: justUpdated })}
        </p>
        <div className="flex gap-2 shrink-0">
          <Link
            to="/WhatsNew"
            onClick={() => setJustUpdated(null)}
            className="text-sm font-semibold text-white bg-emerald-600 px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            {t("What's new")}
          </Link>
          <button
            onClick={() => setJustUpdated(null)}
            className="text-sm font-medium text-slate-500 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {t('Close')}
          </button>
        </div>
      </div>
    );
  }

  return null;
}
