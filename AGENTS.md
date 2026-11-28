# Project Architecture Rules

- Keep password recovery pages public so recovery links can establish a reset session before a password update.
- Keep database policy and schema changes in committed Drizzle migrations so applied backend rules remain reproducible.