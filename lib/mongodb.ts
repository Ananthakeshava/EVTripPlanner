// import { MongoClient, type Db } from "mongodb"

// const uri = "mongodb+srv://ananthakeshavap_db_user:Himalayan450@cluster0.1c8llbb.mongodb.net/?appName=Cluster0"

// // Validate URI format only when actually connecting
// function validateMongoUri(uri: string) {
//   if (!uri) {
//     throw new Error("Please add your MongoDB URI to environment variables")
//   }
//   if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
//     throw new Error("Invalid MongoDB URI format. Must start with mongodb:// or mongodb+srv://")
//   }
// }

// const options = {}

// let client: MongoClient
// let clientPromise: Promise<MongoClient>

// if (uri && (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"))) {
//   if (process.env.NODE_ENV === "development") {
//     // In development mode, use a global variable so that the value
//     // is preserved across module reloads caused by HMR (Hot Module Replacement).
//     const globalWithMongo = global as typeof globalThis & {
//       _mongoClientPromise?: Promise<MongoClient>
//     }

//     if (!globalWithMongo._mongoClientPromise) {
//       client = new MongoClient(uri, options)
//       globalWithMongo._mongoClientPromise = client.connect()
//     }
//     clientPromise = globalWithMongo._mongoClientPromise
//   } else {
//     // In production mode, it's best to not use a global variable.
//     client = new MongoClient(uri, options)
//     clientPromise = client.connect()
//   }
// } else {
//   clientPromise = Promise.reject(new Error("MongoDB URI not configured"))
// }

// export async function getDatabase(): Promise<Db> {
//   validateMongoUri(uri)
//   const client = await clientPromise
//   return client.db("ev_trip_planner")
// }

// export default clientPromise


import { MongoClient, type Db } from "mongodb"

const uri = "mongodb+srv://ananthakeshavap_db_user:Himalayan450@cluster0.1c8llbb.mongodb.net/?appName=Cluster0"

function validateMongoUri(uri: string) {
  if (!uri) throw new Error("Please add your MongoDB URI to environment variables")
  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://"))
    throw new Error("Invalid MongoDB URI format. Must start with mongodb:// or mongodb+srv://")
}

const options = {}

let client: MongoClient
let clientPromise: Promise<MongoClient>

if (uri && (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"))) {
  if (process.env.NODE_ENV === "development") {
    const globalWithMongo = global as typeof globalThis & {
      _mongoClientPromise?: Promise<MongoClient>
    }
    if (!globalWithMongo._mongoClientPromise) {
      client = new MongoClient(uri, options)
      globalWithMongo._mongoClientPromise = client.connect()
    }
    clientPromise = globalWithMongo._mongoClientPromise
  } else {
    client = new MongoClient(uri, options)
    clientPromise = client.connect()
  }
} else {
  clientPromise = Promise.reject(new Error("MongoDB URI not configured"))
}

export async function getDatabase(): Promise<Db> {
  validateMongoUri(uri)
  const client = await clientPromise
  return client.db("ev_trip_planner")
}

export default clientPromise
