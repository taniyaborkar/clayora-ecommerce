# Supabase Migration Guide

## Steps to Connect Backend to Supabase

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in/create account
2. Click "New Project"
3. Fill in:
   - **Project Name**: `clayora-db` (or your preference)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Select closest to your users
   - **Pricing Plan**: Free tier is sufficient for development
4. Click "Create new project"
5. Wait 2-3 minutes for provisioning

### 2. Get Connection Details

Once your project is ready:

1. Go to **Settings** → **Database** in the left sidebar
2. Scroll to **Connection string** section
3. Copy the following:
   - **Connection string (URI)** - Select "URI" mode
   - Example: `postgresql://postgres.xxxxx:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres`

### 3. Update Backend Configuration

You have two options:

#### Option A: Environment Variables (Recommended for production)

Create a `.env` file in the backend directory:

```env
DATABASE_URL=postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@[YOUR-HOST]:6543/postgres?sslmode=require
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=[YOUR-PASSWORD]
```

#### Option B: Direct Configuration (Quick testing)

Edit `backend/src/main/resources/application.yml`:

```yaml
datasource:
  url: jdbc:postgresql://[YOUR-SUPABASE-HOST]:6543/postgres?sslmode=require
  username: postgres.your-project-ref
  password: your-password
```

**Important Notes:**
- Use port **6543** (connection pooler) for best performance with Spring Boot
- Port 5432 (direct connection) can also be used but may hit connection limits
- Always use `sslmode=require` for Supabase connections
- Never commit real credentials to Git!

### 4. Prepare Database Migrations

The PostgreSQL-compatible migration files have been created with `.postgresql` extension.

**Rename them to be used:**

```bash
cd backend/src/main/resources/db/migration
mv V1__init_schema.sql V1__init_schema.sql.mysql
mv V2__products_schema.sql V2__products_schema.sql.mysql
mv V3__orders_coupons_schema.sql V3__orders_coupons_schema.sql.mysql
mv V4__download_tokens_schema.sql V4__download_tokens_schema.sql.mysql
mv V5__faq_tickets_schema.sql V5__faq_tickets_schema.sql.mysql
mv V6__reviews_wishlist_schema.sql V6__reviews_wishlist_schema.sql.mysql
mv V7__fix_download_limit_required.sql V7__fix_download_limit_required.sql.mysql
mv V8__seed_initial_categories.sql V8__seed_initial_categories.sql.mysql

mv V1__init_schema.sql.postgresql V1__init_schema.sql
mv V2__products_schema.sql.postgresql V2__products_schema.sql
mv V3__orders_coupons_schema.sql.postgresql V3__orders_coupons_schema.sql
mv V4__download_tokens_schema.sql.postgresql V4__download_tokens_schema.sql
mv V5__faq_tickets_schema.sql.postgresql V5__faq_tickets_schema.sql
mv V6__reviews_wishlist_schema.sql.postgresql V6__reviews_wishlist_schema.sql
mv V7__fix_download_limit_required.sql.postgresql V7__fix_download_limit_required.sql
mv V8__seed_initial_categories.sql.postgresql V8__seed_initial_categories.sql
```

### 5. Install Dependencies

```bash
cd backend
mvn clean install
```

This will download the PostgreSQL driver and update dependencies.

### 6. Run the Application

```bash
mvn spring-boot:run
```

Flyway will automatically:
- Create the `flyway_schema_history` table
- Run all 8 migrations in order
- Set up the complete database schema
- Seed initial category data

### 7. Verify Migration Success

Check the logs for:
```
Flyway Community Edition by Redgate
Successfully validated 8 migrations
Current version of schema "public": 8
Schema "public" is up to date. No migration necessary.
```

### 8. Create Initial Admin User

The database is now empty. You need to create an admin user:

**Option A: Use Supabase SQL Editor**

Go to **SQL Editor** in Supabase dashboard and run:

```sql
INSERT INTO users (full_name, email, password_hash, role, is_blocked)
VALUES (
  'Super Admin',
  'superadmin@clayora.com',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5tdQo3YJq0nYK', -- password: admin123
  'SUPER_ADMIN',
  false
);
```

**Option B: Use the registration endpoint**

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Super Admin",
    "email": "superadmin@clayora.com",
    "password": "YourSecurePassword123!"
  }'
```

Then manually update the role in Supabase SQL Editor:

```sql
UPDATE users SET role = 'SUPER_ADMIN' WHERE email = 'superadmin@clayora.com';
```

## Troubleshooting

### Connection Issues

1. **SSL Certificate Error**: Make sure `sslmode=require` is in the connection string
2. **Connection Timeout**: Check your firewall/network settings
3. **Authentication Failed**: Verify username format is `postgres.[project-ref]` or just `postgres` depending on Supabase version

### Migration Issues

1. **Schema conflicts**: If you get "relation already exists", you may need to reset:
   ```sql
   DROP SCHEMA public CASCADE;
   CREATE SCHEMA public;
   ```
   Then restart the application.

2. **Flyway checksum mismatch**: Clear the flyway history:
   ```sql
   DELETE FROM flyway_schema_history;
   ```

### Performance Optimization

For production:

1. Use connection pooler (port 6543) ✅ Already configured
2. Adjust pool size based on Supabase plan:
   - Free tier: max 60 connections total
   - Set `maximum-pool-size: 5` to be safe
3. Enable prepared statement cache:
   ```yaml
   hikari:
     data-source-properties:
       cachePrepStmts: true
       prepStmtCacheSize: 250
   ```

## Data Migration (Optional)

If you have existing MySQL data to migrate:

1. Export from MySQL:
   ```bash
   mysqldump -u root -p clayora_db > clayora_backup.sql
   ```

2. Convert SQL syntax (MySQL → PostgreSQL):
   - Replace AUTO_INCREMENT with SERIAL
   - Replace backticks with double quotes
   - Update data types (TINYINT → BOOLEAN, etc.)

3. Import to Supabase using SQL Editor or psql

## Next Steps

- ✅ Update pom.xml (PostgreSQL driver) - DONE
- ✅ Create PostgreSQL migrations - DONE
- ✅ Update application.yml - DONE
- ⏳ Get Supabase connection details - WAITING FOR YOU
- ⏳ Configure environment variables
- ⏳ Rename migration files
- ⏳ Test the connection
- ⏳ Create admin user
- ⏳ Test all endpoints

## Support

- [Supabase Documentation](https://supabase.com/docs)
- [Spring Boot PostgreSQL Guide](https://spring.io/guides/gs/accessing-data-jpa/)
- [Flyway PostgreSQL](https://flywaydb.org/documentation/database/postgresql)
