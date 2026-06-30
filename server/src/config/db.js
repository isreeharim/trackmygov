import mongoose from 'mongoose';
import dns from 'node:dns';

/**
 * Some systems have a primary DNS server (e.g. an IPv6 link-local router address)
 * that Node's resolver (c-ares) cannot use for SRV lookups, which breaks
 * `mongodb+srv://` connection strings with `querySrv ECONNREFUSED`.
 *
 * If a `+srv` URI is used, we fall back to public DNS resolvers for the SRV/TXT
 * lookup. Override the list with the DNS_SERVERS env var (comma-separated) if
 * 8.8.8.8 / 1.1.1.1 are blocked on your network.
 */
const usePublicDnsIfNeeded = (uri) => {
  if (!uri.includes('+srv')) return;
  const servers = (process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1,8.8.4.4')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  try {
    dns.setServers(servers);
  } catch (e) {
    console.warn('⚠️  Could not set fallback DNS servers:', e.message);
  }
};

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('❌ MONGO_URI is not defined in environment variables.');
    process.exit(1);
  }

  mongoose.set('strictQuery', true);
  const options = { serverSelectionTimeoutMS: 15000 };

  try {
    const conn = await mongoose.connect(uri, options);
    console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return;
  } catch (error) {
    const isDnsSrvError =
      error.code === 'ECONNREFUSED' ||
      /querySrv|ESERVFAIL|EREFUSED/i.test(error.message || '');

    if (!isDnsSrvError) {
      console.error(`❌ MongoDB connection error: ${error.message}`);
      process.exit(1);
    }

    // Retry once using public DNS resolvers for the SRV lookup.
    console.warn('⚠️  SRV DNS lookup failed; retrying with public DNS resolvers...');
    usePublicDnsIfNeeded(uri);
    try {
      const conn = await mongoose.connect(uri, options);
      console.log(`✅ MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    } catch (retryError) {
      console.error(`❌ MongoDB connection error: ${retryError.message}`);
      process.exit(1);
    }
  }
};

export default connectDB;
