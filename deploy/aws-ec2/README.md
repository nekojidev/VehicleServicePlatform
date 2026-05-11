# AWS EC2 Deployment

This guide deploys the full app on one Ubuntu EC2 instance with Docker Compose:

- React frontend served by nginx on port 80
- user-service on the private Docker network
- vehicle-service on the private Docker network
- MongoDB on a private Docker volume
- RabbitMQ on a private Docker volume

## 1. Create the EC2 Instance

Recommended starting point:

- AMI: Ubuntu Server LTS
- Instance type: `t3.small` or larger
- Storage: at least 20 GB gp3
- Security group inbound rules:
  - `22/tcp` from your IP only
  - `80/tcp` from `0.0.0.0/0`
  - `443/tcp` from `0.0.0.0/0` if you add HTTPS

Do not expose MongoDB `27017`, RabbitMQ AMQP `5672`, or RabbitMQ management `15672` to the internet.

## 2. Install Docker

SSH into the instance, then install Docker and the Compose plugin:

```sh
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker "$USER"
```

Log out and back in so the Docker group change takes effect.

## 3. Copy the App

Clone the repository on the EC2 instance:

```sh
git clone <your-repository-url> VehicleServicePlatform
cd VehicleServicePlatform
```

Or upload the project folder with `scp` if the code is not in a remote repository yet.

## 4. Configure Environment

Create the production environment file:

```sh
cp env.example .env
nano .env
```

Change at least these values before running the app:

- `RABBITMQ_DEFAULT_USER`
- `RABBITMQ_DEFAULT_PASS`
- `RABBITMQ_URL`

Keep `RABBITMQ_URL` aligned with the RabbitMQ username and password:

```sh
RABBITMQ_DEFAULT_USER=vehicle_platform
RABBITMQ_DEFAULT_PASS=your-strong-password
RABBITMQ_URL=amqp://vehicle_platform:your-strong-password@rabbitmq:5672
```

## 5. Build and Start

Build and run the production stack:

```sh
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

Check container status:

```sh
docker compose -f docker-compose.prod.yml --env-file .env ps
```

View logs:

```sh
docker compose -f docker-compose.prod.yml --env-file .env logs -f
```

## 6. Verify

Open the EC2 public DNS or public IP in a browser:

```text
http://<ec2-public-dns>
```

Verify backend health through the frontend nginx proxy:

```sh
curl http://localhost/api/users/health
curl http://localhost/api/vehicles/health
```

If the frontend loads but data requests fail, inspect nginx and service logs:

```sh
docker compose -f docker-compose.prod.yml --env-file .env logs frontend user-service vehicle-service
```

## 7. Stop or Update

Stop the stack:

```sh
docker compose -f docker-compose.prod.yml --env-file .env down
```

Update after pulling new code:

```sh
git pull
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

MongoDB and RabbitMQ data persist in Docker volumes unless you explicitly remove volumes.

## 8. CI/CD With GitHub Actions

The repository includes `.github/workflows/ci-cd.yml`.

The workflow runs validation on pull requests and pushes:

- installs dependencies with Bun
- builds the frontend
- typechecks both backend services
- validates `docker-compose.prod.yml`
- builds the production Docker images

On pushes to `main`, the workflow deploys to EC2 over SSH after validation succeeds.

### Required GitHub Secrets

In GitHub, go to:

```text
Repository Settings -> Secrets and variables -> Actions -> New repository secret
```

Create these secrets:

```text
EC2_HOST
EC2_USER
EC2_SSH_KEY
EC2_APP_DIR
RABBITMQ_DEFAULT_USER
RABBITMQ_DEFAULT_PASS
```

Recommended values:

```text
EC2_HOST=<your-ec2-public-ip-or-dns>
EC2_USER=ubuntu
EC2_APP_DIR=/home/ubuntu/VehicleServicePlatform
RABBITMQ_DEFAULT_USER=vehicle_platform
RABBITMQ_DEFAULT_PASS=<your-strong-password>
```

`EC2_SSH_KEY` must contain the full private key text from your downloaded `.pem` file, including:

```text
-----BEGIN RSA PRIVATE KEY-----
...
-----END RSA PRIVATE KEY-----
```

or:

```text
-----BEGIN OPENSSH PRIVATE KEY-----
...
-----END OPENSSH PRIVATE KEY-----
```

If your SSH port is not `22`, add this optional secret:

```text
EC2_SSH_PORT
```

### Prepare EC2 For CI/CD

The GitHub Action expects the repo to already exist on the EC2 instance:

```sh
cd /home/ubuntu
git clone https://github.com/nekojidev/VehicleServicePlatform.git
cd VehicleServicePlatform
```

If the repository is private, configure deploy access on the EC2 instance before enabling CI/CD. The simplest options are:

- use a GitHub deploy key on the EC2 instance
- clone over HTTPS with a GitHub token
- make the repository public if this is only a learning project

After setup, every push to `main` will run:

```sh
git fetch origin main
git reset --hard origin/main
docker compose -f docker-compose.prod.yml --env-file .env up -d --build
```

## Next Production Hardening

- Add HTTPS with a domain and either nginx plus Let's Encrypt or an AWS load balancer with ACM.
- Move secrets to AWS SSM Parameter Store or Secrets Manager.
- Move MongoDB to MongoDB Atlas or Amazon DocumentDB.
- Move RabbitMQ to Amazon MQ.
- Build and push images through CI instead of building directly on the EC2 instance.
