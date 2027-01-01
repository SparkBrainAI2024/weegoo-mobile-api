# Ride Hailing Mobile API - Production Deployment

## Production Checklist

### Environment Variables (copy from .env.example and fill):
- DB_CONNECTION_URL - MongoDB connection string
- JWT_SECRET_KEY - Secret for signing JWTs
- JWT_REFRESH_SECRET - Separate secret for refresh tokens
- GOOGLE_CLIENT_ID - Google OAuth client ID
- GOOGLE_CLIENT_SECRET - Google OAuth client secret
- APPLE_CLIENT_ID - Apple Sign In Services ID
- APPLE_CLIENT_SECRET - Apple Sign In private key/secret
- SENDGRID_API_KEY - SendGrid API key for emails
- SENDGRID_FROM_EMAIL - SendGrid sender email
- SENDGRID_FROM_NAME - SendGrid sender name
- S3_BUCKET_NAME - AWS S3 bucket name
- AWS_ACCESS_KEY_ID - AWS access key ID
- AWS_S3_SECRET_KEY - AWS S3 secret access key
- AWS_REGION - AWS region (e.g., us-east-1)
### Dependencies - Production Required Packages:

Core NestJS:
- @nestjs/core, @nestjs/common, @nestjs/config
- @nestjs/cli (for build/deploy tooling)
- @nestjs/platform-express
- @nestjs/schedule (cron jobs)
- @nestjs/throttler (rate limiting)
- @nestjs/apollo, @apollo/server, @as-integrations/express5
- @nestjs/graphql, @nestjs/mongoose

Database & ODM:
- mongoose
- @nestjs/mongoose

### Docker Deployment

Available Dockerfiles:
- `Dockerfile.driver` - for driver-api
- `Dockerfile.cron` - for cron job

Build all apps: `npm run build`
Production start: `node dist/apps/{app}/main.js`
or use the provided start: scripts.

Docker example:
```bash
docker build -t ride-hailing/api -f Dockerfile.driver .
docker run -d -p 3000:3000 -e NODE_ENV=production ride-hailing/api
```
### Database (MongoDB)

- Deploy MongoDB (Atlas or self-hosted)
- Set DB_CONNECTION_URL in .env
- Configure mongoose connection with proper pool settings
- Enable regular backups
- Monitor connection counts and performance
Auth & Security:
- @nestjs/passport, passport, jsonwebtoken, bcryptjs
- helmet (HTTP security headers)
- @nestjs/throttler

AWS & Cloud:
- @aws-sdk/client-s3, @aws-sdk/s3-request-presigner
- @sendgrid/mail
### External Services Configuration

AWS S3:
- Create bucket for file uploads
- Configure bucket policies
- Set up CloudFront CDN
- Test presigned URL generation

SendGrid:
- Verify API key
- Configure sender domain
- Test transactional emails

Google OAuth:
- Create Cloud Console project
### Security Hardening

- Generate strong, unique JWT secrets (min 32 chars)
- Set appropriate token expiration (ACCESS_TOKEN_LIFE, REFRESH_TOKEN_LIFE)
- Enable Helmet middleware (already in dependencies)
- Configure NestJS throttler for rate limiting
- Restrict CORS to production domain only
- Enable HTTPS/SSL for PRODUCTION_URL
- Set up security headers via Helmet configuration
- Set up OAuth 2.0 credentials
- Configure authorized redirect URIs

Apple Sign In:
- Configure Apple Developer account
- Generate Services ID and private key
### Build & Compilation

```bash
npm install            # Install exact versions (npm ci or npm install)
npm run build          # Builds all apps: api, admin-api, driver-api, ride-matchmaking, cron

# Verify builds:
ls dist/apps/api/main.js
ls dist/apps/admin-api/main.js
ls dist/apps/driver-api/main.js
ls dist/apps/ride-matchmaking/main.js
ls dist/apps/cron/main.js
```

Ably (Real-time):
### Process Management

Production runtime options:

```bash
# Using npm start scripts (development/production):
npm run start:api:prod      # node dist/apps/api/main.js
npm run start:admin-api:prod
npm run start:driver-api:prod
npm run start:cron:prod     # node dist/apps/cron/main.js
npm run start:ride-matchmaking:prod

# Using PM2 (recommended for production):
pm2 start dist/apps/api/main.js --name "ride-hailing-api"
pm2 start dist/apps/admin-api/main.js --name "ride-hailing-admin"
### Monitoring & Logging

- Set up application monitoring (Prometheus, Datadog, New Relic)
- Configure error tracking (Sentry, Bugsnag)
- Set up log aggregation (ELK Stack, Papertrail, Winston transports)
- Monitor MongoDB metrics (connections, operation timeouts, disk usage)
- Set up alerting for:
  - High memory/CPU usage
  - Database connection pool exhaustion
  - Failed authentication spikes
  - Email/SMS sending failures
  - S3 upload errors
  - Payment gateway errors

Health check endpoints available on all apps for monitoring integration.
### Domain-Specific Production Checks

**Ride Matchmaking:**
- Verify Ably real-time connectivity and channel presence
- Test WebSocket/SSE connectivity in production network
- Monitor matchmaking job performance and latency

**Cron Jobs:**
- Verify all scheduled tasks execute on time
- Test email/SMS notification jobs successfully
- Check database cleanup and maintenance jobs
- Monitor job success/failure rates and durations

**Payment Processing:**
- Test all payment gateways (eSewa, etc.) in production mode
- Verify callback URLs work correctly with HTTPS
- Check idempotency of payment operations
- Monitor transaction success rates

**Email Delivery:**
### Verification Checklist (Post-Deployment)

- [ ] All three apps (api, admin-api, driver-api) start successfully
- [ ] GraphQL endpoint responds at /graphql
- [ ] Health check endpoint returns OK
- [ ] Authentication flows work (local, Google, Apple Sign In)
- [ ] Email sending works (welcome, OTP, password reset)
- [ ] S3 file uploads and presigned URLs work correctly
- [ ] Payment callbacks receive and process without errors
- [ ] Cron jobs execute on their scheduled timeline
- [ ] OAuth redirect URIs complete flow without errors
- [ ] API rate limiting functions properly under load
- [ ] CORS restrictions only allow production origins
- [ ] SSL/HTTPS works for PRODUCTION_URL
- [ ] Ably real-time connections established for matchmaking
### Production Port Configuration

| Application | Default Port | Environment Variable |
|-------------|--------------|---------------------|
| API (Passenger) | 3000 | PORT / API_PORT |
| Admin API | 3001 | ADMIN_API_PORT |
| Driver API | 3002 | DRIVER_API_PORT |
| Ride Matchmaking | Configurable | - |
| Cron | Configurable | - |

Ports can be overridden via respective .env files.

### Quick Production Start Script

```bash
#!/bin/bash
# Production deployment script

