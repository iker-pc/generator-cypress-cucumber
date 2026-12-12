# 🧪 Local End-to-End Testing Guide

This guide walks through scaffolding a project with `generator-cypress-cucumber` and running the generated **Cypress + Cucumber** test suite locally against temporary **Consul** and **MySQL** Docker containers.

---

## 📋 Prerequisites

Before starting, make sure you have:

- **Node.js** `22.x`, `24.x`, or `>= 26.x` (required by Cypress 16) and **npm**
- **Docker**
  - On Windows/macOS, install **Docker Desktop** (on Windows, keep the **WSL 2** backend enabled) and wait until Docker Engine is running.
- **A supported browser** installed locally (e.g., **Chrome** or **Edge** — recommended in Cypress 16)
- **Yeoman (`yo`)** installed globally (`npm install -g yo`), or use `npm run generate` / `npx yo cypress-cucumber` from the repository root

---

## 🚀 Step-by-Step Guide

### 1. Start Local Consul and MySQL Containers

#### Consul (dev mode)

Start a local Consul container in development mode (keep `"0.0.0.0"` quoted so PowerShell does not split the argument):

```bash
docker run -d --name consul-test -p 8500:8500 hashicorp/consul:latest agent -dev -client "0.0.0.0"
```

Wait 2–3 seconds and create the example KV entry expected by `cypress/e2e/consul/consul.cy.ts` (`general/example`):

```bash
docker exec consul-test consul kv put general/example "hello-consul"
```

Expected output: `Success! Data written to: general/example`.

#### MySQL 8

Start a local MySQL 8 container with `mysql_native_password` enabled (so non-TLS local test connections work without `caching_sha2_password` RSA key errors):

```bash
docker run -d --name mysql-test -p 3306:3306 -e MYSQL_ROOT_PASSWORD=testpass -e MYSQL_DATABASE=test_db mysql:8 --mysql-native-password=ON
```

Wait ~10–15 seconds for MySQL to finish initializing, then switch the `root` user authentication plugin to `mysql_native_password`:

```bash
docker exec mysql-test mysql -uroot -ptestpass -e "ALTER USER 'root'@'%' IDENTIFIED WITH mysql_native_password BY 'testpass'; FLUSH PRIVILEGES;"
```

*(The generated `mysql.cy.ts` example runs `SELECT 1 AS result`, so you do not need to create any tables.)*

Verify both containers are running:

```bash
docker ps
```

---

### 2. Build and Link the Local Generator *(for local development)*

If you are testing a local clone or branch of `generator-cypress-cucumber`, run from the repository root:

```bash
npm run build
npm link
```

*(If you are testing the published npm package instead, skip this step and install globally via `npm install -g yo generator-cypress-cucumber`.)*

---

### 3. Generate the Test Project

Run the generator from the repository root (or any empty directory if using the published package):

```bash
yo cypress-cucumber
```

*(Or `npm run generate` inside the repository.)*

Answer the prompts with the following values:

| Prompt | Suggested Value |
| --- | --- |
| **Project name** | `mysql-consul-test` |
| **Add description?** | `No` |
| **Base URL (prod)** | `https://example.com` *(or your target URL)* |
| **Add Consul connection?** | `Yes` |
| → Consul host | `127.0.0.1` |
| → Consul port | `8500` *(default)* |
| → Consul token | `dev-token` *(see note below)* |
| **Add MySQL connection?** | `Yes` |
| → MySQL host | `127.0.0.1` |
| → MySQL port | `3306` *(default)* |
| → MySQL username | `root` |
| → MySQL password | `testpass` |
| → MySQL database | `test_db` |
| **Add dev environment?** | `No` |
| **Add pre environment?** | `No` |

> **Note on `CONSUL_TOKEN`:** Even though Consul in `-dev` mode does not enforce ACL tokens, `cypress.config.common.ts` validates at startup that `CONSUL_TOKEN` is non-empty. Any placeholder value such as `dev-token` works.

Yeoman will scaffold the project into `projects/` and run `npm install` automatically.

---

### 4. Run the Generated Cypress Tests

Open Cypress interactively:

```bash
cd projects
npm run cy:open
```

Select **E2E Testing**, choose **Chrome** or **Edge**, and run the three generated feature files:

- `test.auto.feature` — visits `BASE_URL` using `Cypress.expose("baseUrl")`
- `consul.auto.feature` — reads `general/example` via `cy.task('getValueFromConsul', ...)`
- `mysql.auto.feature` — executes `SELECT 1 AS result` via `cy.task('queryDb', ...)`

Or run all specs headlessly from the terminal:

```bash
cd projects
npx cypress run --browser chrome --config-file cypress.config.prod.ts
```

---

### 5. Clean Up

Once you finish testing, remove the temporary Docker containers and clean the generated `projects/` output:

```bash
docker rm -f consul-test mysql-test
cd ..
npm run clean
```

---

## 🛠️ Troubleshooting

### Cypress binary missing or `Unzipping Cypress` hangs on Windows

Some npm versions skip postinstall scripts (for example due to `allowScripts` or `ignore-scripts`), or `npx cypress install` can hang during ZIP extraction on Windows 11.

1. First try installing normally from `projects/`:
   ```bash
   npx cypress install
   ```
2. If extraction hangs on Windows PowerShell, cancel with `Ctrl+C` and extract the official Cypress binary directly with `curl.exe` + `tar` (replace `16.5.1` with the version installed in `projects/package.json` if different):
   ```powershell
   Remove-Item -Recurse -Force "$env:LOCALAPPDATA\Cypress\Cache\16.5.1" -ErrorAction SilentlyContinue
   New-Item -ItemType Directory -Force "$env:LOCALAPPDATA\Cypress\Cache\16.5.1" | Out-Null
   curl.exe -L "https://download.cypress.io/desktop/16.5.1?platform=win32&arch=x64" -o "$env:TEMP\cypress-16.5.1.zip"
   tar -xf "$env:TEMP\cypress-16.5.1.zip" -C "$env:LOCALAPPDATA\Cypress\Cache\16.5.1"
   npx cypress verify
   ```

### MySQL `caching_sha2_password` / `allowPublicKeyRetrieval` error

If `cy.task('queryDb')` fails with an error about `caching_sha2_password` and `allowPublicKeyRetrieval`, make sure you ran both the `--mysql-native-password=ON` flag and the `ALTER USER` statement from Step 1 (or configure `ssl` / `allowPublicKeyRetrieval` in `projects/mysql/MySqlManager.ts` for your target MySQL server).

### Docker container name already in use

If Docker reports that `/consul-test` or `/mysql-test` is already in use, remove the old containers first and re-run Step 1:

```bash
docker rm -f consul-test mysql-test
```
