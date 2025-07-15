# Use the official PostgreSQL image as a base
FROM postgres:latest

# Environment variables
ENV POSTGRES_USER=postgres
ENV POSTGRES_PASSWORD=mysecretpassword
ENV POSTGRES_DB=gazing_head

# Add a custom script to create the database and seed data
COPY init-db.sh /docker-entrypoint-initdb.d/

# Ensure the script has execute permissions
RUN chmod +x /docker-entrypoint-initdb.d/init-db.sh
