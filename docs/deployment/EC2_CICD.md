# EC2 CI/CD Setup

The workflow in `.github/workflows/deploy.yml` runs CI and deploys to the existing EC2 instance after every push to `main`. Complete this one-time setup before the first workflow run.

## Assumptions

- EC2 uses Ubuntu and the deployment account is `ubuntu`.
- The repository is already cloned at `/home/ubuntu/Platinum-Homes` and `git fetch origin main` works without a prompt.
- The backend virtual environment is `/home/ubuntu/Platinum-Homes/backend/venv`.
- The FastAPI systemd unit is named `platinumhomes` and listens on `127.0.0.1:8000`.
- Nginx serves `/var/www/platinumhomes`.
- `backend/.env` exists only on EC2 and contains the Neon `DATABASE_URL`, `SECRET_KEY`, and production `FRONTEND_URL`.
- `frontend/.env` exists only on EC2 and contains the browser-visible production API origin, such as `VITE_API_URL=https://platinumhomes.example`.

If your deployment uses different names or paths, update the variables near the start of the remote script in `.github/workflows/deploy.yml` before enabling it.

## 1. Install required EC2 packages

Connect to EC2 and confirm the deployment tools are available:

```bash
sudo apt-get update
sudo apt-get install -y git curl rsync
git --version
node --version
npm --version
python3 --version
```

The existing backend virtual environment must contain Alembic, and Node.js must be able to build the Vite frontend.

Use Node.js 20 on EC2 to match CI. If Node.js 20 is not already installed, install it with your preferred Ubuntu Node.js package source before continuing.

Create the production frontend configuration on EC2. Use the public HTTPS origin that Nginx serves and do not add a trailing slash:

```bash
cd /home/ubuntu/Platinum-Homes/frontend
nano .env
```

```env
VITE_API_URL=https://YOUR_DOMAIN_OR_EC2_HOST
```

This value is embedded in the public browser bundle and is not a secret. When Nginx proxies `/api` on the same domain, use the website's own origin. Without this file, the application's fallback points browsers to `localhost:8000`, which is not valid in production.
The workflow explicitly rejects `localhost` and `127.0.0.1` as production API origins.

## 2. Create a dedicated deployment key

Run this on your local computer. Use a dedicated filename so you do not overwrite your normal SSH key:

```bash
ssh-keygen -t ed25519 -f "$HOME/.ssh/platinum_github_actions" -C "github-actions-platinum-homes"
```

Do not set a passphrase because GitHub Actions cannot answer an interactive prompt.

Install only the public key on EC2:

```bash
ssh-copy-id -i "$HOME/.ssh/platinum_github_actions.pub" ubuntu@YOUR_EC2_IP
```

If `ssh-copy-id` is unavailable, copy the output of this command:

```bash
cat "$HOME/.ssh/platinum_github_actions.pub"
```

Append it to `/home/ubuntu/.ssh/authorized_keys` on EC2, then enforce permissions:

```bash
chmod 700 "$HOME/.ssh"
chmod 600 "$HOME/.ssh/authorized_keys"
```

Test the dedicated key before continuing:

```bash
ssh -i "$HOME/.ssh/platinum_github_actions" ubuntu@YOUR_EC2_IP 'echo SSH_OK'
```

Expected output: `SSH_OK`.

## 3. Pin the EC2 SSH host key

From your local computer, collect the public host keys:

```bash
ssh-keyscan -H YOUR_EC2_IP > /tmp/platinum_ec2_known_hosts
ssh-keygen -lf /tmp/platinum_ec2_known_hosts
```

On EC2, display the actual host-key fingerprints:

```bash
for key in /etc/ssh/ssh_host_*_key.pub; do sudo ssh-keygen -lf "$key"; done
```

Confirm at least one fingerprint from the local scan exactly matches EC2. Copy the complete contents—not only the fingerprint—for the GitHub secret:

```bash
cat /tmp/platinum_ec2_known_hosts
```

## 4. Configure least-privilege deployment permissions

Make the deploy user the owner of the Nginx web root so the workflow does not need passwordless `rm` or `cp`:

```bash
sudo install -d -o ubuntu -g www-data -m 775 /var/www/platinumhomes
sudo chown -R ubuntu:www-data /var/www/platinumhomes
```

Confirm the absolute path of `systemctl`:

```bash
command -v systemctl
```

On Ubuntu it is normally `/usr/bin/systemctl`. Create the restricted sudoers rule with `sudo visudo -f /etc/sudoers.d/platinumhomes-deploy`:

```text
ubuntu ALL=(root) NOPASSWD: /usr/bin/systemctl restart platinumhomes
```

Validate it on EC2:

```bash
sudo visudo -cf /etc/sudoers.d/platinumhomes-deploy
sudo -n /usr/bin/systemctl restart platinumhomes
curl --fail http://127.0.0.1:8000/health
```

## 5. Add GitHub Actions secrets

Open the repository and go to **Settings → Secrets and variables → Actions → New repository secret**. Add:

| Secret | Value |
| --- | --- |
| `EC2_HOST` | The EC2 public IP or DNS name |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | Complete contents of `~/.ssh/platinum_github_actions`, including the BEGIN/END lines |
| `EC2_KNOWN_HOSTS` | Complete contents of `/tmp/platinum_ec2_known_hosts` |

Do not add `backend/.env`, the Neon URL, or the JWT secret to GitHub. Those remain on EC2.

The workflow uses the GitHub `production` environment. Optionally create it under **Settings → Environments → New environment**, then add branch protection or required reviewers. Repository-level secrets work without duplicating them in that environment.

## 6. Trigger and inspect the first deployment

Open **Actions → CI/CD - Deploy Platinum Homes to EC2 → Run workflow**, select `main`, and run it. Future pushes to `main` trigger it automatically.

The workflow performs:

1. Frontend dependency installation, test, and production build on GitHub.
2. Backend dependency installation and Python compilation on GitHub.
3. A strict-host-key SSH connection to EC2.
4. A fast-forward-only update of the EC2 checkout.
5. Verification that the server can fast-forward to the exact commit that passed CI; a later untested `main` commit is never substituted.
6. Backend dependency installation only when the successful requirements hash marker differs.
7. Validation of `frontend/.env` and a fresh frontend production build on EC2.
8. Alembic migrations against Neon after all builds succeed.
9. FastAPI restart and health verification.
10. Synchronization of `frontend/dist/` into the Nginx web root only after the backend is healthy.

The workflow intentionally stops instead of resetting divergent EC2 code. Database migrations must remain backward-compatible because a single-instance deployment cannot atomically roll back a Neon schema change. The frontend is copied only after the backend health check, but `rsync` into a live Nginx directory is not a fully atomic release mechanism; use versioned release directories and a symlink swap if you later require zero-downtime frontend releases.

## Troubleshooting

Check the service and Nginx on EC2:

```bash
sudo systemctl status platinumhomes --no-pager
sudo journalctl -u platinumhomes -n 100 --no-pager
sudo nginx -t
curl --fail http://127.0.0.1:8000/health
```

If `git fetch` asks for credentials, configure the EC2 checkout with a read-only GitHub deploy key or make sure the public HTTPS remote is reachable without authentication.

If deployment reports a non-fast-forward update, do not reset the server automatically. Inspect and preserve any uncommitted server changes, then restore the EC2 checkout to a clean deployment state manually.
