# Database Workflow

This project uses a simplified database approach without migrations. Since we always seed from JSON files, we can simply reset and rebuild the database whenever the schema changes.

## Quick Commands

### Reset Database & Seed
```bash
npm run db:reset
```
This will:
1. Drop all tables
2. Push the current schema
3. Seed with fresh data from JSON files

### Just Seed (if database exists)
```bash
npm run db:seed
```

### Setup Database (alias for reset)
```bash
npm run db:setup
```

## What This Approach Gives Us

✅ **Simplicity**: No complex migration history to maintain  
✅ **Reliability**: Always start with a clean slate  
✅ **Speed**: Fast development iterations  
✅ **Consistency**: Schema always matches the code  
✅ **No Conflicts**: No migration merge conflicts  

## When to Use

- **Development**: Use `db:reset` whenever you change the schema
- **Testing**: Use `db:reset` to get fresh test data
- **Production**: Use `db:reset` when deploying schema changes

## Data Sources

The database is seeded from:
- `prisma/eMP_Object_Export.json` - Artworks and related data
- `prisma/eMP_Person_Export.json` - Enhanced person data

## Schema Changes

When you modify `prisma/schema.prisma`:

1. Make your changes
2. Run `npm run db:reset`
3. Done! Database is updated and seeded

## Prisma Studio

View your data:
```bash
npm run prisma:studio
```

## File Structure

```
prisma/
├── schema.prisma          # Database schema
├── seed.ts               # Main seed entry point
├── seed-consolidated.ts  # Consolidated seeding logic
├── eMP_Object_Export.json    # Artworks data
└── eMP_Person_Export.json    # Persons data
```

## Why No Migrations?

Since we're always seeding from JSON files, migrations add unnecessary complexity:
- We don't need to preserve existing data
- We can always regenerate everything
- Faster development cycles
- No migration conflicts or rollbacks needed

This approach is perfect for projects where the source of truth is external data files, not the database state.
