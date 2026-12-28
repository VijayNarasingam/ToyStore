import dns from "node:dns";

/**
 * Local-network safety net: if the system DNS cannot resolve a host (some
 * home routers refuse queries for neon.tech), retry the lookup with public
 * DNS servers. Normal lookups are untouched and use the system resolver.
 */
const globalDns = globalThis as unknown as { __toyboxDnsPatched?: boolean };

type LookupCallback = (
  err: NodeJS.ErrnoException | null,
  address: string | dns.LookupAddress[],
  family?: number,
) => void;

function patchDnsLookup(): void {
  if (globalDns.__toyboxDnsPatched) {
    return;
  }
  globalDns.__toyboxDnsPatched = true;

  const resolver = new dns.promises.Resolver();
  resolver.setServers(["8.8.8.8", "1.1.1.1"]);
  const originalLookup = dns.lookup.bind(dns) as (
    hostname: string,
    options: dns.LookupOptions,
    callback: (
      err: NodeJS.ErrnoException | null,
      address: string,
      family: number,
    ) => void,
  ) => void;

  const patchedLookup = (
    hostname: string,
    options: dns.LookupOptions | LookupCallback | undefined,
    callback?: LookupCallback,
  ): void => {
    let opts: dns.LookupOptions = {};
    let done: LookupCallback;

    if (typeof options === "function") {
      done = options;
    } else {
      opts = options ?? {};
      done = callback as LookupCallback;
    }

    originalLookup(hostname, opts, (err, address, family) => {
      if (!err) {
        done(null, address, family);
        return;
      }
      resolver
        .resolve4(hostname)
        .then((addresses) => {
          if (addresses.length === 0) {
            done(err, "");
            return;
          }
          if (opts.all) {
            done(
              null,
              addresses.map((entry) => ({ address: entry, family: 4 })),
            );
          } else {
            done(null, addresses[0], 4);
          }
        })
        .catch(() => done(err, ""));
    });
  };

  (dns as unknown as { lookup: typeof patchedLookup }).lookup = patchedLookup;
}

patchDnsLookup();
