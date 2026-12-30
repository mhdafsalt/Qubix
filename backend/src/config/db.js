import dns from "dns";
import mongoose from "mongoose";

let listenersAttached = false;
let connectionPromise = null;

const READY_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

export function getDatabaseState() {
  return READY_STATES[mongoose.connection.readyState] || "disconnected";
}

function classifyConnectionError(err) {
  const message = String(err?.message || "");
  if (err?.name === "MongoParseError" || /Invalid scheme/i.test(message)) {
    return "Invalid MONGODB_URI format. Check the connection string structure and URL-encode special password characters.";
  }
  if (/bad auth|authentication failed/i.test(message)) {
    return "MongoDB Atlas authentication failed. Verify the database username and password in backend/.env.";
  }
  if (/querySrv ECONNREFUSED/i.test(message)) {
    return "DNS server refused the MongoDB Atlas SRV lookup. Check your DNS configuration or set DNS_SERVERS=8.8.8.8,1.1.1.1 in backend/.env.";
  }
  if (
    err?.name === "MongooseServerSelectionError" ||
    /ENOTFOUND|ETIMEDOUT|ECONNREFUSED|whitelist|IP/i.test(message)
  ) {
    return "Unable to reach MongoDB Atlas. Check cluster status, internet connectivity, and Atlas Network Access IP list.";
  }
  return "Failed to connect to MongoDB Atlas.";
}

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on("error", (err) => {
    console.error("[MongoDB] Connection error:", classifyConnectionError(err));
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("[MongoDB] Disconnected from database.");
  });

  mongoose.connection.on("reconnected", () => {
    console.log(
      `[MongoDB] Reconnected to database: ${mongoose.connection.name || "qubix"}`
    );
  });
}

function isSrvDnsError(err) {
  const msg = String(err?.message || "");
  return /querySrv\s+(ECONNREFUSED|ETIMEOUT|ENOTFOUND|ESERVFAIL)/i.test(msg);
}

export async function connectDB() {
  const uri = (process.env.MONGODB_URI || "").trim();
  if (!uri) {
    throw new Error("MONGODB_URI is not set in backend/.env.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  if (uri.includes("<db_password>")) {
    throw new Error(
      "MONGODB_URI still contains the <db_password> placeholder. Set the real password in backend/.env."
    );
  }

  mongoose.set("strictQuery", true);

  if (process.env.DNS_SERVERS) {
    const customServers = process.env.DNS_SERVERS.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (customServers.length > 0) {
      dns.setServers(customServers);
    }
  }

  connectionPromise = (async () => {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    } catch (err) {
      if (uri.startsWith("mongodb+srv://") && isSrvDnsError(err)) {
        console.warn(
          "[MongoDB] Local DNS refused SRV lookup; retrying with fallback public DNS."
        );
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        try {
          await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
        } catch (retryErr) {
          throw new Error(classifyConnectionError(retryErr));
        }
      } else {
        throw new Error(classifyConnectionError(err));
      }
    }

    attachConnectionListeners();

    console.log(
      `[MongoDB] Connected successfully to database: ${mongoose.connection.name}`
    );
    return mongoose.connection;
  })().finally(() => {
    connectionPromise = null;
  });

  return connectionPromise;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}
