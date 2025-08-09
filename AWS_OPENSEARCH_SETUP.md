# AWS OpenSearch Setup for Development

This guide will help you set up AWS OpenSearch (Elasticsearch) for faster search functionality without running Docker locally.

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI configured with credentials
- Node.js 18+ and pnpm
- PostgreSQL database (already configured)

## Step 1: Configure AWS Credentials

Make sure your AWS credentials are configured:

```bash
# Check if AWS CLI is configured
aws configure list

# If not configured, run:
aws configure
```

Add these to your `.env` file:

```bash
# AWS Configuration
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
AWS_REGION=eu-central-1  # Swiss region (Zurich)
AWS_ACCOUNT_ID=your_account_id
```

## Step 2: Create OpenSearch Domain

Run the setup script to create an OpenSearch domain:

```bash
# Create the OpenSearch domain
pnpm aws:create-opensearch
```

This will:
- Create a domain named `gazing-head-dev`
- Use `t3.small.search` instance (cost-effective for development)
- Configure single-node cluster
- Set up proper access policies

**Note**: Domain creation takes 10-15 minutes.

## Step 3: Get Domain Endpoint

Once the domain is created, get the endpoint:

```bash
# Get the domain endpoint and credentials
pnpm aws:get-endpoint
```

This will output something like:
```
✅ OpenSearch domain is ready
Endpoint: vpc-gazing-head-dev-xxxxxxxxx.us-east-1.es.amazonaws.com

Add these to your .env file:
ELASTICSEARCH_URL=https://vpc-gazing-head-dev-xxxxxxxxx.us-east-1.es.amazonaws.com
ELASTICSEARCH_USERNAME=admin
ELASTICSEARCH_PASSWORD=your_master_password
```

## Step 4: Get Master Password

1. Go to the AWS OpenSearch Console:
   ```
   https://eu-central-1.console.aws.amazon.com/es/home?region=eu-central-1#opensearch/domains/gazing-head-dev/security
   ```

2. Click on "Master user" in the left sidebar

3. Click "Edit" and set a master password

4. Copy the password and add it to your `.env` file

## Step 5: Initialize Elasticsearch

```bash
# Setup indices and test connection
pnpm elasticsearch:setup

# Configure OpenSearch limits to access all 29,993+ artworks (optional but recommended)
pnpm elasticsearch:configure-limits

# Index all your data
pnpm elasticsearch:index
```

### About max_result_window Configuration

By default, OpenSearch limits pagination to 10,000 results. The `configure-limits` command:
- Increases the `max_result_window` setting from 10,000 to 50,000
- Allows your application to display all artworks without hitting the limit
- Applies to both artworks and artists indices
- Has minimal performance impact for normal usage patterns

## Step 6: Test the Setup

1. Start your development server: `pnpm dev`
2. Navigate to your artworks page
3. Try searching for artworks - you should notice faster response times

## Cost Optimization

### Development Instance

The setup uses `t3.small.search` which costs approximately:
- **~$0.10/hour** (~$70/month if running 24/7)
- **~$0.05/hour** (~$35/month if running 12 hours/day)

### Cost-Saving Tips

1. **Stop the domain when not in use:**
   ```bash
   # Stop the domain (saves ~70% of costs)
   aws opensearch stop-domain --domain-name gazing-head-dev
   
   # Start when needed
   aws opensearch start-domain --domain-name gazing-head-dev
   ```

2. **Use smaller instance for development:**
   - `t3.micro.search` (~$0.05/hour) for very light usage
   - `t3.small.search` (~$0.10/hour) for normal development

3. **Schedule automatic shutdown:**
   - Use AWS Lambda + EventBridge to automatically stop/start
   - Stop at 6 PM, start at 9 AM on weekdays

## Monitoring

### Check Domain Status

   ```bash
   # Check domain status
   aws opensearch describe-domain --domain-name gazing-head-dev --region eu-central-1
   
   # List all domains
   aws opensearch list-domain-names --region eu-central-1
   ```

### AWS Console Monitoring

- **OpenSearch Console**: Monitor cluster health, performance
- **CloudWatch**: Set up alerts for costs, errors
- **Cost Explorer**: Track spending on OpenSearch

## Security

### Access Control

The domain is configured with:
- **Public access** for development (not recommended for production)
- **Master user authentication** (admin/password)
- **HTTPS encryption** for all communications

### Production Considerations

For production, consider:
- **VPC-only access** (no public endpoint)
- **Fine-grained access control** with IAM roles
- **Cognito authentication** for user management
- **Encryption at rest** and in transit

## Troubleshooting

### Common Issues

1. **Domain Creation Fails**
   - Check AWS permissions (need `es:*` permissions)
   - Verify region and account settings
   - Ensure no conflicting domain names

2. **Connection Refused**
   - Wait for domain to be fully created (10-15 minutes)
   - Check endpoint URL in `.env` file
   - Verify master password is correct

3. **Authentication Errors**
   - Ensure master password is set correctly
   - Check username is `admin`
   - Verify HTTPS URL (not HTTP)

4. **High Costs**
   - Stop domain when not in use
   - Use smaller instance types
   - Monitor usage in AWS Console

### Useful Commands

```bash
# Check domain status
aws opensearch describe-domain --domain-name gazing-head-dev

# Delete domain (if needed)
aws opensearch delete-domain --domain-name gazing-head-dev

# List all domains
aws opensearch list-domain-names

# Get domain endpoint
aws opensearch describe-domain --domain-name gazing-head-dev --query 'DomainStatus.Endpoints.vpc'
```
