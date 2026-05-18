# Prowider: Mini Lead Distribution System

A realistic, production-style take-home assignment solution for an intelligent, concurrency-safe, and real-time Lead Distribution Engine. Built using **Next.js (App Router)**, **MongoDB**, and **TypeScript**, with no over-engineered wrappers, reflecting clean, practical engineering under an assignment deadline.

---

## 🚀 Quick Start & Setup

### 1. Prerequisites
- **Node.js** (v18.x or above recommended)
- **MongoDB** (A running local MongoDB instance on `mongodb://127.0.0.1:27017/prowider` or specify a custom URI)

### 2. Installation
Initialize the dependencies in the project root:
```bash
npm install
```

### 3. Environment Variables
A `.env.local` file has been automatically generated in the project root containing:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/prowider
PORT=3000
```
*Note: If your local MongoDB instance runs on a different port or requires credentials, feel free to update the `MONGODB_URI` string inside `.env.local`.*

### 4. Running the Development Server
Fire up the local server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚡ Auto-Seeding Database
There is **no need** to run manual migration or seed commands.
On the very first database query (visiting any page or API endpoint), the connection utility detects if providers are seeded. If missing, it automatically creates:
- **8 Providers** (with names `Provider 1` to `Provider 8`, codes `provider_1` to `provider_8`, and an initial quota of `10`).
- **Initial Allocation State** tracking records for `Service1`, `Service2`, and `Service3`.
- Clear, correct database-level indexes.

---

## 🛠️ High-Level Architecture Explanation

### 1. Allocation Algorithm Design
For each incoming lead, **exactly 3 providers** are assigned based on a hybrid allocation model combining mandatory rules and round-robin fair pools:

- **Service1**:
  - *Mandatory*: `Provider 1`
  - *Fair Pool*: Pick 2 providers from `[Provider 2, Provider 3, Provider 4]`
- **Service2**:
  - *Mandatory*: `Provider 5`
  - *Fair Pool*: Pick 2 providers from `[Provider 6, Provider 7, Provider 8]`
- **Service3**:
  - *Mandatory*: `Provider 1` AND `Provider 4`
  - *Fair Pool*: Pick 1 provider from `[Provider 2, Provider 3, Provider 5, Provider 6, Provider 7, Provider 8]`

**Fair Pool Round Robin Scan**:
1. Fetches the persistent `lastAssignedIndex` from the database.
2. Sorts the fair pool in circular preference order starting from `(lastAssignedIndex + 1) % PoolSize`.
3. Filters candidates with `remainingQuota > 0`.
4. Allocates the top $N$ needed providers and shifts the persistent pointer to the index of the *last* successfully assigned provider.

### 2. Concurrency Strategy (Handling Race Conditions)
To support high concurrency and pass parallel stress tests safely on standard MongoDB instances (which might not be replica sets, ruling out multi-document ACID transactions):
1. **Optimistic Locking on State Pointer**: We read the `version` field from `AllocationState`. When shifting the index pointer, we perform a conditional write:
   `findOneAndUpdate({ serviceType, version }, { lastAssignedIndex, $inc: { version: 1 } })`
   If another request updated the pointer in the interim, the update returns `null`, causing the engine to abort, restore, and retry the circular scan.
2. **Conditional Atomic Quota Deductions**: Instead of a standard read-compute-write, we deduct provider quotas using conditional atomic increments:
   `findOneAndUpdate({ code, remainingQuota: { $gt: 0 } }, { $inc: { remainingQuota: -1, leadsReceivedCount: 1 } })`
   This is 100% thread-safe. If two threads compete for the last quota of a provider, MongoDB serializes the operation; one succeeds, and the other fails (returning `null`), prompting a roll-back of already-deducted quotas and a clean retry.

### 3. Webhook Idempotency approach
Incoming quota resets (`/api/webhook`) simulate payment processors or CRM triggers and require strict idempotency to prevent duplicate reset runs:
- We enforce this using a dedicated `WebhookEvent` model with a database-level unique constraint on `eventId`.
- Before executing the quota reset logic, the API attempts to create a `WebhookEvent` with the incoming `eventId`.
- If the event exists, MongoDB immediately triggers a unique index violation (`code 11000`). The endpoint catches this, short-circuits, and returns a successful `200 OK (Event already processed)` response, securing side-effects under repeat triggers.

---

## 📊 Client Real-time Dashboard Syncing
Rather than introducing heavy websocket handlers or SSE connections that complicate Next.js serverless functions and local firewall bindings, we utilize **high-performance short polling (every 2 seconds)** coupled with visual syncing status indicators. The dashboard stays completely up-to-date under heavy lead traffic with auto-recovery and zero socket overhead.

---

## 💡 Troubleshooting Port Conflicts
If port `3000` is already in use by another local process, you can launch the server on port `3001` using:
```bash
npx next dev -p 3001
```
The application will then be live at [http://localhost:3001](http://localhost:3001).
