// The state namespace of the server part.
//
// OpenCode's plugin storage is one namespace per plugin id, shared by every
// location, and this plugin's claims files live in one directory under the
// state home. Both sit under the one constant below, so a build that changes
// the state it keeps never reads the previous build's.
import { homedir } from "node:os"
import { join } from "node:path"

/** The namespace every storage key and every claims file sits under. */
export const NAMESPACE = "item"

const key = (name) => `${NAMESPACE}/${name}`

/**
 * How long one instance's lease keeps another from polling, shared by the flag
 * scan and the thread poller. An instance's own lease never blocks it, so a tick
 * is never skipped by the lease the tick before it left; a lease that outlives a
 * configured interval still spares a second server process the same tick.
 */
export const LEASE_MS = 30_000

/** The plugin storage keys, each under the namespace. */
export const KEYS = {
  seen: key("seen"),
  lease: key("lease"),
  items: key("items"),
  status: key("status"),
  suspended: key("suspended"),
  today: key("today"),
  // The thread poller's last cycle, and the newest-seen Slack `ts` per intake
  // issue. The poller is the only writer of both.
  poller: key("poller"),
  watermarks: key("watermarks"),
  // The latest open-issue list's permalinks and whether that read was complete,
  // written by the poller and read by the flag scan before it forgets a
  // permalink. It is the one guard that says an absent permalink is a closed
  // issue's, not an issue a cut list left out.
  open: key("open"),
}

/** The claims directory, one per namespace. */
export function claimsDir(env = process.env) {
  const stateHome = env.XDG_STATE_HOME || join(env.HOME || homedir(), ".local", "state")
  return join(stateHome, "opencode", "slack-director", "claims", NAMESPACE)
}

/** The subdirectory the reissue's own claim and commit files live in. */
export const REISSUE_DIR = "reissue"

/** The reissue directory, beside the claims it belongs to. */
export function reissueDir(env = process.env) {
  return join(claimsDir(env), REISSUE_DIR)
}

/** The subdirectory one intake issue's lock and leftover files live in. */
export const ISSUE_DIR = "issue"

/** The issue directory, beside the claims it belongs to. */
export function issueDir(env = process.env) {
  return join(claimsDir(env), ISSUE_DIR)
}

/** The subdirectory the item map's own lock lives in. */
export const MAP_DIR = "map"

/**
 * The item-map directory, beside the claims it belongs to. The item map is one
 * stored value every server process reads and writes whole, so its writers take
 * one lock here, under the same holder fence the issue locks use.
 */
export function mapDir(env = process.env) {
  return join(claimsDir(env), MAP_DIR)
}

/** The subdirectory the thread poller's cycle lock lives in. */
export const POLLER_DIR = "poller"

/**
 * The poller directory, beside the claims it belongs to. The thread poller runs
 * one cycle at a time across every server process that shares this storage, so
 * its cycle lock lives here, under the same holder fence the issue locks use.
 */
export function pollerDir(env = process.env) {
  return join(claimsDir(env), POLLER_DIR)
}
