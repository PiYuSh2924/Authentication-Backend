import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import User from "../models/User.js";
import { registerUser, loginUser } from "../controllers/auth-controllers.js";

process.env.JWT_SECRET_KEY = "test-secret";

function mockRes() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
  };
}

let origFindOne, origSave, origConsoleLog;
beforeEach(() => {
  origFindOne = User.findOne;
  origSave = User.prototype.save;
  origConsoleLog = console.log;
});
function restore() {
  User.findOne = origFindOne;
  User.prototype.save = origSave;
  console.log = origConsoleLog;
}

test("register response does not include the password hash", async () => {
  User.findOne = async () => null;
  User.prototype.save = async function () { return this; };
  const res = mockRes();
  await registerUser(
    { body: { username: "alice", email: "a@example.com", password: "s3cret-pass" } },
    res
  );
  restore();
  assert.equal(res.statusCode, 200);
  const serialized = JSON.parse(JSON.stringify(res.body));
  assert.equal(serialized.data.username, "alice");
  assert.equal("password" in serialized.data, false, "password hash leaked in response");
});

test("register returns success:false when something throws", async () => {
  User.findOne = async () => { throw new Error("db down"); };
  console.log = () => {};
  const res = mockRes();
  await registerUser({ body: { username: "a", email: "a@b.c", password: "x" } }, res);
  restore();
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.success, false);
});

test("login returns success:false when something throws", async () => {
  User.findOne = async () => { throw new Error("db down"); };
  console.log = () => {};
  const res = mockRes();
  await loginUser({ body: { username: "a", password: "x" } }, res);
  restore();
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.success, false);
});
