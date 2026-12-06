import { describe, expect, it } from '@gjsify/unit';

import { BASE_APP_ID, appIdFor, cacheDir, configPath, dataDir, dbPath, dirNameFor } from '@troedler/store';

const ENV = { XDG_DATA_HOME: '/x/data', XDG_CONFIG_HOME: '/x/config', XDG_CACHE_HOME: '/x/cache' };

export default async () => {
  await describe('build profile ids and directory names', async () => {
    await it('the default profile keeps the id and the troedler directory', async () => {
      expect(appIdFor('default')).toBe(BASE_APP_ID);
      expect(dirNameFor('default')).toBe('troedler');
    });

    await it('the development profile is <id>.Devel and troedler-devel, idempotently', async () => {
      expect(appIdFor('development')).toBe('eu.jumplink.Troedler.Devel');
      expect(appIdFor('development', 'eu.jumplink.Troedler.Devel')).toBe('eu.jumplink.Troedler.Devel');
      expect(dirNameFor('development')).toBe('troedler-devel');
    });

    await it('every path of a development build sits under troedler-devel, none under troedler', async () => {
      const name = dirNameFor('development');
      expect(dataDir(ENV, name)).toBe('/x/data/troedler-devel');
      expect(cacheDir(ENV, name)).toBe('/x/cache/troedler-devel');
      expect(configPath(ENV, name)).toBe('/x/config/troedler-devel/config.json');
      expect(dbPath(ENV, name)).toBe('/x/data/troedler-devel/index.db');
    });

    await it('an explicit TROEDLER_* override still wins in a development build', async () => {
      expect(dataDir({ ...ENV, TROEDLER_DATA_DIR: '/srv/t' }, 'troedler-devel')).toBe('/srv/t');
    });
  });
};
