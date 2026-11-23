# PayLink

PayLink is a university project for paying electricity, water, mobile, and internet bills from a digital wallet. Phase 1 provides a runnable API skeleton and PostgreSQL environment. Wallets, bill payments, biller integrations, and database access are Phase 2 work.

The backend uses NestJS 12, JavaScript, Node.js 24 LTS, and npm. PostgreSQL 17 runs through Docker Compose. GitHub Actions runs the CI checks. The team will develop the backend as a modular monolith with hexagonal boundaries.

| Team member | Phase 1 responsibility |
| --- | --- |
| Hamza | DevOps |
| Beshoy | Requirements |
| Ahmed Ali | Design and architecture |

## Run with Docker Compose

You need Git, access to the private GitHub repository, and a running Docker Engine with the Compose plugin and Linux container support. On Windows or macOS, Docker Desktop provides these components.

```sh
git clone https://github.com/Ossawy/PayLink_SW_ARCH_Project.git
cd PayLink_SW_ARCH_Project
docker compose up
```

Compose starts PostgreSQL and waits for it to accept connections before starting NestJS. Open [http://localhost:3000/health](http://localhost:3000/health) or run the following from another terminal.

```sh
curl -fsS http://localhost:3000/health
```

Expect HTTP 200 and `{"status":"ok"}`. This checks that the API is responding. Compose checks PostgreSQL readiness separately.

Compose has built-in local defaults. To override them, copy `.env.example` to `.env` and edit the values. On Windows PowerShell use `Copy-Item .env.example .env` and `curl.exe`. The API's host port defaults to `3000` and binds to loopback. PostgreSQL is available to the API as `db:5432` on the Compose network.

Run `docker compose up --build` after changes to the API or Dockerfile. Use Ctrl+C to stop an attached session, then run `docker compose down` to remove the containers and network while retaining the PostgreSQL volume.

## Run and test locally

Install Node.js 24 LTS, version 24.11.0 or newer within the 24.x line. From the repository root, run these commands. The native API and its HTTP test can run without PostgreSQL.

```sh
npm ci
npm run lint
npm run build
npm test
npm start
```

Jest runs a real HTTP request against the NestJS app and checks the health endpoint's status and JSON response.

## Git workflow and CI

Track work in GitHub issues. Create a feature branch from `main` and open a pull request into `main`. Ask a teammate to review it and merge it after the required checks and review pass.

The **CI** workflow runs on all branch and tag pushes, including `phase-1`, and on pull requests into `main`. **Node checks** installs from the npm lockfile, lints, builds, and runs Jest. **Compose smoke test** starts both services from the CI checkout, checks `/health`, and repeats the check after an explicit rebuild.

### Set up branch protection

A repository administrator should apply these settings. GitHub requires Pro, Team, or Enterprise for branch protection on a private repository. [GitHub branch protection documentation](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule)

1. If `main` is missing, open the branch dropdown and select **View all branches → New branch**. Enter `main`, select the team's agreed source branch, and choose **Create new branch**. Then select `main` under **Settings → General → Default branch**.
2. Open **Settings → Branches → Add classic branch protection rule** and set the branch name pattern to `main`.
3. Enable **Require a pull request before merging**, enable **Require approvals**, set the count to **1**, and enable **Dismiss stale pull request approvals when new commits are pushed**.
4. Enable **Require status checks to pass before merging** and **Require branches to be up to date before merging**. After the first successful feature-branch CI run, select **Node checks** and **Compose smoke test** from GitHub Actions. If GitHub has not listed the checks yet, enable the review rule first and add the checks as soon as they appear.
5. Enable **Do not allow bypassing the above settings**, leave force pushes and deletions disabled, and save the rule before merging the first pull request.

Confirm instructor and TA access under **Settings → Collaborators**. After the Phase 1 pull requests are reviewed and merged, place `phase-1` on the exact submission commit, push the tag, and check that both jobs are green under **Actions**.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Docker cannot connect to its daemon | Start Docker Desktop or Docker Engine and run `docker info`. |
| Port 3000 is occupied | Stop the existing listener or set a free `API_PORT` in `.env`, then use that port in the health URL. |
| A service fails to start | Run `docker compose config --quiet`, `docker compose ps`, and `docker compose logs api db`. |
| Database overrides differ from the original settings | The PostgreSQL image applies its initial user, database, and password when the named volume is first initialized. Reuse the original values or ask the team how to migrate the existing database. |
| `npm start` cannot find `dist/main.js` | Run `npm ci` and `npm run build` first. |

See the [AI prompt log](docs/prompt-log.md) for the DevOps development record.