echo "=== Production Deployment Script ==="

# 1. Install dependencies
echo "Installing dependencies..."
npm install

# 2. Setup environment files
echo "Setting up environment files..."
cp apps/api/.env.example apps/api/.env
cp apps/admin-api/.env.example apps/admin-api/.env
cp apps/driver-api/.env.example apps/driver-api/.env

echo "Edit .env files with production values before continuing..."
read -p "Press Enter after configuring .env files..."

# 3. Build all apps
echo "Building all applications..."
npm run build

# 4. Verify builds
echo "Verifying builds..."
for app in api admin-api driver-api ride-matchmaking cron; do
  if [ -f "dist/apps/$app/main.js" ]; then
    echo "✓ $app built successfully"
  else
    echo "✗ $app build failed - missing dist/apps/$app/main.js"
    exit 1
  fi
done

# 5. Start services (example with PM2)
echo "Starting services with PM2..."
pm2 start dist/apps/api/main.js --name "ride-hailing-api"
pm2 start dist/apps/admin-api/main.js --name "ride-hailing-admin"
pm2 start dist/apps/driver-api/main.js --name "ride-hailing-driver"
pm2 start dist/apps/cron/main.js --name "ride-hailing-cron"
pm2 start dist/apps/ride-matchmaking/main.js --name "ride-hailing-matchmaking"

# 6. Save PM2 state and set startup
pm2 startup
pm2 save

# 7. Check status
echo "Service status:"
pm2 list

echo "=== Deployment Complete ==="
echo "Access your API at: https://your-production-url.com/graphql"
echo "View logs: pm2 logs <app-name>"
```

### Rollback Plan

- [ ] Document previous version configuration
- [ ] Keep database backup before any migration
- [ ] Test rollback procedure in staging environment first
- [ ] Keep previous Docker images tagged and accessible
- [ ] Document database migration scripts and reversal steps
- [ ] Have DNS rollback procedure ready (if changing domains)
- [ ] Keep previous .env configuration documented
- [ ] Maintain read-only snapshot of production database
- Send test emails to verify deliverability
- Check spam folder placement rates
- Monitor email sending success/failure
- Verify templating renders correctly

**Authentication:**
- Test all auth flows (local, Google OAuth, Apple Sign In)
- Verify token refresh flow works under load
- Check session management and logout functionality
- Test OTP verification flows (email and SMS)
pm2 start dist/apps/driver-api/main.js --name "ride-hailing-driver"
pm2 start dist/apps/cron/main.js --name "ride-hailing-cron"
pm2 start dist/apps/ride-matchmaking/main.js --name "ride-hailing-matchmaking"

# Set up PM2 for auto-restart on crash and system reboot
pm2 startup
pm2 save
```

Configure:
- Auto-restart policies
- Log rotation
- Memory limits
- Monitoring integration
- Create Ably app
- Set up API keys for channels

SMS (Sparrow):
- Register and purchase credits
- Configure sender identity

Payment (eSewa):
- Set up test/live credentials
- Configure callback URLs

Real-time & Utilities:
- ably (real-time messaging)
- express, compression
- class-transformer, class-validator
- dayjs, nanoid, moment-timezone

Other:
- firebase-admin
- graphql, graphql-scalars
- handlebars (email templates)

Dev (needed for build):
- typescript, @nestjs/cli, @swc/core, ts-node, jest
- AWS_S3_UPLOAD_PREFIX - Upload path prefix (e.g., uploads/)
- PRODUCTION_URL - Public production URL (e.g., https://your-domain.com)
- APP_ENV - Should be "production"
- NODE_ENV - Should be "production"
- GOOGLE_MAP_API_KEY - Google Maps API key
- SUPPORT_EMAIL - Support email address
- SUPPORT_EMAIL_AUTH - SMTP password or app token
- SPARROW_SMS_TOKEN - Sparrow SMS API token
- SPARROW_SMS_IDENTITY - SMS sender identity/brand name

### Build & Run:
```bash
npm install
npm run build           # Builds all apps
npm run start:api:prod  # Run API in production
# Or use Docker with Dockerfile.driver or Dockerfile.cron
```