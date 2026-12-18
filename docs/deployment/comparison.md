# Deployment Comparison (One-Page Summary)

This page compares PayLink's **local Docker Compose deployment** against two cloud options for running the 7-container stack (API, Worker, PostgreSQL 17, RabbitMQ, and mock billers/external gateways) on cost, scaling, and operational risk.

## Side-by-Side Comparison

| Dimension | 1. Local Docker Compose (Team Laptop) | 2. Single Cloud Virtual Machine | 3. Managed Container Service + Managed Data |
| --- | --- | --- | --- |
| **Reference stack** | Docker Compose on a team laptop + GitHub self-hosted runner | AWS EC2 `t3.medium` (2 vCPU, 4 GB RAM) + 50 GB gp3 EBS running Docker Compose | AWS ECS Fargate (2× 0.5 vCPU / 1 GB tasks for API & Worker) + RDS PostgreSQL (`db.t4g.small`) + Amazon MQ RabbitMQ (`mq.t3.micro`) |
| **Estimated monthly cost** | **\$0 / month** (existing student hardware + electricity) | **~\$35–\$45 / month** (EC2 `t3.medium` ~\$30.37/mo on-demand + 50 GB gp3 ~\$4.00/mo + modest egress) | **~\$95–\$130 / month** (Fargate ~\$35/mo + RDS `db.t4g.small` ~\$28/mo + Amazon MQ `mq.t3.micro` ~\$18/mo + ALB ~\$18/mo + storage) |
| **Scaling** | Vertical only (single laptop); cannot survive laptop sleep or network changes | Vertical resize (brief downtime) or manual multi-VM setup; single-host ceiling | Independent horizontal autoscaling of API and Worker tasks; read replicas and Multi-AZ available for RDS |
| **Availability & durability** | Single point of failure; power/network outage stops API and worker; manual local backups | Single AZ/host unless paired with managed DB; automated EBS snapshots possible | Multi-AZ failover, automated daily RDS backups + point-in-time recovery, managed OS patching |
| **Operational risk** | High for real money: no HA, laptop theft/loss risks ledger volume, exposed to local OS restarts | Medium: team manages OS security patches, Docker daemon, TLS certs, PostgreSQL backups, and RabbitMQ uptime | Low: cloud provider manages host OS, DB backups, broker patching, and rolling zero-downtime deployments |
| **Setup & maintenance effort** | Lowest (already working with `docker compose up` and `scripts/deploy.sh`) | Low–Moderate (familiar Compose workflow on one Linux VM + reverse proxy/TLS) | Highest (IAM, VPC/subnets, ECS task definitions, ALB health checks, secrets manager) |

*Pricing sources (on-demand `us-east-1`, checked December 2026): [AWS EC2 Pricing](https://aws.amazon.com/ec2/pricing/on-demand/), [AWS Fargate Pricing](https://aws.amazon.com/fargate/pricing/), [Amazon RDS for PostgreSQL Pricing](https://aws.amazon.com/rds/postgresql/pricing/), and [Amazon MQ Pricing](https://aws.amazon.com/amazon-mq/pricing/).*

## Recommendation

- **For coursework & demos (now):** Keep **Local Docker Compose** — zero cost, reproducible in two commands, and full CI verification with commit-tagged rollback.
- **For an early pilot (low budget):** Move to a **Cloud VM** paired with automated off-host PostgreSQL backups (or a small managed RDS instance) to remove laptop uptime risk while keeping monthly cost under \$50.
- **For production bill payments (real EGP):** Choose **Managed Container Service + Managed PostgreSQL/RabbitMQ** so API and Worker scale independently, financial ledger data has Multi-AZ durability and point-in-time recovery, and rolling deployments use `/health/ready` with automated rollback.
