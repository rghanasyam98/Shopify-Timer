import dns from "node:dns";

// Some local DNS resolvers (corporate/ISP) refuse Node's c-ares queries,
// breaking SRV lookups required by mongodb+srv:// URIs.
// Set DNS_SERVERS=1.1.1.1,8.8.8.8 in .env to override.
const override = process.env.DNS_SERVERS;
if (override) {
  dns.setServers(
    override
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );
  console.log("[dns] using custom servers:", dns.getServers().join(", "));
}
