const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const history = require("../history");

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "social-lock-test-"));
  const previous = process.env.LOCAL_SOCIAL_DIR;
  process.env.LOCAL_SOCIAL_DIR = dir;
  t.after(() => {
    if (previous === undefined) delete process.env.LOCAL_SOCIAL_DIR;
    else process.env.LOCAL_SOCIAL_DIR = previous;
    fs.rmSync(dir, { recursive: true, force: true });
  });
  return dir;
}

test("publishing lock excludes another process and releases only its own directory", t => {
  const dir = setup(t);
  const release = history.acquireLock();
  assert.throws(() => history.acquireLock(), /another run may be active/);
  const child = require("node:child_process").spawnSync(process.execPath, ["-e",
    "try { require('./history').acquireLock(); process.exit(9); } catch { process.exit(0); }"],
  { cwd: path.join(__dirname, ".."), env: process.env });
  assert.equal(child.status, 0);
  release();
  assert.equal(fs.existsSync(path.join(dir, ".publisher-lock")), false);
  history.acquireLock()();
});

test("a replaced owner or an orphaned lock is held for manual reconciliation", t => {
  const dir = setup(t);
  const release = history.acquireLock();
  fs.writeFileSync(path.join(dir, ".publisher-lock", "owner"), "another-owner");
  assert.throws(release, /ownership changed/);
  assert.throws(() => history.acquireLock(), /another run may be active/);
  assert.equal(fs.readFileSync(path.join(dir, ".publisher-lock", "owner"), "utf8"), "another-owner");
});

test("missing history is new storage, but empty or unreadable history stops publication", t => {
  const dir = setup(t), file = path.join(dir, "history.json");
  assert.deepEqual(history.load({ strict: true }), []);
  fs.writeFileSync(file, "");
  assert.throws(() => history.load({ strict: true }), /refusing to publish/);
  fs.unlinkSync(file); fs.mkdirSync(file);
  assert.throws(() => history.load({ strict: true }), /refusing to publish/);
});
