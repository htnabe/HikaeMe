import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const hook = resolve(".husky/pre-commit");

describe("pre-commit dependency synchronization", () => {
  let directory;
  let env;

  const git = (...args) => execFileSync("git", args, { cwd: directory, env, encoding: "utf8" });
  const write = (path, content) => writeFileSync(join(directory, path), content);
  const runHook = () => spawnSync("sh", [hook], { cwd: directory, env, encoding: "utf8" });

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "hikaeme-pre-commit-"));
    mkdirSync(join(directory, "bin"));
    mkdirSync(join(directory, "exampleSite/packages/hugoautogen"), { recursive: true });
    write(
      "bin/npm",
      `#!/bin/sh
echo "$*" >> npm-calls
if [ "$2" = "sync:example-deps" ]; then
  [ "$FAIL_SYNC" = "1" ] && exit 1
  echo synced > exampleSite/package-lock.json
  echo synced > exampleSite/packages/hugoautogen/package.json
  echo synced > exampleSite/packages/hugoautogen/hugo_packagemeta.json
fi
[ "$2" = "check:example-deps" ] && [ "$FAIL_CHECK" = "1" ] && exit 1
exit 0
`
    );
    write("bin/npx", "#!/bin/sh\nexit 0\n");
    chmodSync(join(directory, "bin/npm"), 0o755);
    chmodSync(join(directory, "bin/npx"), 0o755);
    env = { ...process.env, PATH: `${join(directory, "bin")}:${process.env.PATH}`, HUSKY: "0" };
    git("init", "-q");
    for (const path of [
      "package.json",
      "package-lock.json",
      "exampleSite/package.json",
      "exampleSite/package-lock.json",
      "exampleSite/packages/hugoautogen/package.json",
      "exampleSite/packages/hugoautogen/hugo_packagemeta.json",
    ]) {
      write(path, "original\n");
      git("add", path);
    }
    git("-c", "user.name=Test", "-c", "user.email=test@example.com", "commit", "-qm", "initial");
  });

  afterEach(() => rmSync(directory, { recursive: true, force: true }));

  it("synchronizes and stages generated files when root dependencies are staged", () => {
    write("package.json", "updated\n");
    git("add", "package.json");
    expect(runHook().status).toBe(0);
    expect(readFileSync(join(directory, "npm-calls"), "utf8")).toBe(
      "run sync:example-deps\nrun check:example-deps\n"
    );
    expect(git("diff", "--cached", "--name-only")).toContain("exampleSite/package-lock.json");
    expect(git("diff", "--cached", "--name-only")).toContain(
      "exampleSite/packages/hugoautogen/package.json"
    );
    expect(git("diff", "--cached", "--name-only")).toContain(
      "exampleSite/packages/hugoautogen/hugo_packagemeta.json"
    );
  });

  it("does not synchronize unrelated commits", () => {
    write("other.txt", "updated\n");
    git("add", "other.txt");
    expect(runHook().status).toBe(0);
    expect(git("diff", "--cached", "--name-only")).toBe("other.txt\n");
  });

  it("rejects unstaged dependency changes without overwriting them", () => {
    write("package.json", "staged\n");
    git("add", "package.json");
    write("package.json", "unstaged\n");
    expect(runHook().status).not.toBe(0);
    expect(readFileSync(join(directory, "package.json"), "utf8")).toBe("unstaged\n");
  });

  it("rejects unstaged generated files before synchronizing", () => {
    write("package-lock.json", "updated\n");
    git("add", "package-lock.json");
    write("exampleSite/package-lock.json", "unstaged\n");
    expect(runHook().status).not.toBe(0);
    expect(readFileSync(join(directory, "exampleSite/package-lock.json"), "utf8")).toBe(
      "unstaged\n"
    );
  });

  it("stops when synchronization fails", () => {
    write("package-lock.json", "updated\n");
    git("add", "package-lock.json");
    env.FAIL_SYNC = "1";
    expect(runHook().status).not.toBe(0);
    expect(git("diff", "--cached", "--name-only")).toBe("package-lock.json\n");
  });

  it("stops without staging generated files when metadata validation fails", () => {
    write("package-lock.json", "updated\n");
    git("add", "package-lock.json");
    env.FAIL_CHECK = "1";
    expect(runHook().status).not.toBe(0);
    expect(git("diff", "--cached", "--name-only")).toBe("package-lock.json\n");
  });
});
